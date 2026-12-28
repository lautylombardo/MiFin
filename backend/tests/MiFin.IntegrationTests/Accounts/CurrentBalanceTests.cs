using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using MiFin.Application.Accounts;

namespace MiFin.IntegrationTests.Accounts;

public class CurrentBalanceTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string AccountUrl = "/api/account";
    private const string TransactionsUrl = "/api/transactions";

    [Fact]
    public async Task CurrentBalance_IsTheInitialBalancePlusIncomeMinusExpenses()
    {
        var client = await RegisterAsync();
        await SetInitialBalanceAsync(client, 1000.10m);
        await CreateAsync(client, "Income", 500.25m);
        await CreateAsync(client, "Income", 0.01m);
        await CreateAsync(client, "Expense", 200.30m);
        await CreateAsync(client, "Expense", 0.05m);

        // 1000.10 + 500.25 + 0.01 - 200.30 - 0.05
        Assert.Equal(1300.01m, await GetCurrentBalanceAsync(client));
    }

    [Fact]
    public async Task CurrentBalance_CanBeNegative()
    {
        var client = await RegisterAsync();

        await CreateAsync(client, "Expense", 75.50m);

        Assert.Equal(-75.50m, await GetCurrentBalanceAsync(client));
    }

    [Fact]
    public async Task CurrentBalance_IncludesTransactionsOfAnyDate()
    {
        var client = await RegisterAsync();

        await CreateAsync(client, "Income", 100m, "2000-01-01");
        await CreateAsync(client, "Expense", 30m, "2100-01-01");

        Assert.Equal(70m, await GetCurrentBalanceAsync(client));
    }

    [Fact]
    public async Task CurrentBalance_FollowsEveryChangeOfTheTransactions()
    {
        var client = await RegisterAsync();
        await SetInitialBalanceAsync(client, 100m);

        var id = await CreateAsync(client, "Expense", 40m);
        Assert.Equal(60m, await GetCurrentBalanceAsync(client));

        await UpdateAsync(client, id, "Expense", 50m);
        Assert.Equal(50m, await GetCurrentBalanceAsync(client));

        await UpdateAsync(client, id, "Income", 50m);
        Assert.Equal(150m, await GetCurrentBalanceAsync(client));

        var response = await client.DeleteAsync($"{TransactionsUrl}/{id}");
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(100m, await GetCurrentBalanceAsync(client));
    }

    [Fact]
    public async Task ChangingTheInitialBalance_ReturnsTheNewCurrentBalanceAndKeepsTheTransactions()
    {
        var client = await RegisterAsync();
        await CreateAsync(client, "Expense", 30m);
        var before = await client.GetStringAsync(TransactionsUrl);

        var account = await SetInitialBalanceAsync(client, 200m);

        Assert.Equal(new AccountResponse("Cuenta personal", 200m, 170m), account);
        Assert.Equal(before, await client.GetStringAsync(TransactionsUrl));
    }

    [Fact]
    public async Task CurrentBalance_IgnoresTheTransactionsOfOtherUsers()
    {
        var client = await RegisterAsync();
        var otherClient = await RegisterAsync();
        await CreateAsync(client, "Income", 10m);

        await CreateAsync(otherClient, "Income", 999m);

        Assert.Equal(10m, await GetCurrentBalanceAsync(client));
        Assert.Equal(999m, await GetCurrentBalanceAsync(otherClient));
    }

    [Fact]
    public async Task CurrentBalance_CanExceedTheLimitOfASingleAmount()
    {
        var client = await RegisterAsync();
        await SetInitialBalanceAsync(client, 999_999_999_999.99m);

        await CreateAsync(client, "Income", 999_999_999_999.99m);

        Assert.Equal(1_999_999_999_999.98m, await GetCurrentBalanceAsync(client));
    }

    private async Task<HttpClient> RegisterAsync()
    {
        var client = factory.CreateHttpsClient();
        var response = await client.PostAsJsonAsync(
            "/api/auth/register",
            new { email = $"{Guid.NewGuid():N}@example.com", password = "Example-Passw0rd" });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return client;
    }

    private static async Task<AccountResponse> SetInitialBalanceAsync(HttpClient client, decimal initialBalance)
    {
        var response = await client.PutAsJsonAsync($"{AccountUrl}/initial-balance", new { initialBalance });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<AccountResponse>())!;
    }

    private static async Task<Guid> CreateAsync(
        HttpClient client, string type, decimal amount, string transactionDate = "2026-12-28")
    {
        var response = await client.PostAsJsonAsync(TransactionsUrl, new { type, amount, transactionDate });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
    }

    private static async Task UpdateAsync(HttpClient client, Guid id, string type, decimal amount)
    {
        var response = await client.PutAsJsonAsync(
            $"{TransactionsUrl}/{id}", new { type, amount, transactionDate = "2026-12-28" });
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    private static async Task<decimal> GetCurrentBalanceAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<AccountResponse>(AccountUrl))!.CurrentBalance;
}
