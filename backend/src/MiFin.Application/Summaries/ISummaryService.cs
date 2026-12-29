namespace MiFin.Application.Summaries;

public interface ISummaryService
{
    /// <summary>Months of the evolution, counting the requested one.</summary>
    const int EvolutionMonths = 6;

    /// <param name="month">First day of the month.</param>
    Task<SummaryResponse> GetAsync(string userId, DateOnly month, CancellationToken cancellationToken);
}
