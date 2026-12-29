using Microsoft.EntityFrameworkCore;
using MiFin.Application.Summaries;
using MiFin.Application.Transactions;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Persistence;

namespace MiFin.Infrastructure.Summaries;

public class SummaryService(MiFinDbContext dbContext) : ISummaryService
{
    public async Task<SummaryResponse> GetAsync(
        string userId,
        SummaryRange range,
        CancellationToken cancellationToken)
    {
        var days = await GetDailyTotalsAsync(userId, range, cancellationToken);
        var expensesByCategory = await GetExpensesByCategoryAsync(
            userId, range.From, range.To, cancellationToken);
        var income = GetTotal(TransactionType.Income);
        var expenses = GetTotal(TransactionType.Expense);

        return new SummaryResponse(
            range.From,
            range.To,
            income,
            expenses,
            income - expenses,
            expensesByCategory,
            range.Unit,
            GetEvolution(range, days));

        decimal GetTotal(TransactionType type) => days
            .Where(day => day.Type == type && day.Date >= range.From)
            .Sum(day => day.Amount);
    }

    private Task<List<DailyTotal>> GetDailyTotalsAsync(
        string userId,
        SummaryRange range,
        CancellationToken cancellationToken) =>
        dbContext.Transactions
            .Where(transaction =>
                transaction.UserId == userId
                && transaction.TransactionDate >= range.EvolutionFrom
                && transaction.TransactionDate <= range.To)
            .GroupBy(transaction => new { transaction.TransactionDate, transaction.Type })
            .Select(group => new DailyTotal(
                group.Key.TransactionDate,
                group.Key.Type,
                group.Sum(transaction => transaction.Amount)))
            .ToListAsync(cancellationToken);

    private static List<UnitTotalsResponse> GetEvolution(SummaryRange range, List<DailyTotal> days)
    {
        var amounts = days.ToLookup(day => (range.Unit.GetStart(day.Date), day.Type), day => day.Amount);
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

    private sealed record DailyTotal(DateOnly Date, TransactionType Type, decimal Amount);
}
