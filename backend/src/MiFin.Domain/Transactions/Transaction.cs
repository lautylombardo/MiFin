using MiFin.Domain.Accounts;
using MiFin.Domain.Categories;
using MiFin.Domain.Common;

namespace MiFin.Domain.Transactions;

/// <summary>Income or expense of a user. The type says whether the amount adds or subtracts.</summary>
public class Transaction
{
    public const int DescriptionMaxLength = 250;

    public Transaction(
        Account account,
        TransactionType type,
        decimal amount,
        DateOnly transactionDate,
        Category? category,
        string? description)
    {
        ArgumentNullException.ThrowIfNull(account);

        Id = Guid.NewGuid();
        UserId = account.UserId;
        AccountId = account.Id;
        SetData(type, amount, transactionDate, category, description);
        CreatedAt = DateTime.UtcNow;
        UpdatedAt = CreatedAt;
    }

    /// <summary>For Entity Framework Core.</summary>
    private Transaction()
    {
        UserId = null!;
    }

    public Guid Id { get; private set; }

    public string UserId { get; private set; }

    public Guid AccountId { get; private set; }

    public Guid? CategoryId { get; private set; }

    public TransactionType Type { get; private set; }

    public decimal Amount { get; private set; }

    public string? Description { get; private set; }

    /// <summary>Calendar date, which can be in the future (BR-014).</summary>
    public DateOnly TransactionDate { get; private set; }

    public DateTime CreatedAt { get; private set; }

    public DateTime UpdatedAt { get; private set; }

    /// <summary>It must be positive (BR-001).</summary>
    public static bool IsValidAmount(decimal amount) => amount > 0 && Money.IsValid(amount);

    public static bool IsValidDescription(string? description) =>
        description is null || description.Trim().Length <= DescriptionMaxLength;

    /// <summary>
    /// The category must have the same owner and type (BR-004, BR-010), and be active unless the
    /// transaction already had it (BR-013).
    /// </summary>
    public static bool CanUseCategory(
        Category? category,
        string userId,
        TransactionType type,
        Guid? currentCategoryId = null) =>
        category is null
        || (category.UserId == userId
            && category.Type == type
            && (category.IsActive || category.Id == currentCategoryId));

    /// <summary>The type can change, but then the category must match the new one (BR-020).</summary>
    public void Update(
        TransactionType type,
        decimal amount,
        DateOnly transactionDate,
        Category? category,
        string? description)
    {
        SetData(type, amount, transactionDate, category, description);
        UpdatedAt = DateTime.UtcNow;
    }

    private void SetData(
        TransactionType type,
        decimal amount,
        DateOnly transactionDate,
        Category? category,
        string? description)
    {
        if (!Enum.IsDefined(type))
        {
            throw new ArgumentOutOfRangeException(nameof(type));
        }

        if (!IsValidAmount(amount))
        {
            throw new ArgumentOutOfRangeException(nameof(amount));
        }

        if (!CanUseCategory(category, UserId, type, CategoryId))
        {
            throw new ArgumentException("The transaction cannot use the category.", nameof(category));
        }

        if (!IsValidDescription(description))
        {
            throw new ArgumentException("The description is too long.", nameof(description));
        }

        Type = type;
        Amount = amount;
        TransactionDate = transactionDate;
        CategoryId = category?.Id;
        Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
    }
}
