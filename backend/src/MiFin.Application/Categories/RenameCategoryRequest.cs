namespace MiFin.Application.Categories;

/// <summary>Only the name can change (BR-017).</summary>
public record RenameCategoryRequest([CategoryName] string Name);
