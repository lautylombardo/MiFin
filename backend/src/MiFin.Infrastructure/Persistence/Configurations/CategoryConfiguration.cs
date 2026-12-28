using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MiFin.Domain.Categories;
using MiFin.Infrastructure.Identity;

namespace MiFin.Infrastructure.Persistence.Configurations;

public class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    public const string NameIndex = "IX_Categories_UserId_Type_Name";

    public void Configure(EntityTypeBuilder<Category> builder)
    {
        builder.ToTable(table =>
            table.HasCheckConstraint("CK_Categories_Type", "[Type] IN (1, 2)"));

        builder.Property(category => category.Name).HasMaxLength(Category.NameMaxLength);

        // Target of the composite foreign key that transactions will use (DEC-035).
        builder.HasAlternateKey(category => new { category.Id, category.UserId, category.Type });

        // Unique names per user and type, including inactive categories (BR-018).
        builder.HasIndex(category => new { category.UserId, category.Type, category.Name })
            .IsUnique()
            .HasDatabaseName(NameIndex);

        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(category => category.UserId)
            .OnDelete(DeleteBehavior.NoAction);
    }
}
