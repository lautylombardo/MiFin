using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Domain.Accounts;
using MiFin.Infrastructure.Identity;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests.Persistence;

public class AccountPersistenceTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const int UniqueIndexViolation = 2601;

    [Fact]
    public async Task NewAccount_IsStoredWithDefaultValues()
    {
        var userId = await CreateUserAsync();
        await AddAccountAsync(userId);

        var account = await GetAccountAsync(userId);

        AssertDefaultAccount(account);
    }

    [Fact]
    public async Task SecondAccountForSameUser_IsRejectedByDatabase()
    {
        var userId = await CreateUserAsync();
        await AddAccountAsync(userId);

        var exception = await Assert.ThrowsAsync<DbUpdateException>(() => AddAccountAsync(userId));

        var sqlException = Assert.IsType<SqlException>(exception.InnerException);
        Assert.Equal(UniqueIndexViolation, sqlException.Number);
        Assert.Contains("IX_Accounts_UserId", sqlException.Message);
    }

    [Fact]
    public async Task AddAccountsMigration_CreatesAccountForExistingUsers()
    {
        using var scope = factory.Services.CreateScope();
        var migrator = scope.ServiceProvider.GetRequiredService<MiFinDbContext>()
            .GetService<IMigrator>();

        await migrator.MigrateAsync("InitialIdentity");
        var userId = await CreateUserAsync();
        await migrator.MigrateAsync();

        AssertDefaultAccount(await GetAccountAsync(userId));
    }

    private static void AssertDefaultAccount(Account account)
    {
        Assert.NotEqual(Guid.Empty, account.Id);
        Assert.Equal("Cuenta personal", account.Name);
        Assert.Equal(0m, account.InitialBalance);
        Assert.Equal(DateTimeKind.Utc, account.CreatedAt.Kind);
        Assert.Equal(DateTime.UtcNow, account.CreatedAt, TimeSpan.FromMinutes(5));
        Assert.Equal(account.CreatedAt, account.UpdatedAt);
    }

    private async Task<string> CreateUserAsync()
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        var user = new ApplicationUser();
        dbContext.Users.Add(user);
        await dbContext.SaveChangesAsync();
        return user.Id;
    }

    private async Task AddAccountAsync(string userId)
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        dbContext.Accounts.Add(new Account(userId));
        await dbContext.SaveChangesAsync();
    }

    private async Task<Account> GetAccountAsync(string userId)
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        return await dbContext.Accounts.SingleAsync(account => account.UserId == userId);
    }
}
