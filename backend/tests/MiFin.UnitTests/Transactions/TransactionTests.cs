using System.Globalization;
using MiFin.Domain.Accounts;
using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;

namespace MiFin.UnitTests.Transactions;

public class TransactionTests
{
    private static readonly DateOnly Date = new(2026, 12, 28);

    private readonly Account _account = new("user");
    private readonly Category _food = new("user", TransactionType.Expense, "Comida");
    private readonly Category _salary = new("user", TransactionType.Income, "Sueldo");

    [Fact]
    public void NewTransaction_BelongsToTheAccountAndItsOwner()
    {
        var transaction = new Transaction(
            _account, TransactionType.Expense, 1500.50m, Date, _food, "  Supermercado ");

        Assert.NotEqual(Guid.Empty, transaction.Id);
        Assert.Equal("user", transaction.UserId);
        Assert.Equal(_account.Id, transaction.AccountId);
        Assert.Equal(TransactionType.Expense, transaction.Type);
        Assert.Equal(1500.50m, transaction.Amount);
        Assert.Equal(Date, transaction.TransactionDate);
        Assert.Equal(_food.Id, transaction.CategoryId);
        Assert.Equal("Supermercado", transaction.Description);
        Assert.Equal(DateTimeKind.Utc, transaction.CreatedAt.Kind);
        Assert.Equal(transaction.CreatedAt, transaction.UpdatedAt);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void CategoryAndDescription_AreOptional(string? description)
    {
        var transaction = new Transaction(
            _account, TransactionType.Income, 1m, Date, category: null, description);

        Assert.Null(transaction.CategoryId);
        Assert.Null(transaction.Description);
    }

    [Fact]
    public void Date_CanBeInTheFuture()
    {
        var future = Date.AddYears(5);

        Assert.Equal(future, CreateExpense(date: future).TransactionDate);
    }

    // Strings, because attributes do not accept decimals.
    [Theory]
    [InlineData("0.01")]
    [InlineData("999999999999.99")]
    public void AmountWithinTheLimits_IsAccepted(string text)
    {
        var amount = decimal.Parse(text, CultureInfo.InvariantCulture);

        Assert.Equal(amount, CreateExpense(amount).Amount);
    }

    [Theory]
    [InlineData("0")]
    [InlineData("-10")]
    [InlineData("10.001")]
    [InlineData("1000000000000")]
    public void InvalidAmount_IsRejected(string text)
    {
        var amount = decimal.Parse(text, CultureInfo.InvariantCulture);
        var transaction = CreateExpense();

        Assert.False(Transaction.IsValidAmount(amount));
        Assert.Throws<ArgumentOutOfRangeException>(() => CreateExpense(amount));
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            transaction.Update(TransactionType.Expense, amount, Date, _food, null));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(3)]
    public void UnknownType_IsRejected(int type)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            new Transaction(_account, (TransactionType)type, 10m, Date, null, null));
    }

    [Fact]
    public void DescriptionLength_IsMeasuredWithoutOuterSpaces()
    {
        var longest = new string('a', Transaction.DescriptionMaxLength);

        Assert.Equal(longest, CreateExpense(description: $" {longest} ").Description);
        Assert.False(Transaction.IsValidDescription(longest + "a"));
        Assert.Throws<ArgumentException>(() => CreateExpense(description: longest + "a"));
    }

    [Fact]
    public void CategoryOfAnotherUserOrType_IsRejected()
    {
        var foreign = new Category("other", TransactionType.Expense, "Comida");

        Assert.Throws<ArgumentException>(() => CreateExpense(category: foreign));
        Assert.Throws<ArgumentException>(() => CreateExpense(category: _salary));
    }

    [Fact]
    public void InactiveCategory_CannotBeAssigned()
    {
        var transaction = CreateExpense();
        var gym = new Category("user", TransactionType.Expense, "Gimnasio");
        gym.Deactivate();

        Assert.Throws<ArgumentException>(() => CreateExpense(category: gym));
        Assert.Throws<ArgumentException>(() =>
            transaction.Update(TransactionType.Expense, 10m, Date, gym, null));
    }

    [Fact]
    public void InactiveCategory_IsKeptWhenEditingOtherData()
    {
        var transaction = CreateExpense(category: _food);
        _food.Deactivate();

        transaction.Update(TransactionType.Expense, 25m, Date.AddDays(1), _food, "Corregido");

        Assert.Equal(_food.Id, transaction.CategoryId);
        Assert.Equal(25m, transaction.Amount);
    }

    [Fact]
    public void InactiveCategory_CannotBeAssignedAgainAfterRemovingIt()
    {
        var transaction = CreateExpense(category: _food);
        _food.Deactivate();
        transaction.Update(TransactionType.Expense, 10m, Date, category: null, null);

        Assert.Throws<ArgumentException>(() =>
            transaction.Update(TransactionType.Expense, 10m, Date, _food, null));
    }

    [Fact]
    public void Update_ReplacesTheDataAndKeepsTheOwner()
    {
        var transaction = CreateExpense(category: _food, description: "Antes");
        var (id, createdAt) = (transaction.Id, transaction.CreatedAt);

        transaction.Update(TransactionType.Income, 99.99m, Date.AddDays(-1), _salary, null);

        Assert.Equal(TransactionType.Income, transaction.Type);
        Assert.Equal(99.99m, transaction.Amount);
        Assert.Equal(Date.AddDays(-1), transaction.TransactionDate);
        Assert.Equal(_salary.Id, transaction.CategoryId);
        Assert.Null(transaction.Description);
        Assert.Equal((id, createdAt), (transaction.Id, transaction.CreatedAt));
        Assert.Equal(("user", _account.Id), (transaction.UserId, transaction.AccountId));
        Assert.True(transaction.UpdatedAt >= createdAt);
    }

    [Fact]
    public void ChangingTheType_RequiresAnotherCategoryOrNone()
    {
        var transaction = CreateExpense(category: _food);

        Assert.Throws<ArgumentException>(() =>
            transaction.Update(TransactionType.Income, 10m, Date, _food, null));

        transaction.Update(TransactionType.Income, 10m, Date, category: null, null);
        Assert.Equal(TransactionType.Income, transaction.Type);
        Assert.Null(transaction.CategoryId);
    }

    [Fact]
    public void RejectedUpdate_ChangesNothing()
    {
        var transaction = CreateExpense(10m, category: _food, description: "Antes");
        var updatedAt = transaction.UpdatedAt;

        // The description is the last rule to be checked, so the other data is valid.
        Assert.Throws<ArgumentException>(() => transaction.Update(
            TransactionType.Income,
            20m,
            Date.AddDays(1),
            _salary,
            new string('a', Transaction.DescriptionMaxLength + 1)));

        Assert.Equal(TransactionType.Expense, transaction.Type);
        Assert.Equal(10m, transaction.Amount);
        Assert.Equal(Date, transaction.TransactionDate);
        Assert.Equal(_food.Id, transaction.CategoryId);
        Assert.Equal("Antes", transaction.Description);
        Assert.Equal(updatedAt, transaction.UpdatedAt);
    }

    private Transaction CreateExpense(
        decimal amount = 10m,
        DateOnly? date = null,
        Category? category = null,
        string? description = null) =>
        new(_account, TransactionType.Expense, amount, date ?? Date, category, description);
}
