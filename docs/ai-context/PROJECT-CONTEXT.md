# MiFin — Project Context

**Version:** 1.18
**Last updated:** 2026-12-29

## Project Summary

MiFin is a personal finance web application focused initially on expense tracking and basic financial management.

The initial goal is to build a small, practical application for personal use.

The project prioritizes simplicity, maintainability, and incremental development.

Future expansion is possible, but the MVP must not include unnecessary complexity.

## Current MVP Scope

The initial version includes:

- User registration and login.
- Email and password authentication, with cookie sessions.
- A single personal account per user, created automatically at registration.
- Income and expense transactions.
- Expense and income categories.
- Transaction history.
- Search by description, and filters by date range, category, and type.
- Basic financial dashboard.
- Monthly summaries.
- Charts for income and expense evolution, and expenses by category.

Initial currency: ARS.

The main priority is expense tracking.

## Out of Scope

Do not implement these features during the MVP unless explicitly requested:

- Multiple accounts.
- Transfers between accounts.
- Multiple currencies.
- Budgets.
- Savings goals.
- Recurring transactions.
- Report export.
- Investment tracking.
- Financial projections.
- Small business management.
- Two-factor authentication, external login providers, and password recovery.

## Technology Stack

### Backend

- C#
- .NET 10
- ASP.NET Core Web API
- ASP.NET Core Identity
- Entity Framework Core 10
- SQL Server 2022
- Clean Architecture

### Frontend

- React
- TypeScript
- Vite
- Material UI
- React Router
- TanStack Query
- React Hook Form
- Zod
- Recharts

### Testing and Infrastructure

- xUnit
- Vitest
- React Testing Library
- Docker
- Docker Compose
- GitHub Actions
- OpenAPI

## Backend Structure

The solution is located in `backend/`.

Projects:

- `MiFin.Api`
- `MiFin.Application`
- `MiFin.Domain`
- `MiFin.Infrastructure`

Tests:

- `MiFin.UnitTests`
- `MiFin.IntegrationTests`

The backend follows Clean Architecture and starts as a modular monolith.

## Frontend Structure

The frontend is located in `frontend/`.

The application uses React and TypeScript with Vite.

The frontend communicates with the backend through a REST API.

## Database

- SQL Server 2022.
- Database name: `MiFinDb`.
- Entity Framework Core 10.
- Migrations managed through EF Core.

Existing tables: ASP.NET Core Identity, `Accounts`, `Categories`, and `Transactions`.

Existing domain entities:

- `Account`
- `Category`
- `Transaction`

`ApplicationUser` extends `IdentityUser` and lives in Infrastructure, not in Domain.

Financial data must be associated with its owning user.

Monetary values must use decimal precision.

The approved schema is defined in `docs/04-DISEÑO-BASE-DE-DATOS.md`.

## Development Principles

- Work incrementally.
- Implement features vertically across backend and frontend.
- Explain important technical decisions.
- Keep business logic out of API endpoints.
- Keep Domain independent from Infrastructure.
- Prefer simple solutions.
- Avoid unnecessary abstractions and dependencies.
- Write tests for important behavior.
- Use English for code identifiers.
- Keep documentation in Spanish, except AI guidance and project context.
- Do not implement hypothetical future requirements.

## Current State

Phases 1 (project setup), 2 (authentication, user, and personal account), 3 (visual structure and navigation), 4 (personal account and categories), 5 (transactions), and 6 (search and filters) are complete. Phase 7 (dashboard and summaries) is in progress: the comparison with the previous period and the largest expenses are missing.

Done:

