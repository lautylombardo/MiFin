using MiFin.Application.Transactions;

namespace MiFin.Application.Summaries;

/// <param name="To">Last day, included.</param>
/// <param name="Balance">Income minus expenses of the range, without the initial balance.</param>
/// <param name="ExpensesByCategory">From the highest amount to the lowest.</param>
/// <param name="LargestExpenses">Up to five, from the highest amount to the lowest.</param>
/// <param name="Comparison">Null when the period has not started.</param>
/// <param name="EvolutionUnit">What each element of the evolution covers.</param>
/// <param name="Evolution">From the oldest to the newest, including the empty ones.</param>
public record SummaryResponse(
    DateOnly From,
    DateOnly To,
    decimal Income,
    decimal Expenses,
    decimal Balance,
    IReadOnlyList<CategoryExpensesResponse> ExpensesByCategory,
    IReadOnlyList<TransactionResponse> LargestExpenses,
    ComparisonResponse? Comparison,
    SummaryUnit EvolutionUnit,
    IReadOnlyList<UnitTotalsResponse> Evolution);

/// <param name="Category">Null for the expenses without category.</param>
public record CategoryExpensesResponse(TransactionCategoryResponse? Category, decimal Amount);

/// <param name="From">First day of the unit, which can be before the range.</param>
public record UnitTotalsResponse(DateOnly From, decimal Income, decimal Expenses);
