using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Application.Accounts;
using MiFin.Application.Authentication;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests.Accounts;

public class AccountTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string Url = "/api/account";
    private const string InitialBalanceUrl = "/api/account/initial-balance";

    [Fact]
    public async Task Get_AfterRegistration_ReturnsDefaultAccount()
    {
        var (client, _) = await RegisterAsync();

        var body = await client.GetFromJsonAsync<JsonElement>(Url);

        Assert.Equal(
            ["name", "initialBalance", "currentBalance"],
            body.EnumerateObject().Select(property => property.Name));
        Assert.Equal("Cuenta personal", body.GetProperty("name").GetString());
        Assert.Equal(0m, body.GetProperty("initialBalance").GetDecimal());
        Assert.Equal(0m, body.GetProperty("currentBalance").GetDecimal());
    }

    [Fact]
    public async Task UpdateInitialBalance_ChangesOnlyTheOwnAccount()
    {
        var (client, userId) = await RegisterAsync();
        var (otherClient, _) = await RegisterAsync();

        var response = await client.PutAsJsonAsync(InitialBalanceUrl, new { initialBalance = -1234.56m });

        var expected = new AccountResponse("Cuenta personal", -1234.56m, -1234.56m);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(expected, await response.Content.ReadFromJsonAsync<AccountResponse>());
        Assert.Equal(expected, await client.GetFromJsonAsync<AccountResponse>(Url));
        Assert.Equal(0m, (await otherClient.GetFromJsonAsync<AccountResponse>(Url))!.InitialBalance);

        using var scope = factory.Services.CreateScope();
        var account = await scope.ServiceProvider.GetRequiredService<MiFinDbContext>()
            .Accounts.SingleAsync(account => account.UserId == userId);
        Assert.True(account.UpdatedAt > account.CreatedAt);
    }

    [Fact]
    public async Task UpdateInitialBalance_IgnoresOwnerAndNameInTheRequest()
    {
        var (client, _) = await RegisterAsync();
        var (otherClient, otherUserId) = await RegisterAsync();

        var response = await client.PutAsJsonAsync(
            InitialBalanceUrl,
            new { initialBalance = 10m, userId = otherUserId, name = "Otro nombre" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            new AccountResponse("Cuenta personal", 10m, 10m),
            await client.GetFromJsonAsync<AccountResponse>(Url));
        Assert.Equal(0m, (await otherClient.GetFromJsonAsync<AccountResponse>(Url))!.InitialBalance);
    }

    [Theory]
    [InlineData("{}")]
    [InlineData("""{"initialBalance":null}""")]
    [InlineData("""{"initialBalance":10.001}""")]
    [InlineData("""{"initialBalance":1000000000000}""")]
    [InlineData("""{"initialBalance":-1000000000000}""")]
    public async Task UpdateInitialBalance_WithInvalidValue_ReturnsValidationErrorAndKeepsIt(string json)
    {
        var (client, _) = await RegisterAsync();
        await client.PutAsJsonAsync(InitialBalanceUrl, new { initialBalance = 50m });

        var response = await client.PutAsync(
            InitialBalanceUrl,
            new StringContent(json, Encoding.UTF8, "application/json"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("InitialBalance", Assert.Single(body.GetProperty("errors").EnumerateObject()).Name);
        Assert.Equal(50m, (await client.GetFromJsonAsync<AccountResponse>(Url))!.InitialBalance);
    }

    [Fact]
    public async Task Endpoints_WithoutSession_ReturnUnauthorized()
    {
        var client = factory.CreateHttpsClient();

        var get = await client.GetAsync(Url);
        var put = await client.PutAsJsonAsync(InitialBalanceUrl, new { initialBalance = 10m });

        Assert.Equal(HttpStatusCode.Unauthorized, get.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, put.StatusCode);
    }

    private async Task<(HttpClient Client, string UserId)> RegisterAsync()
    {
        var client = factory.CreateHttpsClient();
        var response = await client.PostAsJsonAsync(
            "/api/auth/register",
            new { email = $"{Guid.NewGuid():N}@example.com", password = "Example-Passw0rd" });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var user = await response.Content.ReadFromJsonAsync<UserResponse>();
        return (client, user!.Id);
    }
}
