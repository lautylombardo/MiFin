using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Domain.Accounts;
using MiFin.Domain.Categories;
using MiFin.Domain.Transactions;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests.Transactions;

public class TransactionTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string Url = "/api/transactions";

    private static readonly DateOnly Date = new(2026, 12, 28);

    // The type and the date are text on purpose: they are part of the contract with the frontend.
    private record Response(
        Guid Id,
        string Type,
        decimal Amount,
        string TransactionDate,
        ResponseCategory? Category,
        string? Description);

    private record ResponseCategory(Guid Id, string Name);

    [Fact]
    public async Task GetAll_ForNewUser_ReturnsEmptyList()
    {
        var (client, _) = await RegisterAsync();

        Assert.Empty(await GetAllAsync(client));
    }

    [Fact]
    public async Task Get_ReturnsTheTransactionWithItsCategory()
    {
        var (client, account) = await RegisterAsync();
        var food = new Category(account.UserId, TransactionType.Expense, "Comida");
        var transaction = new Transaction(
            account, TransactionType.Expense, 1500.50m, Date, food, "Supermercado");
        await AddAsync(food, transaction);

        var response = await client.GetAsync($"{Url}/{transaction.Id}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(
            ["id", "type", "amount", "transactionDate", "category", "description"],
            body.EnumerateObject().Select(property => property.Name));
        var expected = new Response(
            transaction.Id,
            "Expense",
            1500.50m,
            "2026-12-28",
            new ResponseCategory(food.Id, "Comida"),
            "Supermercado");
        Assert.Equal(expected, body.Deserialize<Response>(JsonSerializerOptions.Web));
        Assert.Equal(expected, Assert.Single(await GetAllAsync(client)));
    }

    [Fact]
    public async Task TransactionWithoutCategoryOrDescription_ReturnsThemAsNull()
    {
        var (client, account) = await RegisterAsync();
        var transaction = new Transaction(account, TransactionType.Income, 10m, Date, null, null);
        await AddAsync(transaction);

        var expected = new Response(transaction.Id, "Income", 10m, "2026-12-28", null, null);

        Assert.Equal(expected, await client.GetFromJsonAsync<Response>($"{Url}/{transaction.Id}"));
        Assert.Equal(expected, Assert.Single(await GetAllAsync(client)));
    }

    [Fact]
    public async Task InactiveCategory_IsStillShown()
    {
        var (client, account) = await RegisterAsync();
        var gym = new Category(account.UserId, TransactionType.Expense, "Gimnasio");
        var transaction = new Transaction(account, TransactionType.Expense, 10m, Date, gym, null);
        gym.Deactivate();
        await AddAsync(gym, transaction);

        var expected = new ResponseCategory(gym.Id, "Gimnasio");

        Assert.Equal(expected, Assert.Single(await GetAllAsync(client)).Category);
        Assert.Equal(
            expected,
            (await client.GetFromJsonAsync<Response>($"{Url}/{transaction.Id}"))!.Category);
    }

    [Fact]
    public async Task GetAll_IsSortedByDateAndThenByCreation_NewestFirst()
    {
        var (client, account) = await RegisterAsync();
        var createdAt = new DateTime(2026, 12, 28, 12, 0, 0, DateTimeKind.Utc);
        await AddWithCreationAsync(account, "same date, first", Date, createdAt);
        await AddWithCreationAsync(account, "future", Date.AddDays(10), createdAt.AddMinutes(-5));
        await AddWithCreationAsync(account, "same date, last", Date, createdAt.AddMinutes(2));
        await AddWithCreationAsync(account, "oldest", Date.AddDays(-1), createdAt.AddMinutes(10));
        await AddWithCreationAsync(account, "same date, second", Date, createdAt.AddMinutes(1));

        Assert.Equal(
            ["future", "same date, last", "same date, second", "same date, first", "oldest"],
            (await GetAllAsync(client)).Select(transaction => transaction.Description));
    }

    [Fact]
    public async Task TransactionOfAnotherUser_IsNotVisibleAndCannotBeChanged()
    {
        var (client, account) = await RegisterAsync();
        var (otherClient, _) = await RegisterAsync();
        var transaction = new Transaction(account, TransactionType.Expense, 10m, Date, null, "Privado");
        await AddAsync(transaction);

        Assert.Empty(await GetAllAsync(otherClient));
        // An unknown id gets the same response, so it does not reveal which ones exist.
        foreach (var id in new[] { transaction.Id, Guid.NewGuid() })
        {
            HttpResponseMessage[] responses =
            [
                await otherClient.GetAsync($"{Url}/{id}"),
                await otherClient.PutAsJsonAsync($"{Url}/{id}", ValidRequest()),
                await otherClient.PutAsJsonAsync($"{Url}/{id}", ValidRequest(categoryId: Guid.NewGuid())),
                await otherClient.DeleteAsync($"{Url}/{id}")
            ];
            foreach (var response in responses)
            {
                await ProblemAssert.HasOnlyTitleAsync(response, HttpStatusCode.NotFound, "Not Found");
            }
        }

        Assert.Equal("Privado", Assert.Single(await GetAllAsync(client)).Description);
    }

    [Fact]
    public async Task Create_ReturnsAndStoresTheTransaction()
    {
        var (client, account) = await RegisterAsync();
        var food = new Category(account.UserId, TransactionType.Expense, "Comida");
        await AddAsync(food);

        var response = await client.PostAsJsonAsync(Url, new
        {
            type = "Expense",
            amount = 1500.50m,
            transactionDate = "2030-01-31",
            categoryId = food.Id,
            description = "  Supermercado "
        });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = (await response.Content.ReadFromJsonAsync<Response>())!;
        Assert.Equal(
            new Response(
                created.Id,
                "Expense",
                1500.50m,
                "2030-01-31",
                new ResponseCategory(food.Id, "Comida"),
                "Supermercado"),
            created);
        Assert.Equal($"{Url}/{created.Id}", response.Headers.Location?.ToString());
        Assert.Equal(created, await client.GetFromJsonAsync<Response>(response.Headers.Location));
    }

    [Fact]
    public async Task Create_WithOnlyTheRequiredData_LeavesTheRestEmpty()
    {
        var (client, _) = await RegisterAsync();

        var response = await client.PostAsync(
            Url, Json("""{"type":"Income","amount":0.01,"transactionDate":"2026-12-28"}"""));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var stored = Assert.Single(await GetAllAsync(client));
        Assert.Equal(new Response(stored.Id, "Income", 0.01m, "2026-12-28", null, null), stored);
    }

    [Fact]
    public async Task Create_IgnoresTheOwnerAndAccountOfTheRequest()
    {
        var (client, account) = await RegisterAsync();
        var (otherClient, otherAccount) = await RegisterAsync();

        var response = await client.PostAsJsonAsync(Url, new
        {
            type = "Expense",
            amount = 10,
            transactionDate = "2026-12-28",
            userId = otherAccount.UserId,
            accountId = otherAccount.Id
        });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Empty(await GetAllAsync(otherClient));
        var id = Assert.Single(await GetAllAsync(client)).Id;
        using var scope = factory.Services.CreateScope();
        var stored = await scope.ServiceProvider.GetRequiredService<MiFinDbContext>()
            .Transactions.SingleAsync(transaction => transaction.Id == id);
        Assert.Equal((account.UserId, account.Id), (stored.UserId, stored.AccountId));
    }

    [Theory]
    [InlineData("""{"amount":10,"transactionDate":"2026-12-28"}""", "Type")]
    [InlineData("""{"type":"Expense","transactionDate":"2026-12-28"}""", "Amount")]
    [InlineData("""{"type":"Expense","amount":null,"transactionDate":"2026-12-28"}""", "Amount")]
    [InlineData("""{"type":"Expense","amount":0,"transactionDate":"2026-12-28"}""", "Amount")]
    [InlineData("""{"type":"Expense","amount":-10,"transactionDate":"2026-12-28"}""", "Amount")]
    [InlineData("""{"type":"Expense","amount":10.001,"transactionDate":"2026-12-28"}""", "Amount")]
    [InlineData("""{"type":"Expense","amount":1000000000000,"transactionDate":"2026-12-28"}""", "Amount")]
    [InlineData("""{"type":"Expense","amount":10}""", "TransactionDate")]
    public async Task Create_WithMissingOrInvalidData_ReturnsValidationError(string json, string field)
    {
        var (client, _) = await RegisterAsync();

        var response = await client.PostAsync(Url, Json(json));

        await AssertValidationErrorAsync(response, field);
        Assert.Empty(await GetAllAsync(client));
    }

    [Theory]
    [InlineData("""{"type":"Other","amount":10,"transactionDate":"2026-12-28"}""")]
    [InlineData("""{"type":2,"amount":10,"transactionDate":"2026-12-28"}""")]
    [InlineData("""{"type":"Expense","amount":"abc","transactionDate":"2026-12-28"}""")]
    [InlineData("""{"type":"Expense","amount":10,"transactionDate":"2026-02-30"}""")]
    [InlineData("""{"type":"Expense","amount":10,"transactionDate":"2026-12-28T10:00:00Z"}""")]
    [InlineData("""{"type":"Expense","amount":10,"transactionDate":"2026-12-28","categoryId":"abc"}""")]
    public async Task Create_WithUnreadableData_ReturnsBadRequest(string json)
    {
        var (client, _) = await RegisterAsync();

        var response = await client.PostAsync(Url, Json(json));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(await GetAllAsync(client));
    }

    [Fact]
    public async Task Create_WithDescriptionLongerThanTheLimit_ReturnsValidationError()
    {
        var (client, _) = await RegisterAsync();

        await AssertValidationErrorAsync(
            await client.PostAsJsonAsync(Url, ValidRequest(description: new string('a', 251))),
            "Description");
        Assert.Empty(await GetAllAsync(client));

        var response = await client.PostAsJsonAsync(Url, ValidRequest(description: new string('a', 250)));
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    public async Task Create_WithUnusableCategory_ReturnsTheSameErrorForEveryReason()
    {
        var (client, account) = await RegisterAsync();
        var (_, otherAccount) = await RegisterAsync();
        var foreign = new Category(otherAccount.UserId, TransactionType.Expense, "Comida");
        var salary = new Category(account.UserId, TransactionType.Income, "Sueldo");
        var gym = new Category(account.UserId, TransactionType.Expense, "Gimnasio");
        gym.Deactivate();
        await AddAsync(foreign, salary, gym);

        var errors = new List<string>();
        foreach (var categoryId in new[] { Guid.NewGuid(), foreign.Id, salary.Id, gym.Id })
        {
            var response = await client.PostAsJsonAsync(Url, ValidRequest(categoryId));

            errors.Add((await AssertValidationErrorAsync(response, "CategoryId")).ToString());
        }

        Assert.Single(errors.Distinct());
        Assert.Empty(await GetAllAsync(client));
    }

    [Fact]
    public async Task Update_ReplacesAllTheData_IncludingTheType()
    {
        var (client, account) = await RegisterAsync();
        var food = new Category(account.UserId, TransactionType.Expense, "Comida");
        var salary = new Category(account.UserId, TransactionType.Income, "Sueldo");
        var transaction = new Transaction(account, TransactionType.Expense, 10m, Date, food, "Antes");
        await AddAsync(food, salary, transaction);

        var response = await client.PutAsJsonAsync($"{Url}/{transaction.Id}", new
        {
            type = "Income",
            amount = 99.99m,
            transactionDate = "2027-01-15",
            categoryId = salary.Id,
            description = " Después "
        });

        var expected = new Response(
            transaction.Id, "Income", 99.99m, "2027-01-15", new ResponseCategory(salary.Id, "Sueldo"), "Después");
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(expected, await response.Content.ReadFromJsonAsync<Response>());
        Assert.Equal(expected, Assert.Single(await GetAllAsync(client)));
    }

    [Fact]
    public async Task Update_WithoutOptionalData_ClearsIt()
    {
        var (client, account) = await RegisterAsync();
        var food = new Category(account.UserId, TransactionType.Expense, "Comida");
        var transaction = new Transaction(account, TransactionType.Expense, 10m, Date, food, "Antes");
        await AddAsync(food, transaction);

        var response = await client.PutAsync(
            $"{Url}/{transaction.Id}",
            Json("""{"type":"Income","amount":10,"transactionDate":"2026-12-28"}"""));

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            new Response(transaction.Id, "Income", 10m, "2026-12-28", null, null),
            Assert.Single(await GetAllAsync(client)));
    }

    [Fact]
    public async Task Update_CanKeepAnInactiveCategoryButNotAssignIt()
    {
        var (client, account) = await RegisterAsync();
        var gym = new Category(account.UserId, TransactionType.Expense, "Gimnasio");
        var withGym = new Transaction(account, TransactionType.Expense, 10m, Date, gym, null);
        var withoutCategory = new Transaction(account, TransactionType.Expense, 10m, Date, null, null);
        gym.Deactivate();
        await AddAsync(gym, withGym, withoutCategory);

        var kept = await client.PutAsJsonAsync(
            $"{Url}/{withGym.Id}", ValidRequest(gym.Id, "Corregido"));
        Assert.Equal(HttpStatusCode.OK, kept.StatusCode);
        var updated = await client.GetFromJsonAsync<Response>($"{Url}/{withGym.Id}");
        Assert.Equal((gym.Id, "Corregido"), (updated!.Category!.Id, updated.Description));

        await AssertValidationErrorAsync(
            await client.PutAsJsonAsync($"{Url}/{withoutCategory.Id}", ValidRequest(gym.Id)),
            "CategoryId");

        // Once removed, it counts as a new assignment.
        await client.PutAsJsonAsync($"{Url}/{withGym.Id}", ValidRequest());
        await AssertValidationErrorAsync(
            await client.PutAsJsonAsync($"{Url}/{withGym.Id}", ValidRequest(gym.Id)),
            "CategoryId");
    }

    [Fact]
    public async Task Update_WithInvalidData_ReturnsValidationErrorAndChangesNothing()
    {
        var (client, account) = await RegisterAsync();
        var (_, otherAccount) = await RegisterAsync();
        var food = new Category(account.UserId, TransactionType.Expense, "Comida");
        var foreign = new Category(otherAccount.UserId, TransactionType.Expense, "Comida");
        var transaction = new Transaction(account, TransactionType.Expense, 10m, Date, food, "Antes");
        await AddAsync(food, foreign, transaction);
        var before = Assert.Single(await GetAllAsync(client));

        foreach (var (request, field) in new (object, string)[]
        {
            (new { type = "Expense", amount = 0, transactionDate = "2026-12-28" }, "Amount"),
            (new { type = "Expense", amount = 20 }, "TransactionDate"),
            (new { amount = 20, transactionDate = "2026-12-28" }, "Type"),
            (ValidRequest(description: new string('a', 251)), "Description"),
            (ValidRequest(Guid.NewGuid()), "CategoryId"),
            (ValidRequest(foreign.Id), "CategoryId"),
            // The current category no longer matches the new type (BR-020).
            (new { type = "Income", amount = 20, transactionDate = "2026-12-28", categoryId = food.Id }, "CategoryId")
        })
        {
            await AssertValidationErrorAsync(
                await client.PutAsJsonAsync($"{Url}/{transaction.Id}", request), field);
        }

        Assert.Equal(before, Assert.Single(await GetAllAsync(client)));
    }

    [Fact]
    public async Task Delete_RemovesOnlyThatTransaction()
    {
        var (client, account) = await RegisterAsync();
        var food = new Category(account.UserId, TransactionType.Expense, "Comida");
        var deleted = new Transaction(account, TransactionType.Expense, 10m, Date, food, null);
        var other = new Transaction(account, TransactionType.Expense, 20m, Date, food, null);
        await AddAsync(food, deleted, other);

        var response = await client.DeleteAsync($"{Url}/{deleted.Id}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(other.Id, Assert.Single(await GetAllAsync(client)).Id);
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync($"{Url}/{deleted.Id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await client.DeleteAsync($"{Url}/{deleted.Id}")).StatusCode);
    }

    [Fact]
    public async Task Writes_WithSessionButWithoutCsrfToken_AreRejected()
    {
        var client = factory.CreateHttpsClientWithoutCsrfToken();
        var token = await client.GetFromJsonAsync<JsonElement>("/api/auth/csrf-token");
        using var register = new HttpRequestMessage(HttpMethod.Post, "/api/auth/register")
        {
            Content = JsonContent.Create(
                new { email = $"{Guid.NewGuid():N}@example.com", password = "Example-Passw0rd" })
        };
        register.Headers.Add("X-CSRF-TOKEN", token.GetProperty("token").GetString());
        Assert.Equal(HttpStatusCode.Created, (await client.SendAsync(register)).StatusCode);

        var userId = (await client.GetFromJsonAsync<JsonElement>("/api/auth/me")).GetProperty("id").GetString()!;
        var transaction = new Transaction(
            await GetAccountAsync(userId), TransactionType.Expense, 10m, Date, null, "Intacto");
        await AddAsync(transaction);

        HttpResponseMessage[] responses =
        [
            await client.PostAsJsonAsync(Url, ValidRequest()),
            await client.PutAsJsonAsync($"{Url}/{transaction.Id}", ValidRequest()),
            await client.DeleteAsync($"{Url}/{transaction.Id}")
        ];

        foreach (var response in responses)
        {
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal("invalid_csrf_token", body.GetProperty("code").GetString());
        }

        Assert.Equal("Intacto", Assert.Single(await GetAllAsync(client)).Description);
    }

    [Fact]
    public async Task Endpoints_WithoutSession_ReturnUnauthorized()
    {
        var client = factory.CreateHttpsClient();

        HttpResponseMessage[] responses =
        [
            await client.GetAsync(Url),
            await client.GetAsync($"{Url}/{Guid.NewGuid()}"),
            await client.PostAsJsonAsync(Url, ValidRequest()),
            await client.PutAsJsonAsync($"{Url}/{Guid.NewGuid()}", ValidRequest()),
            await client.DeleteAsync($"{Url}/{Guid.NewGuid()}")
        ];

        Assert.All(responses, response => Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode));
    }

    [Fact]
    public async Task Update_WhenTheTransactionIsDeletedMeanwhile_ReturnsNotFound()
    {
        Guid? deletedId = null;
        var client = factory.CreateHttpsClient("Development", services =>
            services.ConfigureDbContext<MiFinDbContext>(options =>
                options.AddInterceptors(new BeforeSaveInterceptor(() => DeleteAsync(deletedId)))));
        var account = await RegisterAsync(client);
        var transaction = new Transaction(account, TransactionType.Expense, 5m, Date, null, null);
        await AddAsync(transaction);
        deletedId = transaction.Id;

        var response = await client.PutAsJsonAsync($"{Url}/{transaction.Id}", ValidRequest());

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Empty(await GetAllAsync(client));
    }

    private async Task DeleteAsync(Guid? id)
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        await dbContext.Transactions.Where(transaction => transaction.Id == id).ExecuteDeleteAsync();
    }

    private async Task<(HttpClient Client, Account Account)> RegisterAsync()
    {
        var client = factory.CreateHttpsClient();
        return (client, await RegisterAsync(client));
    }

    private async Task<Account> RegisterAsync(HttpClient client)
    {
        var response = await client.PostAsJsonAsync(
            "/api/auth/register",
            new { email = $"{Guid.NewGuid():N}@example.com", password = "Example-Passw0rd" });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var userId = (await client.GetFromJsonAsync<JsonElement>("/api/auth/me")).GetProperty("id").GetString()!;

        return await GetAccountAsync(userId);
    }

    private async Task<Account> GetAccountAsync(string userId)
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        return await dbContext.Accounts.SingleAsync(account => account.UserId == userId);
    }

    private static object ValidRequest(Guid? categoryId = null, string? description = null) =>
        new { type = "Expense", amount = 10, transactionDate = "2026-12-28", categoryId, description };

    private static StringContent Json(string json) => new(json, Encoding.UTF8, "application/json");

    private static async Task<JsonElement> AssertValidationErrorAsync(
        HttpResponseMessage response, string field)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var errors = (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errors");
        Assert.Equal(field, Assert.Single(errors.EnumerateObject()).Name);
        return errors;
    }

    private static async Task<List<Response>> GetAllAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<Response>>(Url))!;

    private async Task AddAsync(params object[] entities)
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        dbContext.AddRange(entities);
        await dbContext.SaveChangesAsync();
    }

    private async Task AddWithCreationAsync(
        Account account, string description, DateOnly date, DateTime createdAt)
    {
        using var scope = factory.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        var transaction = new Transaction(account, TransactionType.Expense, 10m, date, null, description);
        dbContext.Add(transaction).Property(nameof(Transaction.CreatedAt)).CurrentValue = createdAt;
        await dbContext.SaveChangesAsync();
    }
}
