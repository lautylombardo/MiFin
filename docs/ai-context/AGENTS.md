# AGENTS.md

## Project Overview

MiFin is a personal finance web application focused initially on expense tracking and basic financial management.

The MVP is designed for personal use and prioritizes:

- User registration and authentication.
- One initial personal account.
- Income and expense tracking.
- Expense categories.
- Transaction history and filters.
- Basic financial dashboard.
- Monthly summaries.

The project should remain small and maintainable during its initial development.

Future expansion is possible, but hypothetical requirements must not increase the complexity of the MVP.

## Documentation First

Before implementing a feature, review the relevant documentation:

1. `docs/01-PROYECTO.md`
2. `docs/02-REQUERIMIENTOS.md`
3. `docs/03-ARQUITECTURA.md`
4. `docs/04-DISEÑO-BASE-DE-DATOS.md` when database changes are involved.
5. `docs/05-ROADMAP.md`
6. `docs/06-DECISIONES-TECNICAS.md`
7. `docs/ai-context/PROJECT-CONTEXT.md`

Do not assume that a future feature is part of the current scope.

## Architecture Rules

The backend follows Clean Architecture.

Projects:

- `MiFin.Api`
- `MiFin.Application`
- `MiFin.Domain`
- `MiFin.Infrastructure`

Dependency rules:

- Domain must not depend on other application layers.
- Application may depend on Domain.
- Infrastructure implements interfaces defined by inner layers.
- Api is responsible for HTTP presentation and dependency configuration.

Business rules must not be implemented inside API endpoints.

Do not introduce unnecessary architectural patterns or abstractions.

The application starts as a modular monolith.

Do not introduce microservices.

## Backend Guidelines

- Use C# and .NET 10.
- Use ASP.NET Core Web API.
- Use ASP.NET Core Identity for authentication.
- Use Entity Framework Core for persistence.
- Use SQL Server as the initial database.
- Use asynchronous methods for I/O operations.
- Validate incoming data.
- Handle errors consistently.
- Use decimal types for monetary values.
- Keep business rules in the appropriate domain or application layer.
- Keep database-specific implementation details in Infrastructure.
- Use dependency injection.
- Keep API endpoints focused on HTTP concerns.

Do not introduce CQRS, MediatR, Redis, event sourcing, or messaging infrastructure unless a concrete requirement justifies them.

## Frontend Guidelines

- Use React and TypeScript.
- Use Vite as the build tool.
- Use Material UI for UI components.
- Use TanStack Query for server state.
- Use React Hook Form for forms.
- Use Zod for schema validation.
- Use Recharts for charts when needed.

Keep components focused and reusable.

Avoid placing API calls and business logic directly inside large UI components.

Keep API communication separate from presentation components.

## Naming Conventions

Use English for:

- Classes.
- Methods.
- Properties.
- Variables.
- Database objects.
- API endpoints.
- Files and folders.

Use descriptive names.

Avoid unnecessary abbreviations.

Follow the existing naming conventions in the repository before introducing new ones.

The product name is `mifin`.

Use `MiFin` for C# namespaces, projects, and identifiers where appropriate.

## Testing Guidelines

Backend:

- Use xUnit.
- Test business rules and important application use cases.
- Add integration tests for relevant API and persistence behavior.

Frontend:

- Use Vitest.
- Use React Testing Library.
- Test observable behavior rather than implementation details.

Do not claim that tests passed unless they were actually executed.

## Dependencies

Before adding a new library:

1. Explain why it is needed.
2. Check whether an existing dependency already solves the problem.
3. Prefer established and maintained libraries.
4. Avoid adding dependencies for trivial functionality.

Do not introduce technologies simply because they are common in larger systems.

## Database Changes

- Use Entity Framework Core migrations.
- Review relationships and constraints.
- Preserve historical data where required.
- Never change database structure without understanding its impact.
- Do not store monetary values using float or double.
- Associate financial data with its owning user.
- Validate ownership when accessing related records.

Do not implement multiple accounts or transfers during the MVP unless explicitly requested.

## Security

- Never hardcode secrets.
- Use environment variables or appropriate secret management.
- Do not expose sensitive information in API responses or logs.
- Validate incoming data on the backend.
- Do not assume that client-side validation replaces backend validation.
- Protect endpoints that require authentication.
- Ensure users can only access their own financial data.

## Documentation Maintenance

When a feature changes the system:

- Update its requirements if necessary.
- Update architecture documentation if necessary.
- Update database documentation if the schema changes.
- Record significant technical decisions.
- Keep `PROJECT-CONTEXT.md` concise and current.
- Keep the roadmap aligned with the actual development state.

Do not duplicate large sections of documentation unnecessarily.

## AI Collaboration Rules

- Explain important implementation decisions.
- Prefer guided explanations over silently generating large amounts of code.
- Work in small, verifiable steps.
- Identify assumptions before implementing ambiguous requirements.
- Ask for clarification when a missing decision materially affects implementation.
- Explain trade-offs when proposing a different approach.
- Do not modify unrelated files.
- Do not claim that a feature is complete without checking its relevant acceptance criteria and tests.
- Do not implement future functionality without explicit approval.
- Explain commands before asking the developer to execute them when they are not self-explanatory.

## General Principle

Build the simplest maintainable solution that satisfies the current requirements.

Prioritize the personal finance MVP.

Keep future scalability in mind without implementing hypothetical future requirements.