using System.Security.Claims;
using Microsoft.AspNetCore.Http.HttpResults;
using MiFin.Api.Security;
using MiFin.Application.Categories;

namespace MiFin.Api.Endpoints;

public static class CategoryEndpoints
{
    /// <summary>Lets the frontend tell this conflict apart from others.</summary>
    public const string NameTakenCode = "category_name_taken";

    public static IEndpointRouteBuilder MapCategoryEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/categories")
            .WithTags("Categories")
            .RequireAuthorization();

        group.MapGet("/", GetAllAsync)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapPost("/", CreateAsync)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status409Conflict);

        group.MapPut("/{id:guid}/name", RenameAsync)
            .ProducesValidationProblem()
            .ProducesProblem(StatusCodes.Status401Unauthorized)
            .ProducesProblem(StatusCodes.Status409Conflict);

        group.MapPost("/{id:guid}/deactivate", DeactivateAsync)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        group.MapPost("/{id:guid}/reactivate", ReactivateAsync)
            .ProducesProblem(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static async Task<Ok<IReadOnlyList<CategoryResponse>>> GetAllAsync(
        ClaimsPrincipal user,
        ICategoryService categoryService,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(await categoryService.GetAllAsync(user.GetUserId(), cancellationToken));

    private static async Task<Results<Created<CategoryResponse>, ProblemHttpResult>> CreateAsync(
        CreateCategoryRequest request,
        ClaimsPrincipal user,
        ICategoryService categoryService,
        CancellationToken cancellationToken)
    {
        var result = await categoryService.CreateAsync(
            user.GetUserId(),
            request.Name,
            request.Type!.Value,
            cancellationToken);

        return result.Status == CategoryStatus.Succeeded
            ? TypedResults.Created((string?)null, result.Category)
            : NameTaken(result);
    }

    private static async Task<Results<Ok<CategoryResponse>, NotFound, ProblemHttpResult>> RenameAsync(
        Guid id,
        RenameCategoryRequest request,
        ClaimsPrincipal user,
        ICategoryService categoryService,
        CancellationToken cancellationToken)
    {
        var result = await categoryService.RenameAsync(user.GetUserId(), id, request.Name, cancellationToken);

        return result.Status switch
        {
            CategoryStatus.Succeeded => TypedResults.Ok(result.Category),
            CategoryStatus.NotFound => TypedResults.NotFound(),
            _ => NameTaken(result)
        };
    }

    private static Task<Results<Ok<CategoryResponse>, NotFound>> DeactivateAsync(
        Guid id,
        ClaimsPrincipal user,
        ICategoryService categoryService,
        CancellationToken cancellationToken) =>
        SetActiveAsync(id, false, user, categoryService, cancellationToken);

    private static Task<Results<Ok<CategoryResponse>, NotFound>> ReactivateAsync(
        Guid id,
        ClaimsPrincipal user,
        ICategoryService categoryService,
        CancellationToken cancellationToken) =>
        SetActiveAsync(id, true, user, categoryService, cancellationToken);

    private static async Task<Results<Ok<CategoryResponse>, NotFound>> SetActiveAsync(
        Guid id,
        bool isActive,
        ClaimsPrincipal user,
        ICategoryService categoryService,
        CancellationToken cancellationToken)
    {
        var result = await categoryService.SetActiveAsync(user.GetUserId(), id, isActive, cancellationToken);

        return result.Status == CategoryStatus.Succeeded
            ? TypedResults.Ok(result.Category)
            : TypedResults.NotFound();
    }

    private static ProblemHttpResult NameTaken(CategoryResult result) => TypedResults.Problem(
        title: "There is already a category with that name and type.",
        statusCode: StatusCodes.Status409Conflict,
        extensions: new Dictionary<string, object?>
        {
            ["code"] = NameTakenCode,
            ["existingCategory"] = result.ExistingCategory
        });
}
