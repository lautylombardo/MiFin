namespace MiFin.Application.Authentication;

public interface IAuthService
{
    Task<RegisterResult> RegisterAsync(RegisterRequest request);

    /// <returns>The user, or null if the login failed. The reason is not exposed on purpose.</returns>
    Task<UserResponse?> LoginAsync(LoginRequest request);

    Task LogoutAsync();
}
