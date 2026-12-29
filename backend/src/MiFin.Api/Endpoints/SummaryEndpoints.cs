using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Http.HttpResults;
using MiFin.Api.Security;
using MiFin.Application.Summaries;

namespace MiFin.Api.Endpoints;

public static class SummaryEndpoints
{
    public static IEndpointRouteBuilder MapSummaryEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/summary", GetAsync)
            .WithTags("Summary")
            .RequireAuthorization()
            .Produces(StatusCodes.Status401Unauthorized);

        return app;
    }

    /// <param name="month">As yyyy-MM. The client sends it because the server can be in another time zone.</param>
    private static async Task<Results<Ok<SummaryResponse>, ValidationProblem>> GetAsync(
        string? month,
        ClaimsPrincipal user,
        ISummaryService summaryService,
        CancellationToken cancellationToken) =>
        TryParseMonth(month, out var firstDay)
            ? TypedResults.Ok(await summaryService.GetAsync(user.GetUserId(), firstDay, cancellationToken))
            : TypedResults.ValidationProblem(new Dictionary<string, string[]>
            {
                ["Month"] = ["The month must have the format yyyy-MM."]
            });

    private static bool TryParseMonth(string? month, out DateOnly firstDay) =>
        DateOnly.TryParseExact(
            month, "yyyy-MM", CultureInfo.InvariantCulture, DateTimeStyles.None, out firstDay)
        // The evolution also needs the previous months, which must exist in the calendar.
        && firstDay >= DateOnly.MinValue.AddMonths(ISummaryService.EvolutionMonths - 1);
}
