namespace MiFin.Application.Transactions;

/// <summary>A transaction of another user is reported as not found, so its existence is not revealed.</summary>
public interface ITransactionService
{
    /// <returns>All the transactions, from the newest date to the oldest.</returns>
    Task<IReadOnlyList<TransactionResponse>> GetAllAsync(string userId, CancellationToken cancellationToken);

    /// <returns>Null when it does not exist or belongs to another user.</returns>
    Task<TransactionResponse?> GetAsync(string userId, Guid id, CancellationToken cancellationToken);

    /// <param name="request">Already validated, except for the category.</param>
    Task<TransactionResult> CreateAsync(
        string userId,
        TransactionRequest request,
        CancellationToken cancellationToken);

    /// <summary>Replaces all the data. An inactive category is accepted only if it was already set.</summary>
    /// <param name="request">Already validated, except for the category.</param>
    Task<TransactionResult> UpdateAsync(
        string userId,
        Guid id,
        TransactionRequest request,
        CancellationToken cancellationToken);

    /// <summary>Deletes it permanently (DEC-036).</summary>
    /// <returns>False when it does not exist or belongs to another user.</returns>
    Task<bool> DeleteAsync(string userId, Guid id, CancellationToken cancellationToken);
}
