namespace MiFin.Domain.Accounts;

/// <summary>The user's personal account. Each user has exactly one.</summary>
public class Account
{
    public const string DefaultName = "Cuenta personal";
    public const int NameMaxLength = 100;

    /// <summary>Limit in both directions. JavaScript can represent it exactly to the cent.</summary>
    public const decimal MaxInitialBalance = 999_999_999_999.99m;

    public Account(string userId)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(userId);

        Id = Guid.NewGuid();
        UserId = userId;
        CreatedAt = DateTime.UtcNow;
        UpdatedAt = CreatedAt;
    }

    public Guid Id { get; private set; }

    public string UserId { get; private set; }

    public string Name { get; private set; } = DefaultName;

    public decimal InitialBalance { get; private set; }

    public DateTime CreatedAt { get; private set; }

    public DateTime UpdatedAt { get; private set; }

    /// <summary>It can be negative (BR-015). More than two decimals would be rounded when stored.</summary>
    public static bool IsValidInitialBalance(decimal value) =>
        Math.Abs(value) <= MaxInitialBalance && decimal.Round(value, 2) == value;

    public void UpdateInitialBalance(decimal initialBalance)
    {
        if (!IsValidInitialBalance(initialBalance))
        {
            throw new ArgumentOutOfRangeException(nameof(initialBalance));
        }

        InitialBalance = initialBalance;
        UpdatedAt = DateTime.UtcNow;
    }
}
