namespace MiFin.Application.Accounts;

/// <param name="CurrentBalance">Calculated on each request, never stored (DEC-021).</param>
public record AccountResponse(string Name, decimal InitialBalance, decimal CurrentBalance);
