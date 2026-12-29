using System.Collections.Concurrent;
using System.Data.Common;
using System.Net;
using System.Net.Http.Json;
using System.Text;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using MiFin.Application.Transactions;
using MiFin.Infrastructure.Persistence;

namespace MiFin.IntegrationTests;

public class ErrorHandlingTests(MiFinApiFactory factory) : IClassFixture<MiFinApiFactory>
{
    private const string Secret = "secret-detail";

    public static TheoryData<string> Environments => ["Development", "Production"];

    [Theory]
    [MemberData(nameof(Environments))]
    public async Task ErrorsWithoutData_HaveAConsistentBody(string environment)
    {
        var client = factory.CreateHttpsClient(environment);

        await ProblemAssert.HasOnlyTitleAsync(
            await client.GetAsync("/api/account"), HttpStatusCode.Unauthorized, "Unauthorized");
        await ProblemAssert.HasOnlyTitleAsync(
            await client.GetAsync("/api/unknown"), HttpStatusCode.NotFound, "Not Found");
        await ProblemAssert.HasOnlyTitleAsync(
            await client.DeleteAsync("/api/account"), HttpStatusCode.MethodNotAllowed, "Method Not Allowed");

        await RegisterAsync(client);
        await ProblemAssert.HasOnlyTitleAsync(
            await client.GetAsync($"/api/transactions/{Guid.NewGuid()}"), HttpStatusCode.NotFound, "Not Found");
    }

    [Theory]
    [MemberData(nameof(Environments))]
    public async Task InvalidJson_ReturnsBadRequestWithoutDetails(string environment)
    {
        var client = factory.CreateHttpsClient(environment);

        var response = await client.PostAsync(
            "/api/auth/login", new StringContent($"{{{Secret}", Encoding.UTF8, "application/json"));

        await ProblemAssert.HasOnlyTitleAsync(response, HttpStatusCode.BadRequest, "Bad Request");
    }

    [Theory]
    [MemberData(nameof(Environments))]
    public async Task UnexpectedException_ReturnsAGenericErrorAndIsLoggedOnce(string environment)
    {
        var logs = new ErrorLogs();
        var client = factory.CreateHttpsClient(environment, services =>
        {
            services.AddSingleton<ILoggerProvider>(logs);
            services.AddScoped<ITransactionService>(_ => throw new InvalidOperationException(Secret));
        });
        await RegisterAsync(client);

        await AssertUnexpectedErrorAsync(await client.GetAsync("/api/transactions"));

        Assert.Equal(Secret, Assert.Single(logs.Entries)?.Message);
    }

    [Theory]
    [InlineData("Development", "SELECT")]
    [InlineData("Production", "SELECT")]
    [InlineData("Development", "UPDATE")]
    [InlineData("Production", "UPDATE")]
    public async Task DatabaseError_ReturnsAGenericErrorAndIsLoggedOnce(string environment, string command)
    {
        var logs = new ErrorLogs();
        var client = factory.CreateHttpsClient(environment, services =>
        {
            services.AddSingleton<ILoggerProvider>(logs);
            services.ConfigureDbContext<MiFinDbContext>(options =>
                options.AddInterceptors(new BrokenCommandInterceptor(command)));
        });
        await RegisterAsync(client);
        var request = new { type = "Expense", amount = 10, transactionDate = "2026-12-28" };
        var created = await client.PostAsJsonAsync("/api/transactions", request);
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);

        var response = command == "SELECT"
            ? await client.GetAsync("/api/transactions")
            : await client.PutAsJsonAsync(created.Headers.Location, request with { amount = 20 });

        await AssertUnexpectedErrorAsync(response);
        var exception = Assert.Single(logs.Entries);
        Assert.IsType<SqlException>(exception as SqlException ?? exception?.InnerException);
    }

    [Theory]
    [MemberData(nameof(Environments))]
    public async Task UnavailableDatabase_ReturnsAGenericErrorAndIsLoggedOnce(string environment)
    {
        var logs = new ErrorLogs();
        var client = factory.CreateHttpsClient(environment, services =>
        {
            services.AddSingleton<ILoggerProvider>(logs);
            services.ConfigureDbContext<MiFinDbContext>(options => options.UseSqlServer(
                $"Server=127.0.0.1,1;Database={Secret};User Id={Secret};Password={Secret};Connect Timeout=1"));
        });

        var response = await client.PostAsJsonAsync(
            "/api/auth/login", new { email = "ana@example.com", password = "Example-Passw0rd" });

        await AssertUnexpectedErrorAsync(response);
        Assert.IsType<SqlException>(Assert.Single(logs.Entries));
    }

    private static Task AssertUnexpectedErrorAsync(HttpResponseMessage response) => ProblemAssert.HasOnlyTitleAsync(
        response,
        HttpStatusCode.InternalServerError,
        "An error occurred while processing your request.");

    private static async Task RegisterAsync(HttpClient client)
    {
        var response = await client.PostAsJsonAsync(
            "/api/auth/register",
            new { email = $"{Guid.NewGuid():N}@example.com", password = "Example-Passw0rd" });
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    /// <summary>Makes SQL Server reject the commands of the given kind about transactions.</summary>
    private class BrokenCommandInterceptor(string command) : DbCommandInterceptor
    {
        public override ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(
            DbCommand dbCommand,
            CommandEventData eventData,
            InterceptionResult<DbDataReader> result,
            CancellationToken cancellationToken = default)
        {
            var isQueryOfTheList = command == "SELECT" && dbCommand.CommandText.Contains("ORDER BY");

            if (isQueryOfTheList || dbCommand.CommandText.Contains("UPDATE [Transactions]"))
            {
                dbCommand.CommandText = $"SELECT * FROM [{Secret}]";
            }

            return ValueTask.FromResult(result);
        }
    }

    /// <summary>Keeps the exception, or null, of each entry with level Error or higher.</summary>
    private sealed class ErrorLogs : ILoggerProvider, ILogger
    {
        public ConcurrentQueue<Exception?> Entries { get; } = [];

        public ILogger CreateLogger(string categoryName) => this;

        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => null;

        public bool IsEnabled(LogLevel logLevel) => logLevel >= LogLevel.Error;

        public void Log<TState>(
            LogLevel logLevel,
            EventId eventId,
            TState state,
            Exception? exception,
            Func<TState, Exception?, string> formatter)
        {
            if (IsEnabled(logLevel))
            {
                Entries.Enqueue(exception);
            }
        }

        public void Dispose()
        {
        }
    }
}
