# AGENTS.md

## Project Overview

MiFin is a personal finance web application focused initially on expense tracking and basic financial management.

The MVP is designed for personal use and prioritizes:

- User registration and authentication.
- A single personal account per user, created automatically at registration.
- Income and expense tracking in ARS.
- Income and expense categories.
- Transaction history, description search, and filters.
- Basic financial dashboard.
- Monthly summaries.

The project should remain small and maintainable during its initial development.

Future expansion is possible, but hypothetical requirements must not increase the complexity of the MVP.

### Out of Scope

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

## Documentation First

Before implementing a feature, review the relevant documentation:

1. `docs/01-PROYECTO.md`
2. `docs/02-REQUERIMIENTOS.md`
3. `docs/03-ARQUITECTURA.md`
4. `docs/04-DISEÑO-BASE-DE-DATOS.md` when database changes are involved. It is the approved schema design.
5. `docs/05-ROADMAP.md`
6. `docs/06-DECISIONES-TECNICAS.md`
7. `docs/ai-context/PROJECT-CONTEXT.md` for the current state and next milestone.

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
- Use ASP.NET Core Identity with cookie authentication. Do not add JWT or bearer tokens.
- Define the authentication service contract in Application and implement it in Infrastructure.
- Use Entity Framework Core for persistence.
- Use SQL Server as the initial database.
- Use asynchronous methods for I/O operations.
- Validate incoming data.
- Handle errors consistently.
- Use decimal types for monetary values.
- Use `DateOnly` for transaction dates and UTC for technical timestamps.
- Keep business rules in the appropriate domain or application layer.
- Keep database-specific implementation details in Infrastructure.
- Use dependency injection.
- Keep API endpoints focused on HTTP concerns.

Do not introduce CQRS, MediatR, Redis, event sourcing, or messaging infrastructure unless a concrete requirement justifies them.

## Frontend Guidelines

- Use React and TypeScript.
- Use Vite as the build tool.
- Use Material UI for UI components.
- Use React Router for navigation.
- Use TanStack Query for server state.
- Use React Hook Form for forms.
- Use Zod for schema validation.
- Use Recharts for charts when needed.

Keep components focused and reusable.

Avoid placing API calls and business logic directly inside large UI components.

Keep API communication separate from presentation components.

Send every API request through `apiClient`, which handles the CSRF token. Do not call `fetch` elsewhere.

## Naming Conventions

Use English for:

- Classes.
- Methods.
- Properties.
- Variables.
- Database objects.
- API endpoints.
- Code files and folders.

Write project documentation in Spanish, except this file and `PROJECT-CONTEXT.md`.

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
- Do not edit migrations that have already been applied. `InitialIdentity` must remain intact.
- Check that new migrations do not recreate or alter the Identity tables.
- Preserve historical data where required.
- Never change database structure without understanding its impact.
- Do not store monetary values using float or double.
- Associate financial data with its owning user.
- Validate ownership when accessing related records.

Key rules:

- Create the user and their account in one database transaction. Issue the authentication cookie only after it commits.
- Calculate the current balance; never store it.
- Keep the composite foreign keys that tie transactions to accounts and categories of the same user, and to categories of the same type.
- Deactivate categories instead of deleting them. Delete transactions physically.

## Security

- Never hardcode, commit, or print secrets.
- Use environment variables or appropriate secret management.
- Do not expose sensitive information in API responses or logs.
- Validate incoming data on the backend.
- Do not assume that client-side validation replaces backend validation.
- Protect endpoints that require authentication.
- Keep the frontend and the API on the same origin. Do not enable CORS.
- Keep CSRF validation enabled for every request that is not read-only.
- Ensure users can only access their own financial data.
- Take the owner from the authenticated user, never from the request.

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

### Learning Comments

Learning comments help the developer understand new code while reviewing it. They are written in Spanish and are never committed. Permanent comments are written in English, which tells both kinds apart.

- Add them to every new feature, method, and calculation. Explain why it exists and how the non-obvious parts work.
- For reusable code, such as components, hooks, and calculations, also say where it is used now and, if the roadmap includes it, where it will be used.
- Before every commit, remove all the Spanish comments without being asked, and run the relevant tests, build, and lint again.
- Write in English, and keep, the comments that the code needs permanently: constraints, non-obvious decisions, and references such as `DEC-040` or `BR-011`.
- Do not remove comments that were already committed.

### Commits

- The developer makes every commit manually. Never run `git commit` or `git push`.
- When a part of the development is finished and needs a commit, say so and include a brief description of it: what it contains, its files, and a suggested message. The developer decides whether to make it.
- If the developer decides to make it, remove the learning comments, run the checks again, and give the commands to run.
- When a feature changes both the backend and the frontend, commit them separately: first the backend, then the frontend.
- Each commit must build and pass its tests without the following ones.
- Include each documentation change in the commit it describes. Update the README, roadmap, and `PROJECT-CONTEXT.md` in the commit that completes the feature.
- Commit changes unrelated to the feature separately.

## General Principle

Build the simplest maintainable solution that satisfies the current requirements.

Prioritize the personal finance MVP.

Keep future scalability in mind without implementing hypothetical future requirements.
