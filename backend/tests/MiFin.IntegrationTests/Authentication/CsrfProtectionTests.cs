using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests.Authentication;

public class CsrfProtectionTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string TokenUrl = "/api/auth/csrf-token";
    private const string RegisterUrl = "/api/auth/register";
    private const string LogoutUrl = "/api/auth/logout";
    private const string MeUrl = "/api/auth/me";

    private readonly HttpClient _client = factory.CreateHttpsClientWithoutCsrfToken();

    [Fact]
    public async Task CsrfToken_IsReturnedWithProtectedCookieAndIsNotCached()
    {
        var response = await _client.GetAsync(TokenUrl);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.False(string.IsNullOrEmpty(body.GetProperty("token").GetString()));
        Assert.True(response.Headers.CacheControl?.NoStore);
        var cookie = Assert.Single(response.Headers.GetValues("Set-Cookie"));
        Assert.Contains("; secure", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("; httponly", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("; samesite=strict", cookie, StringComparison.OrdinalIgnoreCase);
    }

    [Theory]
    [InlineData(RegisterUrl)]
    [InlineData("/api/auth/login")]
    [InlineData(LogoutUrl)]
    public async Task Post_WithoutToken_IsRejected(string url)
    {
        // The antiforgery cookie alone is not enough: browsers send it automatically.
        await GetTokenAsync(_client);

        await AssertRejectedAsync(await PostAsync(_client, url, "no-token@example.com", token: null));

        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        Assert.False(await dbContext.Users.AnyAsync(user => user.Email == "no-token@example.com"));
    }

    [Fact]
    public async Task Post_WithTokenFromAnotherBrowser_IsRejected()
    {
        var otherToken = await GetTokenAsync(factory.CreateHttpsClientWithoutCsrfToken());
        await GetTokenAsync(_client);

        await AssertRejectedAsync(await PostAsync(_client, RegisterUrl, "other@example.com", otherToken));
    }

    [Fact]
    public async Task Post_WithoutTokenDuringSession_DoesNotCloseSession()
    {
        await RegisterAsync("session@example.com");

        await AssertRejectedAsync(await PostAsync(_client, LogoutUrl, null, token: null));

        Assert.Equal(HttpStatusCode.OK, (await _client.GetAsync(MeUrl)).StatusCode);
    }

    [Fact]
    public async Task Token_IsBoundToUserAndMustBeRenewedAfterLogin()
    {
        var anonymousToken = await RegisterAsync("renewed@example.com");

        await AssertRejectedAsync(await PostAsync(_client, LogoutUrl, null, anonymousToken));

        var response = await PostAsync(_client, LogoutUrl, null, await GetTokenAsync(_client));
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    /// <returns>The token used to register, which was issued without a session.</returns>
    private async Task<string> RegisterAsync(string email)
    {
        var token = await GetTokenAsync(_client);
        var response = await PostAsync(_client, RegisterUrl, email, token);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return token;
    }

    private static async Task<string> GetTokenAsync(HttpClient client)
    {
        var body = await client.GetFromJsonAsync<JsonElement>(TokenUrl);
        return body.GetProperty("token").GetString()!;
    }

    private static Task<HttpResponseMessage> PostAsync(HttpClient client, string url, string? email, string? token)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, url);

        if (email is not null)
        {
            request.Content = JsonContent.Create(new { email, password = "Example-Passw0rd" });
        }

        if (token is not null)
        {
            request.Headers.Add("X-CSRF-TOKEN", token);
        }

        return client.SendAsync(request);
    }

    private static async Task AssertRejectedAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(response.Headers.Contains("Set-Cookie"));
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("The CSRF token is missing or invalid.", body.GetProperty("title").GetString());
    }
}
