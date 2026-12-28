using Microsoft.EntityFrameworkCore;
using MiFin.Application.Accounts;
using MiFin.Domain.Accounts;
using MiFin.Infrastructure.Persistence;

namespace MiFin.Infrastructure.Accounts;

public class AccountService(MiFinDbContext dbContext) : IAccountService
{
    public async Task<AccountResponse> GetAsync(string userId, CancellationToken cancellationToken) =>
        ToResponse(await FindAsync(userId, cancellationToken));

    public async Task<AccountResponse> UpdateInitialBalanceAsync(
        string userId,
        decimal initialBalance,
        CancellationToken cancellationToken)
    {
        var account = await FindAsync(userId, cancellationToken);

        account.UpdateInitialBalance(initialBalance);
        await dbContext.SaveChangesAsync(cancellationToken);

        return ToResponse(account);
    }

    private Task<Account> FindAsync(string userId, CancellationToken cancellationToken) =>
        dbContext.Accounts.SingleAsync(account => account.UserId == userId, cancellationToken);

    private static AccountResponse ToResponse(Account account) =>
        new(account.Name, account.InitialBalance);
}
