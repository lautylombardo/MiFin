using Microsoft.AspNetCore.Http.HttpResults;
using MiFin.Application.Authentication;

namespace MiFin.Api.Endpoints;

public static class AuthEndpoints
{
    public static IEndpointRouteBuilder MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth").WithTags("Auth");

        group.MapPost("/register", RegisterAsync)
            .ProducesProblem(StatusCodes.Status409Conflict);

        return app;
    }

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
}
