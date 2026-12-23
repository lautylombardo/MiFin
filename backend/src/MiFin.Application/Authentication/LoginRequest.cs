using System.ComponentModel.DataAnnotations;

namespace MiFin.Application.Authentication;

public record LoginRequest(
    [Required] string Email,
    [Required] string Password);
