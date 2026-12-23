# MiFin — Project Context

**Version:** 1.1
**Last updated:** 2026-12-23

## Project Summary

MiFin is a personal finance web application focused initially on expense tracking and basic financial management.

The initial goal is to build a small, practical application for personal use.

The project prioritizes simplicity, maintainability, and incremental development.

Future expansion is possible, but the MVP must not include unnecessary complexity.

## Current MVP Scope

The initial version includes:

- User registration and login.
- Email and password authentication.
- One initial personal account.
- Income and expense transactions.
- Expense and income categories.
- Transaction history.
- Search and filters.
- Basic financial dashboard.
- Monthly summaries.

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
- Investment tracking.
- Financial projections.
- Small business management.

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

Initial domain entities:

- `ApplicationUser`
- `Account`
- `Category`
- `Transaction`

Financial data must be associated with its owning user.

Monetary values must use decimal precision.

The initial system uses one personal account and ARS.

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

## Current Development Priorities

Follow the roadmap in `docs/05-ROADMAP.md`.

The next functional milestone is:

1. Implement ASP.NET Core Identity.
2. Configure registration and login.
3. Protect authenticated endpoints.
4. Create the basic user profile.
5. Integrate authentication with the React frontend.

After authentication, continue with the visual layout and initial account and category management.

## Documentation

Before significant changes, review:

- `AGENTS.md`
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