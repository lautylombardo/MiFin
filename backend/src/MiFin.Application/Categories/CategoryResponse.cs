using MiFin.Domain.Transactions;

namespace MiFin.Application.Categories;

public record CategoryResponse(Guid Id, string Name, TransactionType Type, bool IsActive);
