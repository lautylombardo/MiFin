namespace MiFin.Application.Summaries;

/// <param name="To">Last day, included.</param>
/// <param name="EvolutionFrom">First day of the evolution, which ends with the range.</param>
/// <param name="Unit">How the evolution is grouped.</param>
/// <param name="Comparison">Null when the range has not started.</param>
public record SummaryRange(
    DateOnly From,
    DateOnly To,
    DateOnly EvolutionFrom,
    SummaryUnit Unit,
    ComparisonRange? Comparison)
{
    private const int EvolutionMonths = 6;
    private const int EvolutionYears = 5;
    private const int MaxDaysByDay = 31;
    private const int MaxMonthsByMonth = 24;

    /// <summary>The month of the date, with the evolution of the last months.</summary>
    public static SummaryRange ForMonth(DateOnly date, DateOnly today) =>
        ForUnit(SummaryUnit.Month, date, EvolutionMonths, today);

    /// <summary>The year of the date, with the evolution of the last years.</summary>
    public static SummaryRange ForYear(DateOnly date, DateOnly today) =>
        ForUnit(SummaryUnit.Year, date, EvolutionYears, today);

    /// <summary>Any two dates, with the evolution inside them.</summary>
    public static SummaryRange ForDates(DateOnly from, DateOnly to, DateOnly today)
    {
        var days = to.DayNumber - from.DayNumber + 1;
        var months = (to.Year - from.Year) * 12 + to.Month - from.Month + 1;
        var unit = days <= MaxDaysByDay ? SummaryUnit.Day
            : months <= MaxMonthsByMonth ? SummaryUnit.Month
            : SummaryUnit.Year;

        var comparison = from > today
            ? null
            : new ComparisonRange(from, to, from.AddDays(-days), from.AddDays(-1));

        return new SummaryRange(from, to, from, unit, comparison);
    }

    private static SummaryRange ForUnit(SummaryUnit unit, DateOnly date, int evolutionLength, DateOnly today)
    {
        var from = unit.GetStart(date);
        var to = unit.Move(from, 1).AddDays(-1);

        return new SummaryRange(
            from,
            to,
            unit.Move(from, 1 - evolutionLength),
            unit,
            GetComparison(unit, from, to, today));
    }

    private static ComparisonRange? GetComparison(
        SummaryUnit unit, DateOnly from, DateOnly to, DateOnly today)
    {
        if (from > today)
        {
            return null;
        }

        var previousFrom = unit.Move(from, -1);

        return today < to
            ? new ComparisonRange(from, today, previousFrom, unit.Move(today, -1))
            : new ComparisonRange(from, to, previousFrom, from.AddDays(-1));
    }
}
