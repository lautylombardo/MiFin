using MiFin.Domain.Transactions;

namespace MiFin.Application.Transactions;

/// <param name="Category">Null when the transaction has no category.</param>
public record TransactionResponse(
    Guid Id,
    TransactionType Type,
    decimal Amount,
    DateOnly TransactionDate,
    TransactionCategoryResponse? Category,
    string? Description);

/// <summary>It can be inactive: transactions keep the category they had (BR-012).</summary>
public record TransactionCategoryResponse(Guid Id, string Name);
