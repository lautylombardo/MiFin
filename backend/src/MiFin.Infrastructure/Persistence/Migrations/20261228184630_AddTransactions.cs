using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MiFin.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddTransactions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Transactions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    AccountId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Type = table.Column<int>(type: "int", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", precision: 18, scale: 2, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: true),
                    TransactionDate = table.Column<DateOnly>(type: "date", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Transactions", x => x.Id);
                    table.CheckConstraint("CK_Transactions_Amount", "[Amount] > 0");
                    table.CheckConstraint("CK_Transactions_Type", "[Type] IN (1, 2)");
                    table.ForeignKey(
                        name: "FK_Transactions_Accounts_AccountId_UserId",
                        columns: x => new { x.AccountId, x.UserId },
                        principalTable: "Accounts",
                        principalColumns: new[] { "Id", "UserId" });
                    table.ForeignKey(
                        name: "FK_Transactions_Categories_CategoryId_UserId_Type",
                        columns: x => new { x.CategoryId, x.UserId, x.Type },
                        principalTable: "Categories",
                        principalColumns: new[] { "Id", "UserId", "Type" });
                });

            migrationBuilder.CreateIndex(
                name: "IX_Transactions_AccountId_UserId",
                table: "Transactions",
                columns: new[] { "AccountId", "UserId" });

            migrationBuilder.CreateIndex(
                name: "IX_Transactions_CategoryId_UserId_Type",
                table: "Transactions",
                columns: new[] { "CategoryId", "UserId", "Type" });

            migrationBuilder.CreateIndex(
                name: "IX_Transactions_UserId_TransactionDate_CreatedAt",
                table: "Transactions",
                columns: new[] { "UserId", "TransactionDate", "CreatedAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Transactions");
        }
    }
}
