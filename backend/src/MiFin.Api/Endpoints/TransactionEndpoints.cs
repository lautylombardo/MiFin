using System.Security.Claims;
using Microsoft.AspNetCore.Http.HttpResults;
using MiFin.Api.Security;
using MiFin.Application.Transactions;

namespace MiFin.Api.Endpoints;

public static class TransactionEndpoints
{
    public static IEndpointRouteBuilder MapTransactionEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/transactions")
            .WithTags("Transactions")
            .RequireAuthorization();

        group.MapGet("/", GetAllAsync)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapGet("/{id:guid}", GetAsync)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapPost("/", CreateAsync)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapPut("/{id:guid}", UpdateAsync)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapDelete("/{id:guid}", DeleteAsync)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static async Task<Ok<IReadOnlyList<TransactionResponse>>> GetAllAsync(
        ClaimsPrincipal user,
        ITransactionService transactionService,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await transactionService.GetAllAsync(user.GetUserId(), cancellationToken));

    private static async Task<Results<Ok<TransactionResponse>, NotFound>> GetAsync(
        Guid id,
        ClaimsPrincipal user,
        ITransactionService transactionService,
        CancellationToken cancellationToken)
    {
        var transaction = await transactionService.GetAsync(user.GetUserId(), id, cancellationToken);

        return transaction is null ? TypedResults.NotFound() : TypedResults.Ok(transaction);
    }

    private static async Task<Results<Created<TransactionResponse>, ValidationProblem>> CreateAsync(
        TransactionRequest request,
        ClaimsPrincipal user,
        ITransactionService transactionService,
        CancellationToken cancellationToken)
    {
        var result = await transactionService.CreateAsync(user.GetUserId(), request, cancellationToken);

        return result.Status == TransactionStatus.Succeeded
            ? TypedResults.Created($"/api/transactions/{result.Transaction!.Id}", result.Transaction)
            : InvalidCategory();
    }

    private static async Task<Results<Ok<TransactionResponse>, NotFound, ValidationProblem>> UpdateAsync(
        Guid id,
        TransactionRequest request,
        ClaimsPrincipal user,
        ITransactionService transactionService,
        CancellationToken cancellationToken)
    {
        var result = await transactionService.UpdateAsync(user.GetUserId(), id, request, cancellationToken);

        return result.Status switch
        {
            TransactionStatus.Succeeded => TypedResults.Ok(result.Transaction),
            TransactionStatus.NotFound => TypedResults.NotFound(),
            _ => InvalidCategory()
        };
    }

    private static async Task<Results<NoContent, NotFound>> DeleteAsync(
        Guid id,
        ClaimsPrincipal user,
        ITransactionService transactionService,
        CancellationToken cancellationToken) =>
        await transactionService.DeleteAsync(user.GetUserId(), id, cancellationToken)
            ? TypedResults.NoContent()
            : TypedResults.NotFound();

    private static ValidationProblem InvalidCategory() => TypedResults.ValidationProblem(
        new Dictionary<string, string[]>
        {
            [nameof(TransactionRequest.CategoryId)] =
                ["The category does not exist, is inactive, or does not match the transaction type."]
        });
}
