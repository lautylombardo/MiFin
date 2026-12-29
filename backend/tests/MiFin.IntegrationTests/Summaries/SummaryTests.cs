using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using MiFin.Application.Summaries;

namespace MiFin.IntegrationTests.Summaries;

public class SummaryTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string Url = "/api/summary";

    [Fact]
    public async Task Summary_WithoutTransactions_ReturnsZeros()
    {
        var client = await RegisterAsync();

        var body = await client.GetFromJsonAsync<JsonElement>($"{Url}?month=2026-12");

        Assert.Equal(
            ["month", "income", "expenses", "balance", "expensesByCategory", "evolution"],
            body.EnumerateObject().Select(property => property.Name));
        var summary = await GetAsync(client, "2026-12");
        Assert.Equal("2026-12", summary.Month);
        Assert.Equal((0m, 0m, 0m), (summary.Income, summary.Expenses, summary.Balance));
        Assert.Empty(summary.ExpensesByCategory);
        Assert.All(summary.Evolution, total => Assert.Equal((0m, 0m), (total.Income, total.Expenses)));
    }

    [Fact]
    public async Task Totals_IncludeTheWholeMonthAndNothingElse()
    {
        var client = await RegisterAsync();
        await CreateAsync(client, "Income", 1000.10m, "2028-02-01");
        await CreateAsync(client, "Income", 0.05m, "2028-02-29");
        await CreateAsync(client, "Expense", 1500.20m, "2028-02-29");
        await CreateAsync(client, "Income", 7m, "2028-01-31");
        await CreateAsync(client, "Expense", 7m, "2028-03-01");

        var summary = await GetAsync(client, "2028-02");

        Assert.Equal(1000.15m, summary.Income);
        Assert.Equal(1500.20m, summary.Expenses);
        Assert.Equal(-500.05m, summary.Balance);
        Assert.Equal(1500.20m, Assert.Single(summary.ExpensesByCategory).Amount);
    }

    [Fact]
    public async Task Balance_DoesNotIncludeTheInitialBalance()
    {
        var client = await RegisterAsync();
        await client.PutAsJsonAsync("/api/account/initial-balance", new { initialBalance = 5000m });
        await CreateAsync(client, "Income", 100m, "2026-12-10");

        Assert.Equal(100m, (await GetAsync(client, "2026-12")).Balance);
    }

    [Fact]
    public async Task ExpensesByCategory_AreAddedAndSortedFromTheHighest()
    {
        var client = await RegisterAsync();
        var food = await CreateCategoryAsync(client, "Comida", "Expense");
        var rent = await CreateCategoryAsync(client, "Alquiler", "Expense");
        var salary = await CreateCategoryAsync(client, "Sueldo", "Income");
        await CreateAsync(client, "Expense", 10.50m, "2026-12-01", food);
        await CreateAsync(client, "Expense", 20m, "2026-12-15", food);
        await CreateAsync(client, "Expense", 100m, "2026-12-05", rent);
        await CreateAsync(client, "Expense", 40m, "2026-12-06");
        await CreateAsync(client, "Expense", 5m, "2026-12-07");
        await CreateAsync(client, "Income", 900m, "2026-12-01", salary);
        await CreateAsync(client, "Expense", 999m, "2026-11-30", food);
        var deactivated = await client.PostAsync($"/api/categories/{rent}/deactivate", null);
        Assert.True(deactivated.IsSuccessStatusCode);

        var summary = await GetAsync(client, "2026-12");

        Assert.Equal(
            [(rent, "Alquiler", 100m), (null, null, 45m), (food, "Comida", 30.50m)],
            summary.ExpensesByCategory.Select(expenses =>
                (expenses.Category?.Id, expenses.Category?.Name, expenses.Amount)));
        Assert.Equal(summary.Expenses, summary.ExpensesByCategory.Sum(expenses => expenses.Amount));
    }

    [Fact]
    public async Task Evolution_HasTheLastSixMonthsAcrossTheYearIncludingTheEmptyOnes()
    {
        var client = await RegisterAsync();
        await CreateAsync(client, "Income", 999m, "2026-08-31");
        await CreateAsync(client, "Income", 10m, "2026-09-01");
        await CreateAsync(client, "Expense", 20m, "2026-12-31");
        await CreateAsync(client, "Income", 30m, "2027-02-28");
        await CreateAsync(client, "Expense", 40m, "2027-02-28");
        await CreateAsync(client, "Income", 999m, "2027-03-01");

        var summary = await GetAsync(client, "2027-02");

        Assert.Equal(
            [
                new MonthTotalsResponse("2026-09", 10m, 0m),
                new MonthTotalsResponse("2026-10", 0m, 0m),
                new MonthTotalsResponse("2026-11", 0m, 0m),
                new MonthTotalsResponse("2026-12", 0m, 20m),
                new MonthTotalsResponse("2027-01", 0m, 0m),
                new MonthTotalsResponse("2027-02", 30m, 40m)
            ],
            summary.Evolution);
    }

    [Fact]
    public async Task Summary_IgnoresTheTransactionsOfOtherUsers()
    {
        var client = await RegisterAsync();
        var otherClient = await RegisterAsync();
        await CreateAsync(otherClient, "Expense", 999m, "2026-12-10");
        await CreateAsync(client, "Expense", 10m, "2026-12-10");

        var summary = await GetAsync(client, "2026-12");

        Assert.Equal(10m, summary.Expenses);
        Assert.Equal(10m, Assert.Single(summary.ExpensesByCategory).Amount);
        Assert.Equal(10m, summary.Evolution[^1].Expenses);
    }

    [Theory]
    [InlineData("")]
    [InlineData("?month=")]
    [InlineData("?month=2026-13")]
    [InlineData("?month=2026-1")]
    [InlineData("?month=2026-12-01")]
    [InlineData("?month=diciembre")]
    [InlineData("?month=0001-05")]
    public async Task InvalidMonth_ReturnsValidationError(string query)
    {
        var client = await RegisterAsync();

        var response = await client.GetAsync(Url + query);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var errors = (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errors");
        Assert.Equal("Month", Assert.Single(errors.EnumerateObject()).Name);
    }

    [Theory]
    [InlineData("0001-06")]
    [InlineData("9999-12")]
    public async Task FirstAndLastPossibleMonths_AreAccepted(string month)
    {
        var client = await RegisterAsync();

        Assert.Equal(month, (await GetAsync(client, month)).Month);
    }

    [Fact]
    public async Task Summary_WithoutSession_ReturnsUnauthorized()
    {
        var response = await factory.CreateHttpsClient().GetAsync($"{Url}?month=2026-12");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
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

    private static async Task<SummaryResponse> GetAsync(HttpClient client, string month) =>
        (await client.GetFromJsonAsync<SummaryResponse>($"{Url}?month={month}"))!;

    private static async Task<Guid?> CreateCategoryAsync(HttpClient client, string name, string type)
    {
        var response = await client.PostAsJsonAsync("/api/categories", new { name, type });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
    }

    private static async Task CreateAsync(
        HttpClient client, string type, decimal amount, string transactionDate, Guid? categoryId = null)
    {
        var response = await client.PostAsJsonAsync(
            "/api/transactions", new { type, amount, transactionDate, categoryId });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }
}
