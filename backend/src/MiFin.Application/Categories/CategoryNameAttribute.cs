using System.ComponentModel.DataAnnotations;
using MiFin.Domain.Categories;

namespace MiFin.Application.Categories;

/// <summary>Also rejects a missing name, so Required is not needed.</summary>
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Parameter)]
public class CategoryNameAttribute : ValidationAttribute
{
    public CategoryNameAttribute()
        : base($"The name is required and must have at most {Category.NameMaxLength} characters.")
    {
    }

    public override bool IsValid(object? value) => Category.IsValidName(value as string);
}
