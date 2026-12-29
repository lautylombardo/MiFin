namespace MiFin.Application.Summaries;

public interface ISummaryService
{
    Task<SummaryResponse> GetAsync(
        string userId,
        SummaryRange range,
        CancellationToken cancellationToken);
}
