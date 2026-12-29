using MiFin.Application.Transactions;

namespace MiFin.Application.Summaries;

/// <summary>
/// Compares the period with the previous one. If the period is in progress, both sides end at the
/// same point, so the current amounts can be lower than the ones of the whole period.
/// </summary>
/// <param name="ExpenseChanges">
/// Categories whose expenses changed, from the highest increase to the highest decrease.
/// </param>
public record ComparisonResponse(
    DateOnly From,
    DateOnly To,
    DateOnly PreviousFrom,
    DateOnly PreviousTo,
    decimal Income,
    decimal PreviousIncome,
    decimal Expenses,
    decimal PreviousExpenses,
    IReadOnlyList<ExpenseChangeResponse> ExpenseChanges);

/// <param name="Category">Null for the expenses without category.</param>
public record ExpenseChangeResponse(
    TransactionCategoryResponse? Category,
    decimal Amount,
    decimal PreviousAmount);
