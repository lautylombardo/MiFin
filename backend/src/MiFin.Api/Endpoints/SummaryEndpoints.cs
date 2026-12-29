using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Http.HttpResults;
using MiFin.Api.Security;
using MiFin.Application.Summaries;

namespace MiFin.Api.Endpoints;

public static class SummaryEndpoints
{
    // Limits how many years a range can have in the chart.
    private const int MinYear = 1900;
    private const int MaxYear = 2100;

    public static IEndpointRouteBuilder MapSummaryEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/summary", GetAsync)
            .WithTags("Summary")
            .RequireAuthorization()
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        return app;
    }

    /// <param name="period">Month, Year, or Range.</param>
    /// <param name="date">Any day of the month or year, as yyyy-MM-dd.</param>
    /// <param name="from">First day of the range, as yyyy-MM-dd.</param>
    /// <param name="to">Last day of the range, included, as yyyy-MM-dd.</param>
    /// <param name="today">
    /// Current date of the user, as yyyy-MM-dd. The server can be in another time zone.
    /// </param>
    private static async Task<Results<Ok<SummaryResponse>, ValidationProblem>> GetAsync(
        string? period,
        string? date,
        string? from,
        string? to,
        string? today,
        ClaimsPrincipal user,
        ISummaryService summaryService,
        CancellationToken cancellationToken)
    {
        var errors = new Dictionary<string, string[]>();
        var currentDate = ReadDate("Today", today);
        SummaryRange? range = null;

        switch (period)
        {
            case "Month":
                range = SummaryRange.ForMonth(ReadDate("Date", date), currentDate);
                break;
            case "Year":
                range = SummaryRange.ForYear(ReadDate("Date", date), currentDate);
                break;
            case "Range":
                var (first, last) = (ReadDate("From", from), ReadDate("To", to));
                if (!errors.ContainsKey("From") && !errors.ContainsKey("To") && first > last)
                {
                    errors["To"] = ["The last date cannot be before the first one."];
                }

                range = SummaryRange.ForDates(first, last, currentDate);
                break;
            default:
                errors["Period"] = ["The period must be Month, Year, or Range."];
                break;
        }

        return errors.Count > 0
            ? TypedResults.ValidationProblem(errors)
            : TypedResults.Ok(await summaryService.GetAsync(user.GetUserId(), range!, cancellationToken));

        DateOnly ReadDate(string field, string? value)
        {
            if (DateOnly.TryParseExact(
                    value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var result)
                && result.Year is >= MinYear and <= MaxYear)
            {
                return result;
            }

            errors[field] =
                [$"The date must have the format yyyy-MM-dd and be between {MinYear} and {MaxYear}."];
            return new DateOnly(MinYear, 1, 1);
        }
    }
}
