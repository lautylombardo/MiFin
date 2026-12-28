using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Domain.Accounts;
using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Identity;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests.Persistence;

/// <summary>The rejected cases use SQL to bypass the entity and check the database on its own.</summary>
public class TransactionPersistenceTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const int ConstraintViolation = 547;
    private const string AccountKey = "FK_Transactions_Accounts_AccountId_UserId";
    private const string CategoryKey = "FK_Transactions_Categories_CategoryId_UserId_Type";

    private static readonly DateOnly Date = new(2026, 12, 28);

    [Fact]
    public async Task NewTransaction_IsStoredWithItsData()
    {
        var owner = await CreateOwnerAsync();
        var transaction = new Transaction(
            owner.Account, TransactionType.Expense, 999_999_999_999.99m, Date, owner.Expense, "Supermercado");
        await AddAsync(transaction);

        var stored = await GetAsync(transaction.Id);

        Assert.Equal(owner.Account.UserId, stored.UserId);
        Assert.Equal(owner.Account.Id, stored.AccountId);
        Assert.Equal(owner.Expense.Id, stored.CategoryId);
        Assert.Equal(TransactionType.Expense, stored.Type);
        Assert.Equal(999_999_999_999.99m, stored.Amount);
        Assert.Equal(Date, stored.TransactionDate);
        Assert.Equal("Supermercado", stored.Description);
        Assert.Equal(DateTimeKind.Utc, stored.CreatedAt.Kind);
        Assert.Equal(transaction.CreatedAt, stored.CreatedAt);
    }

    [Fact]
    public async Task CategoryAndDescription_CanBeNull()
    {
        var owner = await CreateOwnerAsync();
        var transaction = new Transaction(owner.Account, TransactionType.Income, 1m, Date, null, null);
        await AddAsync(transaction);

        var stored = await GetAsync(transaction.Id);

        Assert.Null(stored.CategoryId);
        Assert.Null(stored.Description);
    }

    [Fact]
    public async Task TypeAndCategory_CanChangeTogether()
    {
        var owner = await CreateOwnerAsync();
        var transaction = await AddExpenseAsync(owner);

        await QueryAsync(async dbContext =>
        {
            var stored = await dbContext.Transactions.SingleAsync(t => t.Id == transaction.Id);
            stored.Update(TransactionType.Income, 20m, Date, owner.Income, null);
            return await dbContext.SaveChangesAsync();
        });

        var updated = await GetAsync(transaction.Id);
        Assert.Equal(TransactionType.Income, updated.Type);
        Assert.Equal(owner.Income.Id, updated.CategoryId);
    }

    [Fact]
    public async Task CategoryOfAnotherUser_IsRejectedByTheDatabase()
    {
        var owner = await CreateOwnerAsync();
        var other = await CreateOwnerAsync();
        var transaction = await AddExpenseAsync(owner);

        await AssertRejectedAsync(CategoryKey, InsertSql(
            owner.Account.UserId, owner.Account.Id, other.Expense.Id, TransactionType.Expense));
        await AssertRejectedAsync(CategoryKey,
            $"UPDATE Transactions SET CategoryId = {other.Expense.Id} WHERE Id = {transaction.Id}");
    }

    [Fact]
    public async Task CategoryOfAnotherType_IsRejectedByTheDatabase()
    {
        var owner = await CreateOwnerAsync();
        var transaction = await AddExpenseAsync(owner);

        await AssertRejectedAsync(CategoryKey, InsertSql(
            owner.Account.UserId, owner.Account.Id, owner.Income.Id, TransactionType.Expense));
        await AssertRejectedAsync(CategoryKey,
            $"UPDATE Transactions SET CategoryId = {owner.Income.Id} WHERE Id = {transaction.Id}");
        await AssertRejectedAsync(CategoryKey,
            $"UPDATE Transactions SET Type = {(int)TransactionType.Income} WHERE Id = {transaction.Id}");
    }

    [Fact]
    public async Task CategoryInUse_CannotChangeItsTypeOrOwnerOrBeDeleted()
    {
        var owner = await CreateOwnerAsync();
        var other = await CreateOwnerAsync();
        await AddExpenseAsync(owner);

        await AssertRejectedAsync(CategoryKey,
            $"UPDATE Categories SET Type = {(int)TransactionType.Income} WHERE Id = {owner.Expense.Id}");
        await AssertRejectedAsync(CategoryKey,
            $"UPDATE Categories SET UserId = {other.Account.UserId}, Name = 'Otra' WHERE Id = {owner.Expense.Id}");
        await AssertRejectedAsync(CategoryKey, $"DELETE FROM Categories WHERE Id = {owner.Expense.Id}");
    }

    [Fact]
    public async Task AccountOfAnotherUser_IsRejectedByTheDatabase()
    {
        var owner = await CreateOwnerAsync();
        var other = await CreateOwnerAsync();

        await AssertRejectedAsync(AccountKey, InsertSql(
            owner.Account.UserId, other.Account.Id, null, TransactionType.Expense));
    }

    [Fact]
    public async Task InvalidAmountOrType_IsRejectedByTheDatabase()
    {
        var owner = await CreateOwnerAsync();
        var transaction = new Transaction(owner.Account, TransactionType.Expense, 10m, Date, null, null);
        await AddAsync(transaction);

        await AssertRejectedAsync("CK_Transactions_Amount",
            $"UPDATE Transactions SET Amount = 0 WHERE Id = {transaction.Id}");
        await AssertRejectedAsync("CK_Transactions_Amount",
            $"UPDATE Transactions SET Amount = -10 WHERE Id = {transaction.Id}");
        await AssertRejectedAsync("CK_Transactions_Type",
            $"UPDATE Transactions SET Type = 3 WHERE Id = {transaction.Id}");
    }

    private static FormattableString InsertSql(
        string userId, Guid accountId, Guid? categoryId, TransactionType type) =>
        $"""
        INSERT INTO Transactions
            (Id, UserId, AccountId, CategoryId, Type, Amount, TransactionDate, CreatedAt, UpdatedAt)
        VALUES
            ({Guid.NewGuid()}, {userId}, {accountId}, {categoryId}, {(int)type}, 10, {Date},
             SYSUTCDATETIME(), SYSUTCDATETIME())
        """;

    private async Task AssertRejectedAsync(string constraint, FormattableString sql)
    {
        var exception = await Assert.ThrowsAsync<SqlException>(() =>
            QueryAsync(dbContext => dbContext.Database.ExecuteSqlAsync(sql)));

        Assert.Equal(ConstraintViolation, exception.Number);
        Assert.Contains(constraint, exception.Message);
    }

    private async Task<Owner> CreateOwnerAsync()
    {
        var user = new ApplicationUser();
        var owner = new Owner(
            new Account(user.Id),
            new Category(user.Id, TransactionType.Expense, "Comida"),
            new Category(user.Id, TransactionType.Income, "Sueldo"));
        await AddAsync(user, owner.Account, owner.Expense, owner.Income);
        return owner;
    }

    private async Task<Transaction> AddExpenseAsync(Owner owner)
    {
        var transaction = new Transaction(
            owner.Account, TransactionType.Expense, 10m, Date, owner.Expense, null);
        await AddAsync(transaction);
        return transaction;
    }

    private Task<Transaction> GetAsync(Guid id) =>
        QueryAsync(dbContext => dbContext.Transactions.SingleAsync(t => t.Id == id));

    private Task AddAsync(params object[] entities) => QueryAsync(dbContext =>
    {
        dbContext.AddRange(entities);
        return dbContext.SaveChangesAsync();
    });

    // Each operation uses a new context, so the data comes from the database and not from memory.
    private async Task<T> QueryAsync<T>(Func<MiFinDbContext, Task<T>> query)
    {
        using var scope = factory.Services.CreateScope();
        return await query(scope.ServiceProvider.GetRequiredService<MiFinDbContext>());
    }

    private sealed record Owner(Account Account, Category Expense, Category Income);
}
