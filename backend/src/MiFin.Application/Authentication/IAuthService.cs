namespace MiFin.Application.Authentication;

public interface IAuthService
{
    Task<RegisterResult> RegisterAsync(RegisterRequest request);
}
