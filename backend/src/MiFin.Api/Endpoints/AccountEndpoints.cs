using System.Security.Claims;
using Microsoft.AspNetCore.Http.HttpResults;
using MiFin.Api.Security;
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
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapPut("/initial-balance", UpdateInitialBalanceAsync)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static async Task<Ok<AccountResponse>> GetAsync(
        ClaimsPrincipal user,
        IAccountService accountService,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await accountService.GetAsync(user.GetUserId(), cancellationToken));

    private static async Task<Ok<AccountResponse>> UpdateInitialBalanceAsync(
        UpdateInitialBalanceRequest request,
        ClaimsPrincipal user,
        IAccountService accountService,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await accountService.UpdateInitialBalanceAsync(
            user.GetUserId(),
            request.InitialBalance!.Value,
            cancellationToken));
}
