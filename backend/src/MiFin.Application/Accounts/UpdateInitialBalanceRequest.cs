using System.ComponentModel.DataAnnotations;
using MiFin.Domain.Accounts;
using MiFin.Domain.Common;

namespace MiFin.Application.Accounts;

/// <param name="InitialBalance">Nullable so that a missing value is rejected instead of becoming 0.</param>
public record UpdateInitialBalanceRequest([Required] decimal? InitialBalance) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (InitialBalance is { } value && !Account.IsValidInitialBalance(value))
        {
            yield return new ValidationResult(
                $"The initial balance must have at most two decimals and be between "
                + $"-{Money.MaxValue} and {Money.MaxValue}.",
                [nameof(InitialBalance)]);
        }
    }
}
