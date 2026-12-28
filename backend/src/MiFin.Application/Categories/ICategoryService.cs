using MiFin.Domain.Transactions;

namespace MiFin.Application.Categories;

/// <summary>A category of another user is reported as not found, so its existence is not revealed.</summary>
public interface ICategoryService
{
    /// <returns>All the categories, including the inactive ones, sorted by type and name.</returns>
    Task<IReadOnlyList<CategoryResponse>> GetAllAsync(string userId, CancellationToken cancellationToken);

    Task<CategoryResult> CreateAsync(
        string userId,
        string name,
        TransactionType type,
        CancellationToken cancellationToken);

    Task<CategoryResult> RenameAsync(
        string userId,
        Guid id,
        string name,
        CancellationToken cancellationToken);

    /// <summary>Repeating it with the same value also succeeds.</summary>
    Task<CategoryResult> SetActiveAsync(
        string userId,
        Guid id,
        bool isActive,
        CancellationToken cancellationToken);
}
