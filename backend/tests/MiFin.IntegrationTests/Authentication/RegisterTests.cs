using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Application.Authentication;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests.Authentication;

public class RegisterTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string Url = "/api/auth/register";
    private const string ValidPassword = "Example-Passw0rd";

    private readonly HttpClient _client = factory.CreateHttpsClient();

    [Fact]
    public async Task Register_WithValidData_CreatesUserWithHashedPassword()
    {
        var response = await _client.PostAsJsonAsync(Url, new { email = "new@example.com", password = ValidPassword });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(["id", "email"], body.EnumerateObject().Select(property => property.Name));

        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        var user = await dbContext.Users.SingleAsync(user => user.Email == "new@example.com");
        Assert.Equal(body.GetProperty("id").GetString(), user.Id);
        Assert.NotNull(user.PasswordHash);
        Assert.DoesNotContain(ValidPassword, user.PasswordHash);
    }

    [Fact]
    public async Task Register_WithValidData_StartsSessionWithSecureCookie()
    {
        var response = await _client.PostAsJsonAsync(Url, new { email = "session@example.com", password = ValidPassword });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var cookie = Assert.Single(response.Headers.GetValues("Set-Cookie"));
        Assert.StartsWith(".AspNetCore.Identity.Application=", cookie);
        Assert.Contains("; secure", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("; httponly", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("; samesite=lax", cookie, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("expires=", cookie, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Register_WithValidData_CreatesPersonalAccount()
    {
        var response = await _client.PostAsJsonAsync(Url, new { email = "account@example.com", password = ValidPassword });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        var userId = body.GetProperty("id").GetString();

        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        var account = Assert.Single(await dbContext.Accounts.Where(account => account.UserId == userId).ToListAsync());
        Assert.Equal("Cuenta personal", account.Name);
        Assert.Equal(0m, account.InitialBalance);
    }

    [Fact]
    public async Task Register_WhenAccountCreationFails_RollsBackUserAndAllowsRetry()
    {
        const string email = "rollback@example.com";
        var request = new { email, password = ValidPassword };

        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();

        // Makes the database reject every new account. NOCHECK ignores the existing ones.
        await dbContext.Database.ExecuteSqlRawAsync(
            "ALTER TABLE [Accounts] WITH NOCHECK ADD CONSTRAINT [CK_Test_RejectAccounts] CHECK (1 = 0)");

        try
        {
            var failedResponse = await _client.PostAsJsonAsync(Url, request);

            Assert.Equal(HttpStatusCode.InternalServerError, failedResponse.StatusCode);
            Assert.False(failedResponse.Headers.Contains("Set-Cookie"));
            Assert.False(await dbContext.Users.AnyAsync(user => user.Email == email));
        }
        finally
        {
            await dbContext.Database.ExecuteSqlRawAsync(
                "ALTER TABLE [Accounts] DROP CONSTRAINT [CK_Test_RejectAccounts]");
        }

        var retryResponse = await _client.PostAsJsonAsync(Url, request);

        Assert.Equal(HttpStatusCode.Created, retryResponse.StatusCode);
        var cookie = Assert.Single(retryResponse.Headers.GetValues("Set-Cookie"));
        Assert.StartsWith(".AspNetCore.Identity.Application=", cookie);
        var user = await dbContext.Users.SingleAsync(user => user.Email == email);
        Assert.Equal(1, await dbContext.Accounts.CountAsync(account => account.UserId == user.Id));
    }

    // The frontend shows these same requirements. Each password breaks only one.
    [Theory]
    [InlineData("Abcde1!", "8 characters")]
    [InlineData("abcdef1!", "uppercase")]
    [InlineData("ABCDEF1!", "lowercase")]
    [InlineData("Abcdefg!", "digit")]
    [InlineData("Abcdefg1", "alphanumeric")]
    public async Task Register_WithPasswordMissingOneRequirement_IsRejected(string password, string requirement)
    {
        var response = await _client.PostAsJsonAsync(Url, new { email = "requirement@example.com", password });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        var error = Assert.Single(body.GetProperty("errors").EnumerateObject());
        var message = Assert.Single(error.Value.EnumerateArray()).GetString();
        Assert.Contains(requirement, message);
    }

    [Fact]
    public async Task Register_WithExistingEmail_ReturnsConflict()
    {
        await _client.PostAsJsonAsync(Url, new { email = "taken@example.com", password = ValidPassword });

        var response = await _client.PostAsJsonAsync(Url, new { email = "TAKEN@example.com", password = ValidPassword });

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.False(response.Headers.Contains("Set-Cookie"));
    }

    [Fact]
    public async Task Register_WithTheSameEmailAtTheSameTime_CreatesOneUserAndReturnsConflict()
    {
        const string email = "simultaneous@example.com";
        var arrivals = 0;
        var bothArrived = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var interceptor = new BeforeSaveInterceptor(() =>
        {
            if (Interlocked.Increment(ref arrivals) == 2)
            {
                bothArrived.SetResult();
            }

            return bothArrived.Task.WaitAsync(TimeSpan.FromSeconds(30));
        });

        // Each request needs its own client: with the same cookies, one would replace the CSRF token of the other.
        HttpClient CreateClient() => factory.CreateHttpsClient("Development", services =>
            services.ConfigureDbContext<MiFinDbContext>(options => options.AddInterceptors(interceptor)));

        var responses = await Task.WhenAll(
            CreateClient().PostAsJsonAsync(Url, new { email, password = ValidPassword }),
            CreateClient().PostAsJsonAsync(Url, new { email = email.ToUpperInvariant(), password = ValidPassword }));

        Assert.Equal(
            [HttpStatusCode.Created, HttpStatusCode.Conflict],
            responses.Select(response => response.StatusCode).Order());
        var conflict = responses.Single(response => response.StatusCode == HttpStatusCode.Conflict);
        Assert.False(conflict.Headers.Contains("Set-Cookie"));
        var body = await conflict.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("The email is already registered.", body.GetProperty("title").GetString());

        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        var user = await dbContext.Users.SingleAsync(user => user.NormalizedEmail == email.ToUpper());
        Assert.Equal(1, await dbContext.Accounts.CountAsync(account => account.UserId == user.Id));
    }

    [Theory]
    [InlineData("not-an-email", ValidPassword, nameof(RegisterRequest.Email))]
    [InlineData("", ValidPassword, nameof(RegisterRequest.Email))]
    [InlineData(null, ValidPassword, nameof(RegisterRequest.Email))]
    [InlineData("invalid char@example.com", ValidPassword, nameof(RegisterRequest.Email))]
    [InlineData("weak@example.com", "short", nameof(RegisterRequest.Password))]
    [InlineData("weak@example.com", null, nameof(RegisterRequest.Password))]
    public async Task Register_WithInvalidData_ReturnsErrorForField(string? email, string? password, string field)
    {
        var response = await _client.PostAsJsonAsync(Url, new { email, password });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.False(response.Headers.Contains("Set-Cookie"));
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        var error = Assert.Single(body.GetProperty("errors").EnumerateObject());
        Assert.Equal(field, error.Name, ignoreCase: true);
    }
}
