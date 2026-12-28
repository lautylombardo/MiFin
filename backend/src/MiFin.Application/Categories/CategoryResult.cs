namespace MiFin.Application.Categories;

public enum CategoryStatus
{
    Succeeded,
    NotFound,
    NameTaken
}

/// <param name="Category">Set only when the operation succeeded.</param>
/// <param name="ExistingCategory">
/// The category that already has the name. It can be null if it changed in the meantime.
/// </param>
public record CategoryResult(
    CategoryStatus Status,
    CategoryResponse? Category = null,
    CategoryResponse? ExistingCategory = null);
