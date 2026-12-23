using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using MiFin.Application.Authentication;

namespace MiFin.IntegrationTests.Authentication;

public class CurrentUserTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string Url = "/api/auth/me";

    [Fact]
    public async Task Me_WithSession_ReturnsOwnUser()
    {
        // Each client keeps its own cookies, so these are two simultaneous sessions.
        var firstClient = factory.CreateHttpsClient();
        var secondClient = factory.CreateHttpsClient();
        var firstUser = await RegisterAsync(firstClient, "first@example.com");
        var secondUser = await RegisterAsync(secondClient, "second@example.com");

        Assert.Equal(firstUser, await firstClient.GetFromJsonAsync<UserResponse>(Url));
        Assert.Equal(secondUser, await secondClient.GetFromJsonAsync<UserResponse>(Url));
        Assert.NotEqual(firstUser, secondUser);
    }

    [Fact]
    public async Task Me_WithoutSession_ReturnsUnauthorized()
    {
        var response = await factory.CreateHttpsClient().GetAsync(Url);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Null(response.Headers.Location);
        Assert.Empty(await response.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task Me_WithSession_ReturnsOnlyIdAndEmail()
    {
        var client = factory.CreateHttpsClient();
        await RegisterAsync(client, "fields@example.com");

        var response = await client.GetAsync(Url);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(["id", "email"], body.EnumerateObject().Select(property => property.Name));
    }

    private static async Task<UserResponse> RegisterAsync(HttpClient client, string email)
    {
        var response = await client.PostAsJsonAsync(
            "/api/auth/register",
            new { email, password = "Example-Passw0rd" });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<UserResponse>())!;
    }
}
