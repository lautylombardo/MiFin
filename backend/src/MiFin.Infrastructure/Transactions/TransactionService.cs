using Microsoft.EntityFrameworkCore;
using MiFin.Application.Transactions;
using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Persistence;

namespace MiFin.Infrastructure.Transactions;

public class TransactionService(MiFinDbContext dbContext) : ITransactionService
{
    public async Task<IReadOnlyList<TransactionResponse>> GetAllAsync(
        string userId,
        CancellationToken cancellationToken) =>
        await ToResponse(dbContext.Transactions
                .Where(transaction => transaction.UserId == userId)
                .OrderByDescending(transaction => transaction.TransactionDate)
                .ThenByDescending(transaction => transaction.CreatedAt))
            .ToListAsync(cancellationToken);

    public Task<TransactionResponse?> GetAsync(
        string userId,
        Guid id,
        CancellationToken cancellationToken) =>
        ToResponse(dbContext.Transactions
                .Where(transaction => transaction.Id == id && transaction.UserId == userId))
            .SingleOrDefaultAsync(cancellationToken);

    public async Task<TransactionResult> CreateAsync(
        string userId,
        TransactionRequest request,
        CancellationToken cancellationToken)
    {
        var category = await FindCategoryAsync(userId, request.CategoryId, cancellationToken);

        if (!CanUseCategory(request, category, userId))
        {
            return new TransactionResult(TransactionStatus.InvalidCategory);
        }

        var account = await dbContext.Accounts.SingleAsync(
            account => account.UserId == userId,
            cancellationToken);
        var transaction = new Transaction(
            account,
            request.Type!.Value,
            request.Amount!.Value,
            request.TransactionDate!.Value,
            category,
            request.Description);

        dbContext.Transactions.Add(transaction);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Succeeded(transaction, category);
    }

    public async Task<TransactionResult> UpdateAsync(
        string userId,
        Guid id,
        TransactionRequest request,
        CancellationToken cancellationToken)
    {
        var transaction = await dbContext.Transactions.SingleOrDefaultAsync(
            transaction => transaction.Id == id && transaction.UserId == userId,
            cancellationToken);

        if (transaction is null)
        {
            return new TransactionResult(TransactionStatus.NotFound);
        }

        var category = await FindCategoryAsync(userId, request.CategoryId, cancellationToken);

        if (!CanUseCategory(request, category, userId, transaction.CategoryId))
        {
            return new TransactionResult(TransactionStatus.InvalidCategory);
        }

        transaction.Update(
            request.Type!.Value,
            request.Amount!.Value,
            request.TransactionDate!.Value,
            category,
            request.Description);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Succeeded(transaction, category);
    }

    public async Task<bool> DeleteAsync(string userId, Guid id, CancellationToken cancellationToken) =>
        await dbContext.Transactions
            .Where(transaction => transaction.Id == id && transaction.UserId == userId)
            .ExecuteDeleteAsync(cancellationToken) > 0;

    private static bool CanUseCategory(
        TransactionRequest request,
        Category? category,
        string userId,
        Guid? currentCategoryId = null) =>
        (request.CategoryId is null || category is not null)
        && Transaction.CanUseCategory(category, userId, request.Type!.Value, currentCategoryId);

    private async Task<Category?> FindCategoryAsync(
        string userId,
        Guid? id,
        CancellationToken cancellationToken) =>
        id is null
            ? null
            : await dbContext.Categories.SingleOrDefaultAsync(
                category => category.Id == id && category.UserId == userId,
                cancellationToken);

    private static TransactionResult Succeeded(Transaction transaction, Category? category) => new(
        TransactionStatus.Succeeded,
        new TransactionResponse(
            transaction.Id,
            transaction.Type,
            transaction.Amount,
            transaction.TransactionDate,
            category is null ? null : new TransactionCategoryResponse(category.Id, category.Name),
            transaction.Description));

    private IQueryable<TransactionResponse> ToResponse(IQueryable<Transaction> transactions) =>
        transactions.LeftJoin(
            dbContext.Categories,
            transaction => transaction.CategoryId,
            category => category.Id,
            (transaction, category) => new TransactionResponse(
                transaction.Id,
                transaction.Type,
                transaction.Amount,
                transaction.TransactionDate,
                category == null ? null : new TransactionCategoryResponse(category.Id, category.Name),
                transaction.Description));
}
