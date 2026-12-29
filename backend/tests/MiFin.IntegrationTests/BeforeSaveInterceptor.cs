using Microsoft.EntityFrameworkCore.Diagnostics;

namespace MiFin.IntegrationTests;

/// <summary>Runs an action just before each save, to reproduce simultaneous requests reliably.</summary>
public class BeforeSaveInterceptor(Func<Task> action) : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken cancellationToken = default)
    {
        await action();
        return result;
    }
}
