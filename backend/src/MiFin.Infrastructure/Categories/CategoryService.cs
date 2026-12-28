using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using MiFin.Application.Categories;
using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Persistence;
using MiFin.Infrastructure.Persistence.Configurations;

namespace MiFin.Infrastructure.Categories;

public class CategoryService(MiFinDbContext dbContext) : ICategoryService
{
    private const int UniqueIndexViolation = 2601;

    public async Task<IReadOnlyList<CategoryResponse>> GetAllAsync(
        string userId,
        CancellationToken cancellationToken) =>
        await dbContext.Categories
            .Where(category => category.UserId == userId)
            .OrderBy(category => category.Type)
            .ThenBy(category => category.Name)
            .Select(category => new CategoryResponse(
                category.Id, category.Name, category.Type, category.IsActive))
            .ToListAsync(cancellationToken);

    public Task<CategoryResult> CreateAsync(
        string userId,
        string name,
        TransactionType type,
        CancellationToken cancellationToken)
    {
        var category = new Category(userId, type, name);
        dbContext.Categories.Add(category);

        return SaveNameAsync(category, cancellationToken);
    }

    public async Task<CategoryResult> RenameAsync(
        string userId,
        Guid id,
        string name,
        CancellationToken cancellationToken)
    {
        var category = await FindAsync(userId, id, cancellationToken);

        if (category is null)
        {
            return new CategoryResult(CategoryStatus.NotFound);
        }

        category.Rename(name);

        return await SaveNameAsync(category, cancellationToken);
    }

    public async Task<CategoryResult> SetActiveAsync(
        string userId,
        Guid id,
        bool isActive,
        CancellationToken cancellationToken)
    {
        var category = await FindAsync(userId, id, cancellationToken);

        if (category is null)
        {
            return new CategoryResult(CategoryStatus.NotFound);
        }

        if (isActive)
        {
            category.Reactivate();
        }
        else
        {
            category.Deactivate();
        }

        await dbContext.SaveChangesAsync(cancellationToken);

        return Succeeded(category);
    }

    private async Task<CategoryResult> SaveNameAsync(Category category, CancellationToken cancellationToken)
    {
        var existing = await FindSameNameAsync(category, cancellationToken);

        if (existing is not null)
        {
            return new CategoryResult(CategoryStatus.NameTaken, ExistingCategory: existing);
        }

        try
        {
            await dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (IsNameConflict(exception))
        {
            // Another request took the name after the check above.
            return new CategoryResult(
                CategoryStatus.NameTaken,
                ExistingCategory: await FindSameNameAsync(category, cancellationToken));
        }

        return Succeeded(category);
    }

    private Task<CategoryResponse?> FindSameNameAsync(Category category, CancellationToken cancellationToken) =>
        dbContext.Categories
            .Where(other =>
                other.UserId == category.UserId
                && other.Type == category.Type
                && other.Name == category.Name
                && other.Id != category.Id)
            .Select(other => new CategoryResponse(other.Id, other.Name, other.Type, other.IsActive))
            .SingleOrDefaultAsync(cancellationToken);

    private Task<Category?> FindAsync(string userId, Guid id, CancellationToken cancellationToken) =>
        dbContext.Categories.SingleOrDefaultAsync(
            category => category.Id == id && category.UserId == userId,
            cancellationToken);

    private static bool IsNameConflict(DbUpdateException exception) =>
        exception.InnerException is SqlException { Number: UniqueIndexViolation } sqlException
        && sqlException.Message.Contains(CategoryConfiguration.NameIndex, StringComparison.Ordinal);

    private static CategoryResult Succeeded(Category category) => new(
        CategoryStatus.Succeeded,
        new CategoryResponse(category.Id, category.Name, category.Type, category.IsActive));
}