- ASP.NET Core Identity configured with cookie authentication.
- `InitialIdentity`, `AddAccounts`, `AddCategories`, and `AddTransactions` migrations created and applied to the development database.
- Registration. `POST /api/auth/register` creates the user and their personal account in one database transaction, and issues the session cookie only after it commits. Every user has an account (BR-011), including those registered before accounts existed.
- Login. `POST /api/auth/login` locks the user for 5 minutes after 5 failed attempts, and returns the same 401 for every rejected login (DEC-038).
- Current user. `GET /api/auth/me` requires a session and returns the id and email from the session claims.
- Logout. `POST /api/auth/logout` deletes the session cookie and always returns 204 (DEC-039).
- CSRF protection. Every request that is not read-only needs the `X-CSRF-TOKEN` header, with a token from `GET /api/auth/csrf-token` (DEC-040).
- Same origin for the frontend and the API, through the Vite proxy in development. CORS is not enabled (DEC-032).
- Integration tests for all the authentication endpoints, CSRF protection, registration rollback, the one-account-per-user constraint, and the `AddAccounts` migration.
- Swagger UI at `/swagger`, in development only.
- Frontend base: Material UI theme, TanStack Query, React Router, and a central API client that sends and renews the CSRF token, with Vitest tests.
- Authentication in the frontend: registration and login forms, private routes, logout, and session expiration (DEC-041).
- Main layout in `frontend/src/layout/`: header with the app name and logout, and sidebar navigation that becomes a menu on small screens (DEC-023).
- Routes for the main sections.
- Personal account. `GET /api/account` returns the name, the initial balance, and the current balance, which SQL Server calculates on each request (DEC-021, BR-016), and `PUT /api/account/initial-balance` changes the balance. The account page shows both balances, explains that future transactions count, and edits the initial one. The name cannot be changed (FR-009).
- Categories API. `/api/categories` lists, creates, renames, deactivates, and reactivates categories. A repeated name returns 409 with the existing category, also for simultaneous requests (DEC-019). New users start without categories.
- Categories page. It lists income and expense categories, and creates, renames, deactivates, and reactivates them. When a new name belongs to an inactive category, it offers to reactivate it.
- `Transaction` entity and table. The type of a transaction can change (BR-020). Composite foreign keys reject accounts and categories of another user, and categories of another type (DEC-035).
- Transactions API. `/api/transactions` lists, returns, creates, replaces, and deletes transactions. The list is complete, without pages, and sorted by date and creation, newest first. A category that cannot be used returns the same 400 for every reason. A transaction can keep its inactive category (BR-013).
- Transactions page. A single list, sorted in the browser by date or by amount without sign, with one dialog to create and edit, and a confirmation to delete. There is no detail view (FR-021, DEC-024). Every change refreshes the list and the account balance.
- Search and filters. They run in the browser, because the API returns the full list. The search covers only the description and ignores case and accents (DEC-037). The panel filters by type, category (including inactive ones and "no category"), and date range.
- Summary API. `GET /api/summary` accepts `period=Month` or `Year` with `date`, or `period=Range` with `from` and `to`. It returns the income, expenses, and balance, the expenses by category, the comparison with the previous period, and the evolution, whose unit (day, month, or year) depends on the period. It requires `today`, because a period in progress is compared with the same stretch of the previous one. `SummaryRange` holds those rules. SQL Server calculates the daily totals. The balance of the period excludes the initial balance, and the current balance comes from `/api/account` (DEC-042).
- Dashboard, on the home page. It shows the current balance, and for the selected period (a range of dates, a month, or a year) its income, expenses, and balance, the expenses by category, and a Recharts chart of the evolution with a hidden table for screen readers. It also shows the user's email (FR-004).

Known limitations:

- Two simultaneous registrations with the same email do not duplicate data, but the second may return 500 instead of 409. To be addressed with global error handling.
- If a transaction is deleted while an update is being saved, the update may return 500 instead of 404. No data is damaged. To be addressed with global error handling.
- Logout deletes the browser cookie but does not revoke copies of it. Accepted for the MVP.
- `/me` reads the email from the session. If email editing is added, the session must be refreshed after a change.

## Next Milestone

Phase 7, dashboard and summaries:

1. Compare the period with the previous one, and show which categories changed. A period in progress is compared with the same stretch of the previous one.
2. Show the largest expenses of the period.

Then, phase 8, quality and automation:

1. Add global error handling, which also solves the known limitations about simultaneous requests.
2. Run the build and the tests with GitHub Actions.
3. Review the test coverage, security, and deployment configuration.

Recharts increases the initial download. Loading the dashboard on demand can be evaluated in this phase.

Add reusable visual components only when a feature needs them.

Follow the full roadmap in `docs/05-ROADMAP.md`.

## Documentation

Before significant changes, review:

- `AGENTS.md` (repository root)
- `docs/01-PROYECTO.md`
- `docs/02-REQUERIMIENTOS.md`
- `docs/03-ARQUITECTURA.md`
- `docs/04-DISEÑO-BASE-DE-DATOS.md`
- `docs/05-ROADMAP.md`
- `docs/06-DECISIONES-TECNICAS.md`

## Collaboration Expectations

Help build the project through small, verifiable steps.

Explain technologies and implementation decisions instead of silently generating large amounts of code.

Do not introduce new dependencies or architectural patterns without explaining their purpose.

Do not claim that tests passed unless they were executed.

The goal is to build a useful personal finance application while helping the developer understand the implementation.
