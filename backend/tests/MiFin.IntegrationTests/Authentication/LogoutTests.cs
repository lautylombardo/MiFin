using System.Net;
using System.Net.Http.Json;
using MiFin.Application.Authentication;

namespace MiFin.IntegrationTests.Authentication;

public class LogoutTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string LogoutUrl = "/api/auth/logout";
    private const string MeUrl = "/api/auth/me";
    private const string ValidPassword = "Example-Passw0rd";

    [Fact]
    public async Task Logout_WithSession_DeletesSessionCookie()
    {
        var client = factory.CreateHttpsClient();
        await RegisterAsync(client, "logout@example.com");

        var response = await client.PostAsync(LogoutUrl, null);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        var cookie = Assert.Single(
            response.Headers.GetValues("Set-Cookie"),
            cookie => cookie.StartsWith(".AspNetCore.Identity.Application=", StringComparison.Ordinal));
        // Browsers delete a cookie when it arrives empty and already expired.
        Assert.StartsWith(".AspNetCore.Identity.Application=;", cookie);
        Assert.Contains("expires=Thu, 01 Jan 1970", cookie, StringComparison.OrdinalIgnoreCase);
        await AssertNoSessionAsync(client);
    }

    [Fact]
    public async Task Logout_WithoutSession_ReturnsNoContent()
    {
        var response = await factory.CreateHttpsClient().PostAsync(LogoutUrl, null);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task Logout_DoesNotAffectOtherUsers()
    {
        var firstClient = factory.CreateHttpsClient();
        var secondClient = factory.CreateHttpsClient();
        await RegisterAsync(firstClient, "first@example.com");
        var secondUser = await RegisterAsync(secondClient, "second@example.com");

        await firstClient.PostAsync(LogoutUrl, null);

        await AssertNoSessionAsync(firstClient);
        Assert.Equal(secondUser, await secondClient.GetFromJsonAsync<UserResponse>(MeUrl));
    }

    [Fact]
    public async Task FullSessionFlow_WorksFromRegisterToSecondLogin()
    {
        const string email = "flow@example.com";
        var client = factory.CreateHttpsClient();

        var user = await RegisterAsync(client, email);
        Assert.Equal(user, await client.GetFromJsonAsync<UserResponse>(MeUrl));

        var logout = await client.PostAsync(LogoutUrl, null);
        Assert.Equal(HttpStatusCode.NoContent, logout.StatusCode);
        await AssertNoSessionAsync(client);

        var login = await client.PostAsJsonAsync("/api/auth/login", new { email, password = ValidPassword });
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
        Assert.Equal(user, await client.GetFromJsonAsync<UserResponse>(MeUrl));
    }

    private static async Task AssertNoSessionAsync(HttpClient client)
    {
        var response = await client.GetAsync(MeUrl);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    private static async Task<UserResponse> RegisterAsync(HttpClient client, string email)
    {
        var response = await client.PostAsJsonAsync("/api/auth/register", new { email, password = ValidPassword });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<UserResponse>())!;
    }
}
