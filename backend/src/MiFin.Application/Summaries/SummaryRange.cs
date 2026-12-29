namespace MiFin.Application.Summaries;

/// <param name="To">Last day, included.</param>
/// <param name="EvolutionFrom">First day of the evolution, which ends with the range.</param>
/// <param name="Unit">How the evolution is grouped.</param>
public record SummaryRange(DateOnly From, DateOnly To, DateOnly EvolutionFrom, SummaryUnit Unit)
{
    private const int EvolutionMonths = 6;
    private const int EvolutionYears = 5;
    private const int MaxDaysByDay = 31;
    private const int MaxMonthsByMonth = 24;

    /// <summary>The month of the date, with the evolution of the last months.</summary>
    public static SummaryRange ForMonth(DateOnly date) =>
        ForUnit(SummaryUnit.Month, date, EvolutionMonths);

    /// <summary>The year of the date, with the evolution of the last years.</summary>
    public static SummaryRange ForYear(DateOnly date) =>
        ForUnit(SummaryUnit.Year, date, EvolutionYears);

    /// <summary>Any two dates, with the evolution inside them.</summary>
    public static SummaryRange ForDates(DateOnly from, DateOnly to)
    {
        var days = to.DayNumber - from.DayNumber + 1;
        var months = (to.Year - from.Year) * 12 + to.Month - from.Month + 1;
        var unit = days <= MaxDaysByDay ? SummaryUnit.Day
            : months <= MaxMonthsByMonth ? SummaryUnit.Month
            : SummaryUnit.Year;

        return new SummaryRange(from, to, from, unit);
    }

    private static SummaryRange ForUnit(SummaryUnit unit, DateOnly date, int evolutionLength)
    {
        var from = unit.GetStart(date);

        return new SummaryRange(
            from,
            unit.Move(from, 1).AddDays(-1),
            unit.Move(from, 1 - evolutionLength),
            unit);
    }
}
