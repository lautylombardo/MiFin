using MiFin.Domain.Transactions;

namespace MiFin.Domain.Categories;

/// <summary>
/// Classifies the income or the expenses of a user. It is never deleted, only deactivated.
/// Names are unique per user and type (BR-018), which the database enforces.
/// </summary>
public class Category
{
    public const int NameMaxLength = 100;

    public Category(string userId, TransactionType type, string name)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);

        if (!Enum.IsDefined(type))
        {
            throw new ArgumentOutOfRangeException(nameof(type));
        }

        Id = Guid.NewGuid();
        UserId = userId;
        Type = type;
        Name = NormalizeName(name);
        CreatedAt = DateTime.UtcNow;
        UpdatedAt = CreatedAt;
    }

    public Guid Id { get; private set; }

    public string UserId { get; private set; }

    /// <summary>It cannot change after creation (BR-017).</summary>
    public TransactionType Type { get; private set; }

    public string Name { get; private set; }

    public bool IsActive { get; private set; } = true;

    public DateTime CreatedAt { get; private set; }

    public DateTime UpdatedAt { get; private set; }

    public static bool IsValidName(string? name) =>
        !string.IsNullOrWhiteSpace(name) && name.Trim().Length <= NameMaxLength;

    public void Rename(string name)
    {
        Name = NormalizeName(name);
        UpdatedAt = DateTime.UtcNow;
    }

    public void Deactivate() => SetActive(false);

    public void Reactivate() => SetActive(true);

    private void SetActive(bool isActive)
    {
        if (IsActive == isActive)
        {
            return;
        }

        IsActive = isActive;
        UpdatedAt = DateTime.UtcNow;
    }

    private static string NormalizeName(string name) =>
        IsValidName(name)
            ? name.Trim()
            : throw new ArgumentException("The category name is empty or too long.", nameof(name));
}
