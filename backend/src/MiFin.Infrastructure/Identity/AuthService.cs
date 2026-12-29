using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using MiFin.Application.Authentication;
using MiFin.Domain.Accounts;
using MiFin.Infrastructure.Persistence;

namespace MiFin.Infrastructure.Identity;

public class AuthService(
    MiFinDbContext dbContext,
    UserManager<ApplicationUser> userManager,
    SignInManager<ApplicationUser> signInManager) : IAuthService
{
    // The email is also the user name, and the index of the email itself is not unique.
    private const string EmailUniqueIndex = "UserNameIndex";

    public async Task<RegisterResult> RegisterAsync(RegisterRequest request)
    {
        // Identity requires a user name; the email is the only credential (DEC-012).
        var user = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email
        };

        // UserManager shares this DbContext, so the user and the account are saved
        // together or not at all (BR-011). Leaving without committing rolls back.
        await using var transaction = await dbContext.Database.BeginTransactionAsync();

        IdentityResult result;

        try
        {
            result = await userManager.CreateAsync(user, request.Password);
        }
        catch (DbUpdateException exception) when (exception.IsUniqueIndexViolation(EmailUniqueIndex))
        {
            // Another request registered the email after Identity checked it.
            return new RegisterResult(RegisterStatus.EmailAlreadyRegistered);
        }

        if (result.Succeeded)
        {
            dbContext.Accounts.Add(new Account(user.Id));
            await dbContext.SaveChangesAsync();
            await transaction.CommitAsync();

            // Session cookie: it is discarded when the browser closes.
            await signInManager.SignInAsync(user, isPersistent: false);

            return new RegisterResult(
                RegisterStatus.Succeeded,
                User: new UserResponse(user.Id, request.Email));
        }

        if (result.Errors.Any(error => error.Code
                is nameof(IdentityErrorDescriber.DuplicateEmail)
                or nameof(IdentityErrorDescriber.DuplicateUserName)))
        {
            return new RegisterResult(RegisterStatus.EmailAlreadyRegistered);
        }

        // Everything that is not a password rule comes from the email.
        var errors = result.Errors
            .GroupBy(error => error.Code.StartsWith("Password", StringComparison.Ordinal)
                ? nameof(RegisterRequest.Password)
                : nameof(RegisterRequest.Email))
            .ToDictionary(
                group => group.Key,
                group => group.Select(error => error.Description).ToArray());

        return new RegisterResult(RegisterStatus.Invalid, Errors: errors);
    }

    public async Task<UserResponse?> LoginAsync(LoginRequest request)
    {
        var user = await userManager.FindByEmailAsync(request.Email);

        if (user is null)
        {
            return null;
        }

        // Also fails while the user is locked out, even with the right password.
        var result = await signInManager.PasswordSignInAsync(
            user,
            request.Password,
            isPersistent: false,
            lockoutOnFailure: true);

        return result.Succeeded ? new UserResponse(user.Id, user.Email!) : null;
    }

    public Task LogoutAsync() => signInManager.SignOutAsync();
}
