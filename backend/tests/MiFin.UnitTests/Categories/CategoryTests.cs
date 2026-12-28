using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;

namespace MiFin.UnitTests.Categories;

public class CategoryTests
{
    [Theory]
    [InlineData(TransactionType.Income)]
    [InlineData(TransactionType.Expense)]
    public void NewCategory_IsActiveAndKeepsItsData(TransactionType type)
    {
        var category = new Category("user", type, "  Comida y bebida ");

        Assert.NotEqual(Guid.Empty, category.Id);
        Assert.Equal("user", category.UserId);
        Assert.Equal(type, category.Type);
        Assert.Equal("Comida y bebida", category.Name);
        Assert.True(category.IsActive);
        Assert.Equal(DateTimeKind.Utc, category.CreatedAt.Kind);
        Assert.Equal(category.CreatedAt, category.UpdatedAt);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(3)]
    public void NewCategory_WithUnknownType_Throws(int type)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            new Category("user", (TransactionType)type, "Comida"));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void NewCategory_WithoutOwner_Throws(string userId)
    {
        Assert.Throws<ArgumentException>(() => new Category(userId, TransactionType.Expense, "Comida"));
    }

    [Fact]
    public void Rename_ChangesOnlyTheName()
    {
        var category = CreateCategory();
        category.Deactivate();

        category.Rename(" Supermercado ");

        Assert.Equal("Supermercado", category.Name);
        Assert.Equal(TransactionType.Expense, category.Type);
        Assert.False(category.IsActive);
        Assert.True(category.UpdatedAt >= category.CreatedAt);
    }

    public static TheoryData<string?> InvalidNames =>
        [null, "", "   ", new string('a', Category.NameMaxLength + 1)];

    [Theory]
    [MemberData(nameof(InvalidNames))]
    public void InvalidName_IsRejectedAndThePreviousOneIsKept(string? name)
    {
        var category = CreateCategory();

        Assert.False(Category.IsValidName(name));
        Assert.Throws<ArgumentException>(() => new Category("user", TransactionType.Expense, name!));
        Assert.Throws<ArgumentException>(() => category.Rename(name!));
        Assert.Equal("Comida", category.Name);
    }

    [Fact]
    public void NameLength_IsMeasuredWithoutOuterSpaces()
    {
        var name = new string('a', Category.NameMaxLength);

        Assert.Equal(name, new Category("user", TransactionType.Expense, $" {name} ").Name);
    }

    [Fact]
    public void DeactivateAndReactivate_ChangeTheState()
    {
        var category = CreateCategory();

        category.Deactivate();
        Assert.False(category.IsActive);

        category.Reactivate();
        Assert.True(category.IsActive);
    }

    [Fact]
    public void RepeatingTheState_DoesNotCountAsAChange()
    {
        var category = CreateCategory();
        category.Reactivate();
        Assert.Equal(category.CreatedAt, category.UpdatedAt);

        category.Deactivate();
        var updatedAt = category.UpdatedAt;
        category.Deactivate();
        Assert.Equal(updatedAt, category.UpdatedAt);
    }

    private static Category CreateCategory() => new("user", TransactionType.Expense, "Comida");
}
