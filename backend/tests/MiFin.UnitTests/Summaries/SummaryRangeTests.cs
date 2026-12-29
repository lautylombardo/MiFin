using MiFin.Application.Summaries;

namespace MiFin.UnitTests.Summaries;

public class SummaryRangeTests
{
    private static readonly DateOnly Later = new(2030, 1, 1);

    [Fact]
    public void Month_CoversItsDaysAndTheEvolutionOfSixMonths() =>
        Assert.Equal(
            new SummaryRange(
                new(2028, 2, 1), new(2028, 2, 29), new(2027, 9, 1), SummaryUnit.Month,
                new(new(2028, 2, 1), new(2028, 2, 29), new(2028, 1, 1), new(2028, 1, 31))),
            SummaryRange.ForMonth(new DateOnly(2028, 2, 29), Later));

    [Fact]
    public void Year_CoversItsDaysAndTheEvolutionOfFiveYears() =>
        Assert.Equal(
            new SummaryRange(
                new(2026, 1, 1), new(2026, 12, 31), new(2022, 1, 1), SummaryUnit.Year,
                new(new(2026, 1, 1), new(2026, 12, 31), new(2025, 1, 1), new(2025, 12, 31))),
            SummaryRange.ForYear(new DateOnly(2026, 12, 29), Later));

    [Theory]
    [InlineData("2026-12-29", "2026-12-29", SummaryUnit.Day)]
    [InlineData("2026-12-01", "2026-12-31", SummaryUnit.Day)]
    [InlineData("2026-12-01", "2027-01-01", SummaryUnit.Month)]
    [InlineData("2025-01-31", "2026-12-01", SummaryUnit.Month)]
    [InlineData("2024-12-31", "2026-12-01", SummaryUnit.Year)]
    public void Dates_AreGroupedAccordingToTheirLength(string from, string to, SummaryUnit unit)
    {
        var (first, last) = (DateOnly.Parse(from), DateOnly.Parse(to));

        var range = SummaryRange.ForDates(first, last, Later);

        Assert.Equal((first, last, first, unit), (range.From, range.To, range.EvolutionFrom, range.Unit));
    }

    [Theory]
    [InlineData("2026-12-29", "2026-12-29", "2026-12-28", "2026-12-28")]
    [InlineData("2027-01-01", "2027-01-09", "2026-12-23", "2026-12-31")]
    public void Dates_AreComparedWithTheSameNumberOfDaysJustBefore(
        string from, string to, string previousFrom, string previousTo)
    {
        var (first, last) = (DateOnly.Parse(from), DateOnly.Parse(to));

        Assert.Equal(
            new ComparisonRange(first, last, DateOnly.Parse(previousFrom), DateOnly.Parse(previousTo)),
            SummaryRange.ForDates(first, last, first).Comparison);
    }

    [Theory]
    [InlineData("2026-12-10", "2026-12-10", "2026-11-01", "2026-11-10")]
    [InlineData("2027-03-30", "2027-03-30", "2027-02-01", "2027-02-28")]
    [InlineData("2027-02-28", "2027-02-28", "2027-01-01", "2027-01-31")]
    public void MonthInProgress_IsComparedWithTheSameStretch(
        string today, string to, string previousFrom, string previousTo)
    {
        var date = DateOnly.Parse(today);

        Assert.Equal(
            new ComparisonRange(
                new DateOnly(date.Year, date.Month, 1),
                DateOnly.Parse(to),
                DateOnly.Parse(previousFrom),
                DateOnly.Parse(previousTo)),
            SummaryRange.ForMonth(date, date).Comparison);
    }

    [Fact]
    public void YearInProgress_IsComparedWithTheSameStretch() =>
        Assert.Equal(
            new ComparisonRange(new(2028, 1, 1), new(2028, 2, 29), new(2027, 1, 1), new(2027, 2, 28)),
            SummaryRange.ForYear(new DateOnly(2028, 2, 29), new DateOnly(2028, 2, 29)).Comparison);

    [Fact]
    public void FuturePeriods_AreNotCompared()
    {
        var (date, today) = (new DateOnly(2027, 1, 1), new DateOnly(2026, 12, 31));

        Assert.Null(SummaryRange.ForMonth(date, today).Comparison);
        Assert.Null(SummaryRange.ForYear(date, today).Comparison);
        Assert.Null(SummaryRange.ForDates(date, date, today).Comparison);
    }
}
