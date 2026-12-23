using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using MiFin.Infrastructure.Identity;

namespace MiFin.Infrastructure.Persistence;

public class MiFinDbContext : IdentityDbContext<ApplicationUser>
{
    public MiFinDbContext(DbContextOptions<MiFinDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
    }
}
