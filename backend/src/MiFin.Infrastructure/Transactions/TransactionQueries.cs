using MiFin.Application.Transactions;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Persistence;

namespace MiFin.Infrastructure.Transactions;

internal static class TransactionQueries
{
    public static IQueryable<TransactionResponse> ToResponse(
        this IQueryable<Transaction> transactions,
        MiFinDbContext dbContext) =>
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
