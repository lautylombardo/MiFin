using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace MiFin.IntegrationTests;

public static class ProblemAssert
{
    /// <summary>The body has the format of every error, and no other data.</summary>
    public static async Task HasOnlyTitleAsync(
        HttpResponseMessage response, HttpStatusCode status, string title)
    {
        Assert.Equal(status, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(
            ["type", "title", "status", "traceId"],
            body.EnumerateObject().Select(property => property.Name));
        Assert.StartsWith("https://tools.ietf.org/html/", body.GetProperty("type").GetString());
        Assert.Equal(title, body.GetProperty("title").GetString());
        Assert.Equal((int)status, body.GetProperty("status").GetInt32());
        Assert.Matches("^[0-9a-f-]+$", body.GetProperty("traceId").GetString());
    }
}
