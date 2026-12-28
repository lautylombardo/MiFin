using System.Security.Claims;

namespace MiFin.Api.Security;

public static class ClaimsPrincipalExtensions
{
    // The owner always comes from the session, never from the request.
    public static string GetUserId(this ClaimsPrincipal user) =>
        user.FindFirstValue(ClaimTypes.NameIdentifier)!;
}
