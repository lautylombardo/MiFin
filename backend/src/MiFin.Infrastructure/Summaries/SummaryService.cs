using System.Globalization;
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
        DateOnly month,
        CancellationToken cancellationToken)
    {
        // Not the first day of the next month, which does not exist after December 9999.
        var lastDay = new DateOnly(month.Year, month.Month, DateTime.DaysInMonth(month.Year, month.Month));

        var evolution = await GetEvolutionAsync(userId, month, lastDay, cancellationToken);
        var expensesByCategory = await GetExpensesByCategoryAsync(userId, month, lastDay, cancellationToken);
        var totals = evolution[^1];

        return new SummaryResponse(
            totals.Month,
            totals.Income,
            totals.Expenses,
            totals.Income - totals.Expenses,
            expensesByCategory,
            evolution);
    }

    private async Task<List<MonthTotalsResponse>> GetEvolutionAsync(
        string userId,
        DateOnly month,
        DateOnly lastDay,
        CancellationToken cancellationToken)
    {
        var firstMonth = month.AddMonths(1 - ISummaryService.EvolutionMonths);

        var totals = await dbContext.Transactions
            .Where(transaction =>
                transaction.UserId == userId
                && transaction.TransactionDate >= firstMonth
                && transaction.TransactionDate <= lastDay)
            .GroupBy(transaction => new
            {
                transaction.TransactionDate.Year,
                transaction.TransactionDate.Month,
                transaction.Type
            })
            .Select(group => new
            {
                group.Key.Year,
                group.Key.Month,
                group.Key.Type,
                Amount = group.Sum(transaction => transaction.Amount)
            })
            .ToListAsync(cancellationToken);

        return Enumerable.Range(0, ISummaryService.EvolutionMonths)
            .Select(offset => firstMonth.AddMonths(offset))
            .Select(date => new MonthTotalsResponse(
                date.ToString("yyyy-MM", CultureInfo.InvariantCulture),
                GetAmount(date, TransactionType.Income),
                GetAmount(date, TransactionType.Expense)))
            .ToList();

        decimal GetAmount(DateOnly date, TransactionType type) => totals
            .Where(total => total.Year == date.Year && total.Month == date.Month && total.Type == type)
            .Sum(total => total.Amount);
    }

    private Task<List<CategoryExpensesResponse>> GetExpensesByCategoryAsync(
        string userId,
        DateOnly month,
        DateOnly lastDay,
        CancellationToken cancellationToken) =>
        dbContext.Transactions
            .Where(transaction =>
                transaction.UserId == userId
                && transaction.Type == TransactionType.Expense
                && transaction.TransactionDate >= month
                && transaction.TransactionDate <= lastDay)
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
}
