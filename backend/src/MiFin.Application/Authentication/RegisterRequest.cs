using System.ComponentModel.DataAnnotations;

namespace MiFin.Application.Authentication;

public record RegisterRequest(
    [Required, EmailAddress, StringLength(256)] string Email,
    [Required] string Password);
