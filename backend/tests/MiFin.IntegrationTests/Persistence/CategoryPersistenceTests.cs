using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Identity;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests.Persistence;

public class CategoryPersistenceTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const int UniqueIndexViolation = 2601;
    private const int ConstraintViolation = 547;

    [Fact]
    public async Task NewCategory_IsStoredWithItsData()
    {
        var userId = await CreateUserAsync();
        var category = new Category(userId, TransactionType.Income, "Sueldo");
        await AddAsync(category);

        var stored = await QueryAsync(dbContext => dbContext.Categories.SingleAsync(c => c.Id == category.Id));

        Assert.Equal(userId, stored.UserId);
        Assert.Equal(TransactionType.Income, stored.Type);
        Assert.Equal("Sueldo", stored.Name);
        Assert.True(stored.IsActive);
        Assert.Equal(DateTimeKind.Utc, stored.CreatedAt.Kind);
        Assert.Equal(category.CreatedAt, stored.CreatedAt);
    }

    [Theory]
    [InlineData("Comida", true)]
    [InlineData("comida", true)]
    [InlineData("Comida", false)]
    public async Task RepeatedName_IsRejected_EvenIfTheOtherIsInactive(string repeatedName, bool isActive)
    {
        var userId = await CreateUserAsync();
        var category = new Category(userId, TransactionType.Expense, "Comida");
        if (!isActive)
        {
            category.Deactivate();
        }

        await AddAsync(category);

        var exception = await Assert.ThrowsAsync<DbUpdateException>(() =>
            AddAsync(new Category(userId, TransactionType.Expense, repeatedName)));

        var sqlException = Assert.IsType<SqlException>(exception.InnerException);
        Assert.Equal(UniqueIndexViolation, sqlException.Number);
        Assert.Contains("IX_Categories_UserId_Type_Name", sqlException.Message);
    }

    [Fact]
    public async Task SameName_IsAllowedForOtherTypeOtherUserOrDifferentAccent()
    {
        var userId = await CreateUserAsync();
        var otherUserId = await CreateUserAsync();

        await AddAsync(new Category(userId, TransactionType.Expense, "Café"));
        await AddAsync(new Category(userId, TransactionType.Income, "Café"));
        await AddAsync(new Category(otherUserId, TransactionType.Expense, "Café"));
        await AddAsync(new Category(userId, TransactionType.Expense, "Cafe"));

        Assert.Equal(3, await QueryAsync(dbContext => dbContext.Categories.CountAsync(c => c.UserId == userId)));
    }

    [Fact]
    public async Task UnknownType_IsRejectedByTheDatabase()
    {
        var userId = await CreateUserAsync();
        var category = new Category(userId, TransactionType.Expense, "Comida");
        await AddAsync(category);

        var exception = await Assert.ThrowsAsync<SqlException>(() => QueryAsync(dbContext =>
            dbContext.Database.ExecuteSqlAsync($"UPDATE Categories SET Type = 3 WHERE Id = {category.Id}")));

        Assert.Equal(ConstraintViolation, exception.Number);
        Assert.Contains("CK_Categories_Type", exception.Message);
    }

    [Fact]
    public async Task UnknownOwner_IsRejectedByTheDatabase()
    {
        var exception = await Assert.ThrowsAsync<DbUpdateException>(() =>
            AddAsync(new Category("unknown", TransactionType.Expense, "Comida")));

        Assert.Equal(ConstraintViolation, Assert.IsType<SqlException>(exception.InnerException).Number);
    }

    private async Task<string> CreateUserAsync()
    {
        var user = new ApplicationUser();
        await AddAsync(user);
        return user.Id;
    }

    private Task AddAsync(object entity) => QueryAsync(dbContext =>
    {
        dbContext.Add(entity);
        return dbContext.SaveChangesAsync();
    });

    // Each operation uses a new context, so the data comes from the database and not from memory.
    private async Task<T> QueryAsync<T>(Func<MiFinDbContext, Task<T>> query)
    {
        using var scope = factory.Services.CreateScope();
        return await query(scope.ServiceProvider.GetRequiredService<MiFinDbContext>());
    }
}
