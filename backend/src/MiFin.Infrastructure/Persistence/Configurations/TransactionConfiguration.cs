using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MiFin.Domain.Accounts;
using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;

namespace MiFin.Infrastructure.Persistence.Configurations;

public class TransactionConfiguration : IEntityTypeConfiguration<Transaction>
{
    public void Configure(EntityTypeBuilder<Transaction> builder)
    {
        builder.ToTable(table =>
        {
            table.HasCheckConstraint("CK_Transactions_Type", "[Type] IN (1, 2)");
            table.HasCheckConstraint("CK_Transactions_Amount", "[Amount] > 0");
        });

        builder.Property(transaction => transaction.Amount).HasPrecision(18, 2);
        builder.Property(transaction => transaction.Description)
            .HasMaxLength(Transaction.DescriptionMaxLength);

        builder.HasIndex(transaction => new
        {
            transaction.UserId,
            transaction.TransactionDate,
            transaction.CreatedAt
        });

        // The owner is part of the key, so the account must belong to the same user (DEC-035).
        builder.HasOne<Account>()
            .WithMany()
            .HasForeignKey(transaction => new { transaction.AccountId, transaction.UserId })
            .HasPrincipalKey(account => new { account.Id, account.UserId })
            .OnDelete(DeleteBehavior.NoAction);

        // The category must have the same owner and type. It is not checked without a category (DEC-035).
        builder.HasOne<Category>()
            .WithMany()
            .HasForeignKey(transaction => new { transaction.CategoryId, transaction.UserId, transaction.Type })
            .HasPrincipalKey(category => new { category.Id, category.UserId, category.Type })
            .OnDelete(DeleteBehavior.NoAction);
    }
}
