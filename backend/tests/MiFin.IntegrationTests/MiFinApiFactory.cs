using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Mvc.Testing.Handlers;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests;

/// <summary>
/// Runs the API against a temporary database on the development SQL Server.
/// The database is created from the migrations and deleted when the tests finish.
/// </summary>
public class MiFinApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly string _connectionString = BuildTestConnectionString();

    /// <summary>Client that keeps cookies and sends the CSRF token, like the frontend.</summary>
    public HttpClient CreateHttpsClient() => CreateHttpsClient(this);

    /// <summary>Client of a copy of the API with other services or environment, and the same database.</summary>
    public HttpClient CreateHttpsClient(string environment, Action<IServiceCollection>? configure = null) =>
        CreateHttpsClient(WithWebHostBuilder(builder => builder
            .UseEnvironment(environment)
            .ConfigureTestServices(services => configure?.Invoke(services))));

    /// <summary>Client that keeps cookies but does not send the CSRF token.</summary>
    public HttpClient CreateHttpsClientWithoutCsrfToken() =>
        CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost")
        });

    private static HttpClient CreateHttpsClient(WebApplicationFactory<Program> factory) =>
        factory.CreateDefaultClient(
            new Uri("https://localhost"), new CsrfTokenHandler(), new CookieContainerHandler());

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("ConnectionStrings:MiFinConnection", _connectionString);
    }

    public async Task InitializeAsync()
    {
        using var scope = Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
        EnsureTestDatabase(dbContext);
        await dbContext.Database.MigrateAsync();
    }

    async Task IAsyncLifetime.DisposeAsync()
    {
        using (var scope = Services.CreateScope())
        {
            var dbContext = scope.ServiceProvider.GetRequiredService<MiFinDbContext>();
            EnsureTestDatabase(dbContext);
            await dbContext.Database.EnsureDeletedAsync();
        }

        await base.DisposeAsync();
    }

    // Guards the development database in case the connection override stops working.
    private void EnsureTestDatabase(MiFinDbContext dbContext)
    {
        var expected = new SqlConnectionStringBuilder(_connectionString).InitialCatalog;

        if (dbContext.Database.GetDbConnection().Database != expected)
        {
            throw new InvalidOperationException("The tests are not using the temporary database.");
        }
    }

    private static string BuildTestConnectionString()
    {
        var connectionString = new ConfigurationBuilder()
            .AddUserSecrets<Program>()
            .AddEnvironmentVariables()
            .Build()
            .GetConnectionString("MiFinConnection")
            ?? throw new InvalidOperationException("ConnectionStrings:MiFinConnection is not configured.");

        return new SqlConnectionStringBuilder(connectionString)
        {
            InitialCatalog = $"MiFinDb_Tests_{Guid.NewGuid():N}"
        }.ConnectionString;
    }
}
