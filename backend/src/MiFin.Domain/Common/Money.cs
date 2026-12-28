namespace MiFin.Domain.Common;

/// <summary>Rules shared by every amount.</summary>
public static class Money
{
    /// <summary>Limit in both directions. JavaScript can represent it exactly to the cent.</summary>
    public const decimal MaxValue = 999_999_999_999.99m;

    /// <summary>More than two decimals would be rounded when stored.</summary>
    public static bool IsValid(decimal value) =>
        Math.Abs(value) <= MaxValue && decimal.Round(value, 2) == value;
}
