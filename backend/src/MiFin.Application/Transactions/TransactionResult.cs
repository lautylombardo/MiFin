namespace MiFin.Application.Transactions;

public enum TransactionStatus
{
    Succeeded,
    NotFound,

    /// <summary>The reason is not detailed, so a category of another user is not revealed.</summary>
    InvalidCategory
}

/// <param name="Transaction">Set only when the operation succeeded.</param>
public record TransactionResult(TransactionStatus Status, TransactionResponse? Transaction = null);
