using System.Net.Http.Json;
using System.Text.Json;

namespace MiFin.IntegrationTests;

/// <summary>Requests a new CSRF token before each request that is not read-only.</summary>
public class CsrfTokenHandler : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request,
        CancellationToken cancellationToken)
    {
        if (request.Method != HttpMethod.Get)
        {
            using var tokenRequest = new HttpRequestMessage(
                HttpMethod.Get,
                new Uri(request.RequestUri!, "/api/auth/csrf-token"));
            using var tokenResponse = await base.SendAsync(tokenRequest, cancellationToken);
            var body = await tokenResponse.Content.ReadFromJsonAsync<JsonElement>(cancellationToken);
            request.Headers.Add("X-CSRF-TOKEN", body.GetProperty("token").GetString());
        }

        return await base.SendAsync(request, cancellationToken);
    }
}
