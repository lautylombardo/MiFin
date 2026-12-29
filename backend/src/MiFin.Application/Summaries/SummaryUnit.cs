namespace MiFin.Application.Summaries;

public enum SummaryUnit
{
    Day,
    Month,
    Year
}

public static class SummaryUnitExtensions
{
    /// <summary>First day of the unit that contains the date.</summary>
    public static DateOnly GetStart(this SummaryUnit unit, DateOnly date) => unit switch
    {
        SummaryUnit.Day => date,
        SummaryUnit.Month => new DateOnly(date.Year, date.Month, 1),
        SummaryUnit.Year => new DateOnly(date.Year, 1, 1),
        _ => throw new ArgumentOutOfRangeException(nameof(unit))
    };

    /// <summary>
    /// Moves a date forward, or backward with a negative count. If the day does not exist in the new
    /// month, it uses the last one.
    /// </summary>
    public static DateOnly Move(this SummaryUnit unit, DateOnly date, int count) => unit switch
    {
        SummaryUnit.Day => date.AddDays(count),
        SummaryUnit.Month => date.AddMonths(count),
        SummaryUnit.Year => date.AddYears(count),
        _ => throw new ArgumentOutOfRangeException(nameof(unit))
    };
}
