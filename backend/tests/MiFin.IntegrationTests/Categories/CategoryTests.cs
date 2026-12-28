using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;

namespace MiFin.IntegrationTests.Categories;

public class CategoryTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string Url = "/api/categories";

    // The type is text on purpose: it is part of the contract with the frontend.
    private record Category(Guid Id, string Name, string Type, bool IsActive);

    [Fact]
    public async Task GetAll_ForNewUser_ReturnsEmptyList()
    {
        var client = await RegisterAsync();

        Assert.Empty(await GetAllAsync(client));
    }

    [Fact]
    public async Task GetAll_IncludesInactiveCategories_SortedByTypeAndName()
    {
        var client = await RegisterAsync();
        await CreateAsync(client, "Transporte", "Expense");
        var food = await CreateAsync(client, "Comida", "Expense");
        await CreateAsync(client, "Sueldo", "Income");
        await client.PostAsync($"{Url}/{food.Id}/deactivate", null);

        var categories = await GetAllAsync(client);

        Assert.Equal(
            [("Sueldo", "Income", true), ("Comida", "Expense", false), ("Transporte", "Expense", true)],
            categories.Select(category => (category.Name, category.Type, category.IsActive)));
    }

    [Fact]
    public async Task Create_ReturnsTheCategory()
    {
        var client = await RegisterAsync();

        var response = await client.PostAsJsonAsync(Url, new { name = "  Comida ", type = "Expense" });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(
            ["id", "name", "type", "isActive"],
            body.EnumerateObject().Select(property => property.Name));
        var category = body.Deserialize<Category>(JsonSerializerOptions.Web)!;
        Assert.Equal(("Comida", "Expense", true), (category.Name, category.Type, category.IsActive));
        Assert.Equal(category, Assert.Single(await GetAllAsync(client)));
    }

    [Theory]
    [InlineData("""{"type":"Expense"}""", "Name")]
    [InlineData("""{"name":null,"type":"Expense"}""", "Name")]
    [InlineData("""{"name":"   ","type":"Expense"}""", "Name")]
    [InlineData("""{"name":"Comida"}""", "Type")]
    [InlineData("""{"name":"Comida","type":null}""", "Type")]
    public async Task Create_WithMissingData_ReturnsValidationError(string json, string field)
    {
        var client = await RegisterAsync();

        var response = await client.PostAsync(Url, Json(json));

        await AssertValidationErrorAsync(response, field);
        Assert.Empty(await GetAllAsync(client));
    }

    [Theory]
    [InlineData("\"Other\"")]
    [InlineData("\"\"")]
    [InlineData("\"3\"")]
    [InlineData("\"Income, Expense\"")]
    [InlineData("1")]
    [InlineData("3")]
    public async Task Create_WithInvalidType_ReturnsBadRequest(string type)
    {
        var client = await RegisterAsync();

        var response = await client.PostAsync(Url, Json($$"""{"name":"Comida","type":{{type}}}"""));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(await GetAllAsync(client));
    }

    [Fact]
    public async Task NameLongerThanTheLimit_ReturnsValidationError()
    {
        var client = await RegisterAsync();
        var category = await CreateAsync(client, new string('a', 100), "Expense");
        var longName = new string('b', 101);

        await AssertValidationErrorAsync(
            await client.PostAsJsonAsync(Url, new { name = longName, type = "Expense" }), "Name");
        await AssertValidationErrorAsync(await RenameAsync(client, category.Id, longName), "Name");

        Assert.Equal(category, Assert.Single(await GetAllAsync(client)));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Create_WithRepeatedName_ReturnsConflictWithTheExistingCategory(bool isActive)
    {
        var client = await RegisterAsync();
        var existing = await CreateAsync(client, "Comida", "Expense");
        if (!isActive)
        {
            await client.PostAsync($"{Url}/{existing.Id}/deactivate", null);
        }

        var response = await client.PostAsJsonAsync(Url, new { name = "comida", type = "Expense" });

        await AssertNameTakenAsync(response, existing with { IsActive = isActive });
        Assert.Single(await GetAllAsync(client));
    }

    [Fact]
    public async Task SameName_IsAllowedForOtherTypeAndOtherUser()
    {
        var client = await RegisterAsync();
        var otherClient = await RegisterAsync();

        await CreateAsync(client, "Otros", "Expense");
        await CreateAsync(client, "Otros", "Income");
        await CreateAsync(otherClient, "Otros", "Expense");

        Assert.Equal(2, (await GetAllAsync(client)).Count);
        Assert.Single(await GetAllAsync(otherClient));
    }

    [Fact]
    public async Task Create_WithSimultaneousRequests_CreatesOneAndReportsConflictForTheRest()
    {
        var client = await RegisterAsync();

        var responses = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ =>
            client.PostAsJsonAsync(Url, new { name = "Comida", type = "Expense" })));

        Assert.Single(responses, response => response.StatusCode == HttpStatusCode.Created);
        Assert.Equal(7, responses.Count(response => response.StatusCode == HttpStatusCode.Conflict));
        Assert.Single(await GetAllAsync(client));
    }

    [Fact]
    public async Task Rename_ChangesOnlyTheName_EvenIfTheRequestHasOtherData()
    {
        var client = await RegisterAsync();
        var category = await CreateAsync(client, "Comida", "Expense");

        var response = await client.PutAsJsonAsync(
            $"{Url}/{category.Id}/name",
            new { name = " Supermercado ", type = "Income", isActive = false, id = Guid.NewGuid() });

        var expected = category with { Name = "Supermercado" };
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(expected, await response.Content.ReadFromJsonAsync<Category>());
        Assert.Equal(expected, Assert.Single(await GetAllAsync(client)));
    }

    [Fact]
    public async Task Rename_AllowsInactiveCategoriesAndChangingOnlyTheCase()
    {
        var client = await RegisterAsync();
        var category = await CreateAsync(client, "comida", "Expense");
        await client.PostAsync($"{Url}/{category.Id}/deactivate", null);

        var response = await RenameAsync(client, category.Id, "Comida");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal(
            category with { Name = "Comida", IsActive = false },
            Assert.Single(await GetAllAsync(client)));
    }

    [Fact]
    public async Task Rename_WithRepeatedName_ReturnsConflictAndKeepsTheName()
    {
        var client = await RegisterAsync();
        var existing = await CreateAsync(client, "Comida", "Expense");
        var category = await CreateAsync(client, "Transporte", "Expense");
        await client.PostAsync($"{Url}/{existing.Id}/deactivate", null);

        var response = await RenameAsync(client, category.Id, "Comida");

        await AssertNameTakenAsync(response, existing with { IsActive = false });
        Assert.Contains(category, await GetAllAsync(client));
    }

    [Theory]
    [InlineData("{}")]
    [InlineData("""{"name":"  "}""")]
    public async Task Rename_WithoutName_ReturnsValidationError(string json)
    {
        var client = await RegisterAsync();
        var category = await CreateAsync(client, "Comida", "Expense");

        var response = await client.PutAsync($"{Url}/{category.Id}/name", Json(json));

        await AssertValidationErrorAsync(response, "Name");
        Assert.Equal(category, Assert.Single(await GetAllAsync(client)));
    }

    [Fact]
    public async Task DeactivateAndReactivate_AreIdempotent()
    {
        var client = await RegisterAsync();
        var category = await CreateAsync(client, "Comida", "Expense");

        foreach (var (action, isActive) in new[]
            { ("reactivate", true), ("deactivate", false), ("deactivate", false), ("reactivate", true) })
        {
            var response = await client.PostAsync($"{Url}/{category.Id}/{action}", null);

            var expected = category with { IsActive = isActive };
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            Assert.Equal(expected, await response.Content.ReadFromJsonAsync<Category>());
            Assert.Equal(expected, Assert.Single(await GetAllAsync(client)));
        }
    }

    [Fact]
    public async Task CategoryOfAnotherUser_IsNotVisibleAndCannotBeChanged()
    {
        var client = await RegisterAsync();
        var otherClient = await RegisterAsync();
        var category = await CreateAsync(client, "Comida", "Expense");

        Assert.Empty(await GetAllAsync(otherClient));
        // An unknown id gets the same response, so it does not reveal which ones exist.
        foreach (var id in new[] { category.Id, Guid.NewGuid() })
        {
            HttpResponseMessage[] responses =
            [
                await RenameAsync(otherClient, id, "Robada"),
                await otherClient.PostAsync($"{Url}/{id}/deactivate", null),
                await otherClient.PostAsync($"{Url}/{id}/reactivate", null)
            ];
            foreach (var response in responses)
            {
                Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
                Assert.Empty(await response.Content.ReadAsStringAsync());
            }
        }

        Assert.Equal(category, Assert.Single(await GetAllAsync(client)));
    }

    [Fact]
    public async Task Endpoints_WithoutSession_ReturnUnauthorized()
    {
        var client = factory.CreateHttpsClient();
        var id = Guid.NewGuid();

        HttpResponseMessage[] responses =
        [
            await client.GetAsync(Url),
            await client.PostAsJsonAsync(Url, new { name = "Comida", type = "Expense" }),
            await RenameAsync(client, id, "Comida"),
            await client.PostAsync($"{Url}/{id}/deactivate", null),
            await client.PostAsync($"{Url}/{id}/reactivate", null)
        ];

        Assert.All(responses, response => Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode));
    }

    [Fact]
    public async Task Writes_WithSessionButWithoutCsrfToken_AreRejected()
    {
        var client = factory.CreateHttpsClientWithoutCsrfToken();
        var email = $"{Guid.NewGuid():N}@example.com";
        var token = await client.GetFromJsonAsync<JsonElement>("/api/auth/csrf-token");
        using var register = new HttpRequestMessage(HttpMethod.Post, "/api/auth/register")
        {
            Content = JsonContent.Create(new { email, password = "Example-Passw0rd" })
        };
        register.Headers.Add("X-CSRF-TOKEN", token.GetProperty("token").GetString());
        Assert.Equal(HttpStatusCode.Created, (await client.SendAsync(register)).StatusCode);
        var id = Guid.NewGuid();

        HttpResponseMessage[] responses =
        [
            await client.PostAsJsonAsync(Url, new { name = "Comida", type = "Expense" }),
            await RenameAsync(client, id, "Comida"),
            await client.PostAsync($"{Url}/{id}/deactivate", null),
            await client.PostAsync($"{Url}/{id}/reactivate", null)
        ];

        foreach (var response in responses)
        {
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal("invalid_csrf_token", body.GetProperty("code").GetString());
        }

        Assert.Empty(await GetAllAsync(client));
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

    private static async Task<Category> CreateAsync(HttpClient client, string name, string type)
    {
        var response = await client.PostAsJsonAsync(Url, new { name, type });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<Category>())!;
    }

    private static Task<HttpResponseMessage> RenameAsync(HttpClient client, Guid id, string name) =>
        client.PutAsJsonAsync($"{Url}/{id}/name", new { name });

    private static async Task<List<Category>> GetAllAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<Category>>(Url))!;

    private static StringContent Json(string json) => new(json, Encoding.UTF8, "application/json");

    private static async Task AssertValidationErrorAsync(HttpResponseMessage response, string field)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(field, Assert.Single(body.GetProperty("errors").EnumerateObject()).Name);
    }

    private static async Task AssertNameTakenAsync(HttpResponseMessage response, Category existing)
    {
        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("category_name_taken", body.GetProperty("code").GetString());
        Assert.Equal(
            existing,
            body.GetProperty("existingCategory").Deserialize<Category>(JsonSerializerOptions.Web));
    }
}
