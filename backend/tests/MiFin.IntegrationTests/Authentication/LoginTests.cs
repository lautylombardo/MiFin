using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Application.Authentication;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests.Authentication;

public class LoginTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string Url = "/api/auth/login";
    private const string ValidPassword = "Example-Passw0rd";
    private const string WrongPassword = "Wrong-Passw0rd";
    private const int MaxFailedAttempts = 5;

    private readonly HttpClient _client = factory.CreateHttpsClient();

    [Fact]
    public async Task Login_WithValidCredentials_ReturnsUserAndStartsSession()
    {
        var registered = await RegisterAsync("valid@example.com");

        var response = await LoginAsync("valid@example.com", ValidPassword);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(registered, await response.Content.ReadFromJsonAsync<UserResponse>());
        var cookie = Assert.Single(response.Headers.GetValues("Set-Cookie"));
        Assert.StartsWith(".AspNetCore.Identity.Application=", cookie);
        Assert.Contains("; secure", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("; httponly", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("; samesite=lax", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("expires=", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("max-age=", cookie, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Login_WithUnknownEmailOrWrongPassword_ReturnsSameResponse()
    {
        await RegisterAsync("known@example.com");

        var wrongPassword = await LoginAsync("known@example.com", WrongPassword);
        var unknownEmail = await LoginAsync("unknown@example.com", WrongPassword);

        var expected = await ReadRejectedLoginAsync(wrongPassword);
        Assert.Equal(expected, await ReadRejectedLoginAsync(unknownEmail));
    }

    [Fact]
    public async Task Login_AfterMaxFailedAttempts_LocksUserForFiveMinutes()
    {
        const string email = "locked@example.com";
        await RegisterAsync(email);

        var expected = "";
        for (var attempt = 0; attempt < MaxFailedAttempts; attempt++)
        {
            expected = await ReadRejectedLoginAsync(await LoginAsync(email, WrongPassword));
        }

        // Even the right password is rejected, with the same response.
        Assert.Equal(expected, await ReadRejectedLoginAsync(await LoginAsync(email, ValidPassword)));

        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        var user = await dbContext.Users.SingleAsync(user => user.Email == email);
        Assert.NotNull(user.LockoutEnd);
        Assert.Equal(DateTimeOffset.UtcNow.AddMinutes(5), user.LockoutEnd.Value, TimeSpan.FromMinutes(1));

        // Simulates that the lockout time has passed.
        user.LockoutEnd = DateTimeOffset.UtcNow.AddSeconds(-1);
        await dbContext.SaveChangesAsync();

        var response = await LoginAsync(email, ValidPassword);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Login_BeforeMaxFailedAttempts_IsAllowedAndResetsCount()
    {
        const string email = "almost-locked@example.com";
        await RegisterAsync(email);

        // Without the reset, the second round would lock the user.
        for (var round = 0; round < 2; round++)
        {
            for (var attempt = 0; attempt < MaxFailedAttempts - 1; attempt++)
            {
                await ReadRejectedLoginAsync(await LoginAsync(email, WrongPassword));
            }

            var response = await LoginAsync(email, ValidPassword);
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        }
    }

    [Theory]
    [InlineData(null, ValidPassword, nameof(LoginRequest.Email))]
    [InlineData("", ValidPassword, nameof(LoginRequest.Email))]
    [InlineData("missing@example.com", null, nameof(LoginRequest.Password))]
    [InlineData("missing@example.com", "", nameof(LoginRequest.Password))]
    public async Task Login_WithMissingData_ReturnsErrorForField(string? email, string? password, string field)
    {
        var response = await LoginAsync(email, password);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(response.Headers.Contains("Set-Cookie"));
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        var error = Assert.Single(body.GetProperty("errors").EnumerateObject());
        Assert.Equal(field, error.Name, ignoreCase: true);
    }

    private Task<HttpResponseMessage> LoginAsync(string? email, string? password) =>
        _client.PostAsJsonAsync(Url, new { email, password });

    private async Task<UserResponse?> RegisterAsync(string email)
    {
        var response = await _client.PostAsJsonAsync("/api/auth/register", new { email, password = ValidPassword });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<UserResponse>();
    }

    private static async Task<string> ReadRejectedLoginAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Null(response.Headers.Location);
        Assert.False(response.Headers.Contains("Set-Cookie"));

        // The identifier of each request is always different.
        var body = (await response.Content.ReadFromJsonAsync<JsonObject>())!;
        Assert.True(body.Remove("traceId"));
        return body.ToJsonString();
    }
}
