using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MiFin.Domain.Accounts;
using MiFin.Infrastructure.Identity;

namespace MiFin.Infrastructure.Persistence.Configurations;

public class AccountConfiguration : IEntityTypeConfiguration<Account>
{
    public void Configure(EntityTypeBuilder<Account> builder)
    {
        builder.Property(account => account.Name).HasMaxLength(Account.NameMaxLength);
        builder.Property(account => account.InitialBalance).HasPrecision(18, 2);

        // Target of the composite foreign key that transactions will use (DEC-035).
        builder.HasAlternateKey(account => new { account.Id, account.UserId });

        // One account per user (DEC-017).
        builder.HasIndex(account => account.UserId).IsUnique();

        builder.HasOne<ApplicationUser>()
            .WithOne()
            .HasForeignKey<Account>(account => account.UserId)
            .OnDelete(DeleteBehavior.NoAction);
    }
}
