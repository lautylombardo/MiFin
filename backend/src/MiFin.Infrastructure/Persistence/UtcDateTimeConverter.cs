using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace MiFin.Infrastructure.Persistence;

/// <summary>SQL Server's datetime2 does not keep the time zone, so values are marked as UTC when read (DEC-034).</summary>
public class UtcDateTimeConverter() : ValueConverter<DateTime, DateTime>(
    value => value,
    value => DateTime.SpecifyKind(value, DateTimeKind.Utc));
