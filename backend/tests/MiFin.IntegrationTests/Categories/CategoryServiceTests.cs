using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Application.Categories;
using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Categories;
using MiFin.Infrastructure.Identity;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests.Categories;

/// <summary>Database errors that cannot be reproduced reliably through the API.</summary>
public class CategoryServiceTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task NameTakenAfterTheCheck_IsReportedAsConflict(bool isRename)
    {
        var userId = await CreateUserAsync();
        var category = new Category(userId, TransactionType.Expense, "Transporte");
        await SaveAsync(category);
        var other = new Category(userId, TransactionType.Expense, "Comida");
        other.Deactivate();

        var result = await RunAsync(
            beforeSave: () => SaveAsync(other),
            service => isRename
                ? service.RenameAsync(userId, category.Id, "Comida", default)
                : service.CreateAsync(userId, "Comida", TransactionType.Expense, default));

        Assert.Equal(CategoryStatus.NameTaken, result.Status);
        Assert.Equal(
            new CategoryResponse(other.Id, "Comida", TransactionType.Expense, false),
            result.ExistingCategory);
    }

    [Fact]
    public async Task OtherDatabaseErrors_AreNotReportedAsConflict()
    {
        await Assert.ThrowsAsync<DbUpdateException>(() => RunAsync(
            beforeSave: () => Task.CompletedTask,
            service => service.CreateAsync("unknown", "Comida", TransactionType.Expense, default)));
    }

    /// <summary>Runs the service, and the given action between its check of the name and its save.</summary>
    private async Task<CategoryResult> RunAsync(
        Func<Task> beforeSave,
        Func<CategoryService, Task<CategoryResult>> operation)
    {
        using var scope = factory.Services.CreateScope();
        var options = scope.ServiceProvider.GetRequiredService<DbContextOptions<MiFinDbContext>>();
        await using var dbContext = new MiFinDbContext(
            new DbContextOptionsBuilder<MiFinDbContext>(options)
                .AddInterceptors(new BeforeSaveInterceptor(beforeSave))
                .Options);

        return await operation(new CategoryService(dbContext));
    }

    private async Task<string> CreateUserAsync()
    {
        var user = new ApplicationUser();
        await SaveAsync(user);
        return user.Id;
    }

    private async Task SaveAsync(object entity)
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        dbContext.Add(entity);
        await dbContext.SaveChangesAsync();
    }

    private class BeforeSaveInterceptor(Func<Task> action) : SaveChangesInterceptor
    {
        public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
            DbContextEventData eventData,
            InterceptionResult<int> result,
            CancellationToken cancellationToken = default)
        {
            await action();
            return result;
        }
    }
}
