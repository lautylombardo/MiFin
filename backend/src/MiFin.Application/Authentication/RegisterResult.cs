namespace MiFin.Application.Authentication;

public enum RegisterStatus
{
    Succeeded,
    EmailAlreadyRegistered,
    Invalid
}

/// <param name="User">Set only when the registration succeeded.</param>
/// <param name="Errors">Messages grouped by request field. Set only when the data is invalid.</param>
public record RegisterResult(
    RegisterStatus Status,
    UserResponse? User = null,
    IDictionary<string, string[]>? Errors = null);
