using System.Globalization;
using MiFin.Domain.Accounts;

namespace MiFin.UnitTests.Accounts;

public class AccountTests
{
    // Strings, because attributes do not accept decimals.
    [Theory]
    [InlineData("1500.75")]
    [InlineData("0")]
    [InlineData("-200.5")]
    [InlineData("10.000")]
    [InlineData("999999999999.99")]
    [InlineData("-999999999999.99")]
    public void UpdateInitialBalance_WithValidValue_ChangesIt(string text)
    {
        var account = new Account("user");
        var createdAt = account.CreatedAt;
        var value = decimal.Parse(text, CultureInfo.InvariantCulture);

        account.UpdateInitialBalance(value);

        Assert.Equal(value, account.InitialBalance);
        Assert.Equal(createdAt, account.CreatedAt);
        Assert.True(account.UpdatedAt >= createdAt);
    }

    [Theory]
    [InlineData("0.001")]
    [InlineData("-10.999")]
    [InlineData("1000000000000")]
    [InlineData("-1000000000000")]
    public void UpdateInitialBalance_WithInvalidValue_ThrowsAndKeepsThePreviousOne(string text)
    {
        var account = new Account("user");
        account.UpdateInitialBalance(50m);

        Assert.Throws<ArgumentOutOfRangeException>(() =>
            account.UpdateInitialBalance(decimal.Parse(text, CultureInfo.InvariantCulture)));

        Assert.Equal(50m, account.InitialBalance);
    }
}
