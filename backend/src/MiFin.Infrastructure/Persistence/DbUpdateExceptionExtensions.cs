using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace MiFin.Infrastructure.Persistence;

internal static class DbUpdateExceptionExtensions
{
    private const int UniqueIndexViolation = 2601;

    public static bool IsUniqueIndexViolation(this DbUpdateException exception, string indexName) =>
        exception.InnerException is SqlException { Number: UniqueIndexViolation } sqlException
        && sqlException.Message.Contains(indexName, StringComparison.Ordinal);
}
