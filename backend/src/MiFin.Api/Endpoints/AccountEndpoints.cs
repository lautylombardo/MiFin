using System.Security.Claims;
using Microsoft.AspNetCore.Http.HttpResults;
using MiFin.Application.Accounts;

namespace MiFin.Api.Endpoints;

public static class AccountEndpoints
{
    public static IEndpointRouteBuilder MapAccountEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/account")
            .WithTags("Account")
            .RequireAuthorization();

        group.MapGet("/", GetAsync)
            .Produces(StatusCodes.Status401Unauthorized);

        group.MapPut("/initial-balance", UpdateInitialBalanceAsync)
            .ProducesValidationProblem()
            .Produces(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static async Task<Ok<AccountResponse>> GetAsync(
        ClaimsPrincipal user,
        IAccountService accountService,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await accountService.GetAsync(GetUserId(user), cancellationToken));

    private static async Task<Ok<AccountResponse>> UpdateInitialBalanceAsync(
        UpdateInitialBalanceRequest request,
        ClaimsPrincipal user,
        IAccountService accountService,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await accountService.UpdateInitialBalanceAsync(
            GetUserId(user),
            request.InitialBalance!.Value,
            cancellationToken));

    // The owner always comes from the session, never from the request.
    private static string GetUserId(ClaimsPrincipal user) =>
        user.FindFirstValue(ClaimTypes.NameIdentifier)!;
}
