namespace MiFin.Domain.Transactions;

/// <summary>The values are stored in the database, so they must not change.</summary>
public enum TransactionType
{
    Income = 1,
    Expense = 2
}
