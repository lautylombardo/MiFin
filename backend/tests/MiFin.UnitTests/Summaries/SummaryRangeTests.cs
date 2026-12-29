using MiFin.Application.Summaries;

namespace MiFin.UnitTests.Summaries;

public class SummaryRangeTests
{
    [Fact]
    public void Month_CoversItsDaysAndTheEvolutionOfSixMonths() =>
        Assert.Equal(
            new SummaryRange(new(2028, 2, 1), new(2028, 2, 29), new(2027, 9, 1), SummaryUnit.Month),
            SummaryRange.ForMonth(new DateOnly(2028, 2, 29)));

    [Fact]
    public void Year_CoversItsDaysAndTheEvolutionOfFiveYears() =>
        Assert.Equal(
            new SummaryRange(new(2026, 1, 1), new(2026, 12, 31), new(2022, 1, 1), SummaryUnit.Year),
            SummaryRange.ForYear(new DateOnly(2026, 12, 29)));

    [Theory]
    [InlineData("2026-12-29", "2026-12-29", SummaryUnit.Day)]
    [InlineData("2026-12-01", "2026-12-31", SummaryUnit.Day)]
    [InlineData("2026-12-01", "2027-01-01", SummaryUnit.Month)]
    [InlineData("2025-01-31", "2026-12-01", SummaryUnit.Month)]
    [InlineData("2024-12-31", "2026-12-01", SummaryUnit.Year)]
    public void Dates_AreGroupedAccordingToTheirLength(string from, string to, SummaryUnit unit)
    {
        var (first, last) = (DateOnly.Parse(from), DateOnly.Parse(to));

        Assert.Equal(new SummaryRange(first, last, first, unit), SummaryRange.ForDates(first, last));
    }
}
