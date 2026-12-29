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

    /// <summary>Moves the start of a unit forward, or backward with a negative count.</summary>
    public static DateOnly Move(this SummaryUnit unit, DateOnly start, int count) => unit switch
    {
        SummaryUnit.Day => start.AddDays(count),
        SummaryUnit.Month => start.AddMonths(count),
        SummaryUnit.Year => start.AddYears(count),
        _ => throw new ArgumentOutOfRangeException(nameof(unit))
    };
}
