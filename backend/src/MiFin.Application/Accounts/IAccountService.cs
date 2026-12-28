namespace MiFin.Application.Accounts;

/// <summary>Every user has exactly one account (BR-011), so the owner is enough to find it.</summary>
public interface IAccountService
{
    Task<AccountResponse> GetAsync(string userId, CancellationToken cancellationToken);

    Task<AccountResponse> UpdateInitialBalanceAsync(
        string userId,
        decimal initialBalance,
        CancellationToken cancellationToken);
}
