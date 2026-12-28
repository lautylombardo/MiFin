using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using MiFin.Domain.Accounts;
using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Identity;

namespace MiFin.Infrastructure.Persistence;

public class MiFinDbContext : IdentityDbContext<ApplicationUser>
{
    public MiFinDbContext(DbContextOptions<MiFinDbContext> options)
        : base(options)
    {
    }

    public DbSet<Account> Accounts => Set<Account>();

    public DbSet<Category> Categories => Set<Category>();

    public DbSet<Transaction> Transactions => Set<Transaction>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        base.ConfigureConventions(configurationBuilder);

        configurationBuilder.Properties<DateTime>().HaveConversion<UtcDateTimeConverter>();
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.ApplyConfigurationsFromAssembly(typeof(MiFinDbContext).Assembly);
    }
}
