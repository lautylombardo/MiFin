using MiFin.Application.Transactions;

namespace MiFin.Application.Summaries;

/// <param name="Balance">Income minus expenses of the month, without the initial balance.</param>
/// <param name="ExpensesByCategory">From the highest amount to the lowest.</param>
/// <param name="Evolution">From the oldest month to the requested one, including the empty ones.</param>
public record SummaryResponse(
    string Month,
    decimal Income,
    decimal Expenses,
    decimal Balance,
    IReadOnlyList<CategoryExpensesResponse> ExpensesByCategory,
    IReadOnlyList<MonthTotalsResponse> Evolution);

/// <param name="Category">Null for the expenses without category.</param>
public record CategoryExpensesResponse(TransactionCategoryResponse? Category, decimal Amount);

/// <param name="Month">As yyyy-MM.</param>
public record MonthTotalsResponse(string Month, decimal Income, decimal Expenses);
