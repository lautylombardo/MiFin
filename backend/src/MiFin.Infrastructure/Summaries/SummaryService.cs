using Microsoft.EntityFrameworkCore;
using MiFin.Application.Summaries;
using MiFin.Application.Transactions;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Persistence;
using MiFin.Infrastructure.Transactions;

namespace MiFin.Infrastructure.Summaries;

public class SummaryService(MiFinDbContext dbContext) : ISummaryService
{
    private const int LargestExpensesCount = 5;

    public async Task<SummaryResponse> GetAsync(
        string userId,
        SummaryRange range,
        CancellationToken cancellationToken)
    {
        var days = await GetDailyTotalsAsync(userId, range, cancellationToken);
        var expensesByCategory = await GetExpensesByCategoryAsync(
            userId, range.From, range.To, cancellationToken);
        var largestExpenses = await GetLargestExpensesAsync(userId, range, cancellationToken);
        var income = GetTotal(days, TransactionType.Income, range.From, range.To);
        var expenses = GetTotal(days, TransactionType.Expense, range.From, range.To);
        var comparison = range.Comparison is null
            ? null
            : await GetComparisonAsync(userId, range.Comparison, days, cancellationToken);

        return new SummaryResponse(
            range.From,
            range.To,
            income,
            expenses,
            income - expenses,
            expensesByCategory,
            largestExpenses,
            comparison,
            range.Unit,
            GetEvolution(range, days));
    }

    private Task<List<DailyTotal>> GetDailyTotalsAsync(
        string userId,
        SummaryRange range,
        CancellationToken cancellationToken)
    {
        var firstDay = range.Comparison?.PreviousFrom < range.EvolutionFrom
            ? range.Comparison.PreviousFrom
            : range.EvolutionFrom;

        return dbContext.Transactions
            .Where(transaction =>
                transaction.UserId == userId
                && transaction.TransactionDate >= firstDay
                && transaction.TransactionDate <= range.To)
            .GroupBy(transaction => new { transaction.TransactionDate, transaction.Type })
            .Select(group => new DailyTotal(
                group.Key.TransactionDate,
                group.Key.Type,
                group.Sum(transaction => transaction.Amount)))
            .ToListAsync(cancellationToken);
    }

    private static decimal GetTotal(
        List<DailyTotal> days, TransactionType type, DateOnly from, DateOnly to) => days
        .Where(day => day.Type == type && day.Date >= from && day.Date <= to)
        .Sum(day => day.Amount);

    private async Task<ComparisonResponse> GetComparisonAsync(
        string userId,
        ComparisonRange range,
        List<DailyTotal> days,
        CancellationToken cancellationToken)
    {
        var current = await GetExpensesByCategoryAsync(userId, range.From, range.To, cancellationToken);
        var previous = await GetExpensesByCategoryAsync(
            userId, range.PreviousFrom, range.PreviousTo, cancellationToken);
        var currentAmounts = current.ToLookup(expenses => expenses.Category?.Id, expenses => expenses.Amount);
        var previousAmounts = previous.ToLookup(expenses => expenses.Category?.Id, expenses => expenses.Amount);

        var changes = current
            .UnionBy(previous, expenses => expenses.Category?.Id)
            .Select(expenses => new ExpenseChangeResponse(
                expenses.Category,
                currentAmounts[expenses.Category?.Id].Sum(),
                previousAmounts[expenses.Category?.Id].Sum()))
            .Where(change => change.Amount != change.PreviousAmount)
            .OrderByDescending(change => change.Amount - change.PreviousAmount)
            .ToList();

        return new ComparisonResponse(
            range.From,
            range.To,
            range.PreviousFrom,
            range.PreviousTo,
            GetTotal(days, TransactionType.Income, range.From, range.To),
            GetTotal(days, TransactionType.Income, range.PreviousFrom, range.PreviousTo),
            GetTotal(days, TransactionType.Expense, range.From, range.To),
            GetTotal(days, TransactionType.Expense, range.PreviousFrom, range.PreviousTo),
            changes);
    }

    private static List<UnitTotalsResponse> GetEvolution(SummaryRange range, List<DailyTotal> days)
    {
        var amounts = days
            .Where(day => day.Date >= range.EvolutionFrom)
            .ToLookup(day => (range.Unit.GetStart(day.Date), day.Type), day => day.Amount);
        var evolution = new List<UnitTotalsResponse>();

        for (var start = range.Unit.GetStart(range.EvolutionFrom);
            start <= range.To;
            start = range.Unit.Move(start, 1))
        {
            evolution.Add(new UnitTotalsResponse(
                start,
                amounts[(start, TransactionType.Income)].Sum(),
                amounts[(start, TransactionType.Expense)].Sum()));
        }

        return evolution;
    }

    private Task<List<CategoryExpensesResponse>> GetExpensesByCategoryAsync(
        string userId,
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken) =>
        dbContext.Transactions
            .Where(transaction =>
                transaction.UserId == userId
                && transaction.Type == TransactionType.Expense
                && transaction.TransactionDate >= from
                && transaction.TransactionDate <= to)
            .GroupBy(transaction => transaction.CategoryId)
            .Select(group => new
            {
                CategoryId = group.Key,
                Amount = group.Sum(transaction => transaction.Amount)
            })
            .LeftJoin(
                dbContext.Categories,
                total => total.CategoryId,
                category => category.Id,
                (total, category) => new { total.Amount, Category = category })
            .OrderByDescending(total => total.Amount)
            .ThenBy(total => total.Category!.Name)
            .Select(total => new CategoryExpensesResponse(
                total.Category == null
                    ? null
                    : new TransactionCategoryResponse(total.Category.Id, total.Category.Name),
                total.Amount))
            .ToListAsync(cancellationToken);

    private Task<List<TransactionResponse>> GetLargestExpensesAsync(
        string userId,
        SummaryRange range,
        CancellationToken cancellationToken) =>
        dbContext.Transactions
            .Where(transaction =>
                transaction.UserId == userId
                && transaction.Type == TransactionType.Expense
                && transaction.TransactionDate >= range.From
                && transaction.TransactionDate <= range.To)
            .OrderByDescending(transaction => transaction.Amount)
            .ThenByDescending(transaction => transaction.TransactionDate)
            .ThenByDescending(transaction => transaction.CreatedAt)
            .Take(LargestExpensesCount)
            .ToResponse(dbContext)
            .ToListAsync(cancellationToken);

    private sealed record DailyTotal(DateOnly Date, TransactionType Type, decimal Amount);
}
