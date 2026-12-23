using Microsoft.AspNetCore.Antiforgery;

namespace MiFin.Api.Security;

/// <summary>Requires an antiforgery token in every request that is not read-only (DEC-040).</summary>
public static class CsrfProtection
{
    public const string HeaderName = "X-CSRF-TOKEN";

    /// <summary>Lets the frontend tell this error apart from invalid data and renew the token.</summary>
    public const string ErrorCode = "invalid_csrf_token";

    /// <summary>
    /// JavaScript that makes Swagger UI send the token, as the frontend does.
    /// It returns a promise because Swashbuckle does not support async functions here.
    /// </summary>
    public const string SwaggerRequestInterceptor =
        "(request) => { "
        + "if (!request.method || request.method.toUpperCase() === `GET`) { return request; } "
        + "return fetch(`/api/auth/csrf-token`)"
        + ".then(response => response.json())"
        + ".then(body => { request.headers[`" + HeaderName + "`] = body.token; return request; }); }";

    public static IServiceCollection AddCsrfProtection(this IServiceCollection services) =>
        services.AddAntiforgery(options =>
        {
            options.HeaderName = HeaderName;
            options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        });

    // A middleware is needed because UseAntiforgery only rejects form requests, not JSON.
    // It must run after authentication: the token is bound to the user.
    public static IApplicationBuilder UseCsrfProtection(this IApplicationBuilder app) =>
        app.Use(async (context, next) =>
        {
            var antiforgery = context.RequestServices.GetRequiredService<IAntiforgery>();

            // Always valid for GET, HEAD, OPTIONS and TRACE.
            if (await antiforgery.IsRequestValidAsync(context))
            {
                await next(context);
                return;
            }

            await TypedResults.Problem(
                title: "The CSRF token is missing or invalid.",
                statusCode: StatusCodes.Status400BadRequest,
                extensions: new Dictionary<string, object?> { ["code"] = ErrorCode }).ExecuteAsync(context);
        });
}
