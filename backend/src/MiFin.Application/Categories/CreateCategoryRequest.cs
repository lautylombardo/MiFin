using System.ComponentModel.DataAnnotations;
using MiFin.Domain.Transactions;

namespace MiFin.Application.Categories;

/// <param name="Type">Nullable so that a missing value is rejected.</param>
public record CreateCategoryRequest(
    [CategoryName] string Name,
    [Required, EnumDataType(typeof(TransactionType))] TransactionType? Type);
