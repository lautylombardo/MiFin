using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Http.HttpResults;
using MiFin.Application.Authentication;

namespace MiFin.Api.Endpoints;

public static class AuthEndpoints
{
    public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth").WithTags("Auth");

        group.MapGet("/csrf-token", GetCsrfToken);

        group.MapPost("/register", RegisterAsync)
            .ProducesProblem(StatusCodes.Status409Conflict);

        group.MapPost("/login", LoginAsync)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapGet("/me", GetCurrentUser)
            .RequireAuthorization()
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        // No authorization: logging out without a session also succeeds.
        group.MapPost("/logout", LogoutAsync);

        return app;
    }

    // Also stores the matching antiforgery cookie in the response.
    private static Ok<CsrfTokenResponse> GetCsrfToken(HttpContext context, IAntiforgery antiforgery) =>
        TypedResults.Ok(new CsrfTokenResponse(antiforgery.GetAndStoreTokens(context).RequestToken!));

    private static async Task<Results<Created<UserResponse>, ValidationProblem, ProblemHttpResult>> RegisterAsync(
        RegisterRequest request,
        IAuthService authService)
    {
        var result = await authService.RegisterAsync(request);

        return result.Status switch
        {
            RegisterStatus.Succeeded => TypedResults.Created((string?)null, result.User),
            RegisterStatus.EmailAlreadyRegistered => TypedResults.Problem(
                title: "The email is already registered.",
                statusCode: StatusCodes.Status409Conflict),
            _ => TypedResults.ValidationProblem(result.Errors!)
        };
    }

    private static async Task<Results<Ok<UserResponse>, ProblemHttpResult>> LoginAsync(
        LoginRequest request,
        IAuthService authService)
    {
        var user = await authService.LoginAsync(request);

        // Same response for unknown emails, wrong passwords and locked out users,
        // so it does not reveal which emails are registered.
        return user is null
            ? TypedResults.Problem(
                title: "The email or password is incorrect.",
                statusCode: StatusCodes.Status401Unauthorized)
            : TypedResults.Ok(user);
    }

    // Identity stores both claims in the session cookie when the user logs in.
    private static Ok<UserResponse> GetCurrentUser(ClaimsPrincipal user) =>
        TypedResults.Ok(new UserResponse(
            user.FindFirstValue(ClaimTypes.NameIdentifier)!,
            user.FindFirstValue(ClaimTypes.Email)!));

    private static async Task<NoContent> LogoutAsync(IAuthService authService)
    {
        await authService.LogoutAsync();

        return TypedResults.NoContent();
    }
}
