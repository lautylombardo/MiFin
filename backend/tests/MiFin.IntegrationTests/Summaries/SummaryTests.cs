using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using MiFin.Application.Summaries;

namespace MiFin.IntegrationTests.Summaries;

public class SummaryTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string Url = "/api/summary";

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    [Fact]
    public async Task Summary_WithoutTransactions_ReturnsZeros()
    {
        var client = await RegisterAsync();

        var body = await client.GetFromJsonAsync<JsonElement>($"{Url}?period=Month&date=2026-12-15&today=2026-12-15");

        Assert.Equal(
            ["from", "to", "income", "expenses", "balance", "expensesByCategory", "largestExpenses", "comparison", "evolutionUnit", "evolution"],
            body.EnumerateObject().Select(property => property.Name));
        var summary = await GetAsync(client, "period=Month&date=2026-12-15");
        Assert.Equal((new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 31)), (summary.From, summary.To));
        Assert.Equal((0m, 0m, 0m), (summary.Income, summary.Expenses, summary.Balance));
        Assert.Empty(summary.ExpensesByCategory);
        Assert.Empty(summary.LargestExpenses);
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

        var summary = await GetAsync(client, "period=Month&date=2028-02-10");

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

        Assert.Equal(100m, (await GetAsync(client, "period=Month&date=2026-12-15")).Balance);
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

        var summary = await GetAsync(client, "period=Month&date=2026-12-15");

        Assert.Equal(
            [(rent, "Alquiler", 100m), (null, null, 45m), (food, "Comida", 30.50m)],
            summary.ExpensesByCategory.Select(expenses =>
                (expenses.Category?.Id, expenses.Category?.Name, expenses.Amount)));
        Assert.Equal(summary.Expenses, summary.ExpensesByCategory.Sum(expenses => expenses.Amount));
    }

    [Fact]
    public async Task LargestExpenses_AreTheFiveHighestOfThePeriod()
    {
        var client = await RegisterAsync();
        var otherClient = await RegisterAsync();
        var food = await CreateCategoryAsync(client, "Comida", "Expense");
        await CreateAsync(client, "Expense", 30m, "2026-12-31");
        await CreateAsync(client, "Expense", 10m, "2026-12-20");
        await CreateAsync(client, "Expense", 50.25m, "2026-12-01", food, "Supermercado");
        await CreateAsync(client, "Expense", 20m, "2026-12-10");
        await CreateAsync(client, "Expense", 40m, "2026-12-05");
        await CreateAsync(client, "Expense", 40m, "2026-12-06");
        await CreateAsync(client, "Expense", 999m, "2026-11-30");
        await CreateAsync(client, "Expense", 999m, "2027-01-01");
        await CreateAsync(client, "Income", 999m, "2026-12-10");
        await CreateAsync(otherClient, "Expense", 999m, "2026-12-10");

        var expenses = (await GetAsync(client, "period=Month&date=2026-12-15")).LargestExpenses;

        Assert.Equal(
            [
                (50.25m, new DateOnly(2026, 12, 1)),
                (40m, new DateOnly(2026, 12, 6)),
                (40m, new DateOnly(2026, 12, 5)),
                (30m, new DateOnly(2026, 12, 31)),
                (20m, new DateOnly(2026, 12, 10))
            ],
            expenses.Select(expense => (expense.Amount, expense.TransactionDate)));
        Assert.Equal(("Supermercado", "Comida"), (expenses[0].Description, expenses[0].Category?.Name));
        Assert.Equal((null, null), (expenses[1].Description, expenses[1].Category?.Name));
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

        var summary = await GetAsync(client, "period=Month&date=2027-02-28");

        Assert.Equal(
            [
                new UnitTotalsResponse(new DateOnly(2026, 9, 1), 10m, 0m),
                new UnitTotalsResponse(new DateOnly(2026, 10, 1), 0m, 0m),
                new UnitTotalsResponse(new DateOnly(2026, 11, 1), 0m, 0m),
                new UnitTotalsResponse(new DateOnly(2026, 12, 1), 0m, 20m),
                new UnitTotalsResponse(new DateOnly(2027, 1, 1), 0m, 0m),
                new UnitTotalsResponse(new DateOnly(2027, 2, 1), 30m, 40m)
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

        var summary = await GetAsync(client, "period=Month&date=2026-12-15");

        Assert.Equal(10m, summary.Expenses);
        Assert.Equal(10m, Assert.Single(summary.ExpensesByCategory).Amount);
        Assert.Equal(10m, summary.Evolution[^1].Expenses);
    }

    [Fact]
    public async Task Year_AddsItsMonthsAndShowsTheLastFiveYears()
    {
        var client = await RegisterAsync();
        await CreateAsync(client, "Income", 100.10m, "2026-01-01");
        await CreateAsync(client, "Expense", 30.05m, "2026-12-31");
        await CreateAsync(client, "Expense", 1m, "2025-12-31");
        await CreateAsync(client, "Expense", 999m, "2027-01-01");
        await CreateAsync(client, "Income", 5m, "2022-01-01");
        await CreateAsync(client, "Income", 999m, "2021-12-31");

        var summary = await GetAsync(client, "period=Year&date=2026-12-30");

        Assert.Equal((new DateOnly(2026, 1, 1), new DateOnly(2026, 12, 31)), (summary.From, summary.To));
        Assert.Equal((100.10m, 30.05m, 70.05m), (summary.Income, summary.Expenses, summary.Balance));
        Assert.Equal(30.05m, Assert.Single(summary.ExpensesByCategory).Amount);
        Assert.Equal(SummaryUnit.Year, summary.EvolutionUnit);
        Assert.Equal(
            [
                new UnitTotalsResponse(new DateOnly(2022, 1, 1), 5m, 0m),
                new UnitTotalsResponse(new DateOnly(2023, 1, 1), 0m, 0m),
                new UnitTotalsResponse(new DateOnly(2024, 1, 1), 0m, 0m),
                new UnitTotalsResponse(new DateOnly(2025, 1, 1), 0m, 1m),
                new UnitTotalsResponse(new DateOnly(2026, 1, 1), 100.10m, 30.05m)
            ],
            summary.Evolution);
    }

    [Fact]
    public async Task Range_IncludesBothDatesAndShowsEachDay()
    {
        var client = await RegisterAsync();
        await CreateAsync(client, "Expense", 999m, "2026-12-30");
        await CreateAsync(client, "Income", 10m, "2026-12-31");
        await CreateAsync(client, "Expense", 4.50m, "2027-01-02");
        await CreateAsync(client, "Expense", 0.25m, "2027-01-02");
        await CreateAsync(client, "Expense", 999m, "2027-01-03");

        var summary = await GetAsync(client, "period=Range&from=2026-12-31&to=2027-01-02");

        Assert.Equal((10m, 4.75m, 5.25m), (summary.Income, summary.Expenses, summary.Balance));
        Assert.Equal(4.75m, Assert.Single(summary.ExpensesByCategory).Amount);
        Assert.Equal(SummaryUnit.Day, summary.EvolutionUnit);
        Assert.Equal(
            [
                new UnitTotalsResponse(new DateOnly(2026, 12, 31), 10m, 0m),
                new UnitTotalsResponse(new DateOnly(2027, 1, 1), 0m, 0m),
                new UnitTotalsResponse(new DateOnly(2027, 1, 2), 0m, 4.75m)
            ],
            summary.Evolution);
    }

    [Fact]
    public async Task LongRange_ShowsMonthsWithOnlyTheDaysOfTheRange()
    {
        var client = await RegisterAsync();
        await CreateAsync(client, "Expense", 999m, "2026-11-09");
        await CreateAsync(client, "Expense", 10m, "2026-11-10");
        await CreateAsync(client, "Expense", 20m, "2026-12-15");
        await CreateAsync(client, "Expense", 999m, "2026-12-16");

        var summary = await GetAsync(client, "period=Range&from=2026-11-10&to=2026-12-15");

        Assert.Equal(30m, summary.Expenses);
        Assert.Equal(SummaryUnit.Month, summary.EvolutionUnit);
        Assert.Equal(
            [
                new UnitTotalsResponse(new DateOnly(2026, 11, 1), 0m, 10m),
                new UnitTotalsResponse(new DateOnly(2026, 12, 1), 0m, 20m)
            ],
            summary.Evolution);
    }

    [Fact]
    public async Task Comparison_OfAMonthInProgress_UsesTheSameStretchOfThePreviousOne()
    {
        var client = await RegisterAsync();
        var food = await CreateCategoryAsync(client, "Comida", "Expense");
        var rent = await CreateCategoryAsync(client, "Alquiler", "Expense");
        var health = await CreateCategoryAsync(client, "Salud", "Expense");
        await CreateAsync(client, "Income", 500m, "2026-12-15");
        await CreateAsync(client, "Expense", 80.50m, "2026-12-01", food);
        await CreateAsync(client, "Expense", 100m, "2026-12-05", rent);
        await CreateAsync(client, "Expense", 7m, "2026-12-15");
        await CreateAsync(client, "Expense", 999m, "2026-12-16", food);
        await CreateAsync(client, "Income", 400m, "2026-11-01");
        await CreateAsync(client, "Expense", 50m, "2026-11-15", food);
        await CreateAsync(client, "Expense", 100m, "2026-11-05", rent);
        await CreateAsync(client, "Expense", 60m, "2026-11-10", health);
        await CreateAsync(client, "Expense", 999m, "2026-11-16", health);
        await CreateAsync(client, "Expense", 999m, "2026-10-31", health);

        var summary = await GetAsync(client, "period=Month&date=2026-12-01", today: "2026-12-15");

        var comparison = summary.Comparison!;
        Assert.Equal(1186.50m, summary.Expenses);
        Assert.Equal(
            (new DateOnly(2026, 12, 1), new DateOnly(2026, 12, 15)), (comparison.From, comparison.To));
        Assert.Equal(
            (new DateOnly(2026, 11, 1), new DateOnly(2026, 11, 15)),
            (comparison.PreviousFrom, comparison.PreviousTo));
        Assert.Equal((500m, 400m), (comparison.Income, comparison.PreviousIncome));
        Assert.Equal((187.50m, 210m), (comparison.Expenses, comparison.PreviousExpenses));
        Assert.Equal(
            [("Comida", 80.50m, 50m), (null, 7m, 0m), ("Salud", 0m, 60m)],
            comparison.ExpenseChanges.Select(change =>
                (change.Category?.Name, change.Amount, change.PreviousAmount)));
    }

    [Fact]
    public async Task Comparison_OfARange_UsesTheDaysJustBeforeAndKeepsThemOutOfTheEvolution()
    {
        var client = await RegisterAsync();
        await CreateAsync(client, "Expense", 999m, "2026-10-04");
        await CreateAsync(client, "Expense", 5m, "2026-10-05");
        await CreateAsync(client, "Expense", 6m, "2026-11-09");
        await CreateAsync(client, "Expense", 10m, "2026-11-10");
        await CreateAsync(client, "Expense", 20m, "2026-12-15");

        var summary = await GetAsync(client, "period=Range&from=2026-11-10&to=2026-12-15");

        Assert.Equal((30m, 11m), (summary.Comparison!.Expenses, summary.Comparison.PreviousExpenses));
        Assert.Equal([10m, 20m], summary.Evolution.Select(total => total.Expenses));
    }

    [Fact]
    public async Task Comparison_OfAPeriodThatHasNotStarted_IsNull()
    {
        var client = await RegisterAsync();

        var summary = await GetAsync(client, "period=Month&date=2027-01-01", today: "2026-12-31");

        Assert.Null(summary.Comparison);
    }

    [Theory]
    [InlineData("", "Today", "Period")]
    [InlineData("?period=Month&date=2026-12-15", "Today")]
    [InlineData("?period=Month&date=2026-12-15&today=ayer", "Today")]
    [InlineData("?period=Week&date=2026-12-15&today=2026-12-15", "Period")]
    [InlineData("?period=1&date=2026-12-15&today=2026-12-15", "Period")]
    [InlineData("?period=Month&today=2026-12-15", "Date")]
    [InlineData("?period=Month&date=2026-12&today=2026-12-15", "Date")]
    [InlineData("?period=Year&date=2026-02-30&today=2026-12-15", "Date")]
    [InlineData("?period=Month&date=1899-12-31&today=2026-12-15", "Date")]
    [InlineData("?period=Month&date=2101-01-01&today=2026-12-15", "Date")]
    [InlineData("?period=Range&today=2026-12-15", "From", "To")]
    [InlineData("?period=Range&from=2026-12-15&today=2026-12-15", "To")]
    [InlineData("?period=Range&from=0202-12-15&to=2026-12-15&today=2026-12-15", "From")]
    [InlineData("?period=Range&from=2026-12-15&to=2026-12-14&today=2026-12-15", "To")]
    public async Task InvalidParameters_ReturnValidationErrors(string query, params string[] fields)
    {
        var client = await RegisterAsync();

        var response = await client.GetAsync(Url + query);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var errors = (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errors");
        Assert.Equal(fields, errors.EnumerateObject().Select(error => error.Name));
    }

    [Fact]
    public async Task Summary_WithoutSession_ReturnsUnauthorized()
    {
        var response = await factory.CreateHttpsClient().GetAsync($"{Url}?period=Month&date=2026-12-15&today=2026-12-15");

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

    private static async Task<SummaryResponse> GetAsync(
        HttpClient client, string query, string today = "2030-01-01") =>
        (await client.GetFromJsonAsync<SummaryResponse>($"{Url}?{query}&today={today}", JsonOptions))!;

    private static async Task<Guid?> CreateCategoryAsync(HttpClient client, string name, string type)
    {
        var response = await client.PostAsJsonAsync("/api/categories", new { name, type });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
    }

    private static async Task CreateAsync(
        HttpClient client,
        string type,
        decimal amount,
        string transactionDate,
        Guid? categoryId = null,
        string? description = null)
    {
        var response = await client.PostAsJsonAsync(
            "/api/transactions", new { type, amount, transactionDate, categoryId, description });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }
}
