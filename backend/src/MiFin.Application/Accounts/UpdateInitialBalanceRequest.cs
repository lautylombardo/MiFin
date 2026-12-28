using System.ComponentModel.DataAnnotations;
using MiFin.Domain.Accounts;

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
                + $"-{Account.MaxInitialBalance} and {Account.MaxInitialBalance}.",
                [nameof(InitialBalance)]);
        }
    }
}
