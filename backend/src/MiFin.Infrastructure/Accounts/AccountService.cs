using Microsoft.EntityFrameworkCore;
using MiFin.Application.Accounts;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Persistence;

namespace MiFin.Infrastructure.Accounts;

public class AccountService(MiFinDbContext dbContext) : IAccountService
{
    /// <summary>The current balance includes every transaction, also future ones (BR-016).</summary>
    public Task<AccountResponse> GetAsync(string userId, CancellationToken cancellationToken) =>
        dbContext.Accounts
            .Where(account => account.UserId == userId)
            .Select(account => new AccountResponse(
                account.Name,
                account.InitialBalance,
                account.InitialBalance + dbContext.Transactions
                    .Where(transaction =>
                        transaction.AccountId == account.Id && transaction.UserId == account.UserId)
                    .Sum(transaction => transaction.Type == TransactionType.Income
                        ? transaction.Amount
                        : -transaction.Amount)))
            .SingleAsync(cancellationToken);

    public async Task<AccountResponse> UpdateInitialBalanceAsync(
        string userId,
        decimal initialBalance,
        CancellationToken cancellationToken)
    {
        var account = await dbContext.Accounts.SingleAsync(
            account => account.UserId == userId,
            cancellationToken);

        account.UpdateInitialBalance(initialBalance);
        await dbContext.SaveChangesAsync(cancellationToken);

        return await GetAsync(userId, cancellationToken);
    }
}
