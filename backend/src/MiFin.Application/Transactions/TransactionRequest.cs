using System.ComponentModel.DataAnnotations;
using MiFin.Domain.Common;
using MiFin.Domain.Transactions;

namespace MiFin.Application.Transactions;

/// <summary>
/// All the data that the user can edit. The owner and the account are never part of it.
/// Required values are nullable so that a missing one is rejected.
/// </summary>
/// <param name="CategoryId">Without a value, the transaction has no category.</param>
public record TransactionRequest(
    [Required, EnumDataType(typeof(TransactionType))] TransactionType? Type,
    [Required] decimal? Amount,
    [Required] DateOnly? TransactionDate,
    Guid? CategoryId,
    string? Description) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Amount is { } amount && !Transaction.IsValidAmount(amount))
        {
            yield return new ValidationResult(
                $"The amount must be greater than 0, have at most two decimals and not exceed {Money.MaxValue}.",
                [nameof(Amount)]);
        }

        if (!Transaction.IsValidDescription(Description))
        {
            yield return new ValidationResult(
                $"The description must have at most {Transaction.DescriptionMaxLength} characters.",
                [nameof(Description)]);
        }
    }
}
