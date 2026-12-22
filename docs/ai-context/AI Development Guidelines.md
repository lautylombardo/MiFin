# **AGENTS.md**

## **Project Overview**

MiFin is a personal finance web application.

The initial scope includes:

* Financial accounts.  
* Income and expense transactions.  
* Categories.  
* Transaction history and filters.  
* Financial dashboard.  
* Basic monthly reports.

The project may evolve into a broader financial management platform, but development must prioritize the current requirements.

## **Documentation First**

Before implementing a feature:

1. Read `docs/01-PROJECT-OVERVIEW.md`.  
2. Review `docs/02-REQUIREMENTS.md`.  
3. Review `docs/03-ARCHITECTURE.md`.  
4. Review `docs/04-DATABASE-DESIGN.md` when database changes are involved.  
5. Review relevant decisions in `docs/06-DECISIONS.md`.

Do not assume that a future feature is part of the current scope.

## **Architecture Rules**

The backend follows Clean Architecture.

Projects:

* `PersonalFinance.Api`  
* `PersonalFinance.Application`  
* `PersonalFinance.Domain`  
* `PersonalFinance.Infrastructure`

Dependency rules:

* Domain must not depend on other application layers.  
* Application may depend on Domain.  
* Infrastructure implements interfaces defined by inner layers.  
* Api is responsible for HTTP presentation and dependency configuration.

Business rules must not be implemented inside API controllers.

Do not introduce unnecessary architectural patterns or abstractions.

## **Backend Guidelines**

* Use C\# and .NET 10\.  
* Use ASP.NET Core Web API.  
* Use Entity Framework Core for persistence.  
* Use SQL Server as the initial database.  
* Use asynchronous methods for I/O operations.  
* Validate incoming data.  
* Handle errors consistently.  
* Use decimal types for monetary values.  
* Keep business rules in the appropriate domain or application layer.  
* Keep database-specific implementation details in Infrastructure.

## **Frontend Guidelines**

* Use React and TypeScript.  
* Use Vite as the build tool.  
* Use Material UI for UI components.  
* Use TanStack Query for server state.  
* Use React Hook Form for forms.  
* Use Zod for schema validation.  
* Use Recharts for charts when needed.

Keep components focused and reusable.

Avoid placing API calls and business logic directly inside large UI components.

## **Naming Conventions**

Use English for:

* Classes.  
* Methods.  
* Properties.  
* Variables.  
* Database objects.  
* API endpoints.  
* Files and folders.

Use descriptive names.

Avoid unnecessary abbreviations.

Follow the existing naming conventions in the repository before introducing new ones.

## **Testing Guidelines**

Backend:

* Use xUnit.  
* Test business rules and important application use cases.  
* Add integration tests for relevant API and persistence behavior.

Frontend:

* Use Vitest.  
* Use React Testing Library.  
* Test observable behavior rather than implementation details.

Do not claim that tests passed unless they were actually executed.

## **Dependencies**

Before adding a new library:

1. Explain why it is needed.  
2. Check whether an existing dependency already solves the problem.  
3. Prefer established and maintained libraries.  
4. Avoid adding dependencies for trivial functionality.

Do not introduce technologies simply because they are common in larger systems.

## **Database Changes**

* Use Entity Framework Core migrations.  
* Review relationships and constraints.  
* Preserve historical data where required.  
* Never change database structure without understanding its impact.  
* Do not store monetary values using float or double.

## **Security**

* Never hardcode secrets.  
* Use environment variables or appropriate secret management.  
* Do not expose sensitive information in API responses or logs.  
* Validate and sanitize user input.  
* Do not assume that client-side validation replaces backend validation.

## **Documentation Maintenance**

When a feature changes the system:

* Update its requirements if necessary.  
* Update architecture documentation if necessary.  
* Update database documentation if the schema changes.  
* Record significant technical decisions.  
* Keep `PROJECT-CONTEXT.md` concise and current.

Do not duplicate large sections of documentation unnecessarily.

## **AI Collaboration Rules**

* Explain important implementation decisions.  
* Prefer guided explanations over silently generating large amounts of code.  
* When possible, work in small, verifiable steps.  
* Identify assumptions before implementing ambiguous requirements.  
* Ask for clarification when a missing decision materially affects the implementation.  
* Explain trade-offs when proposing a different approach.  
* Do not modify unrelated files.  
* Do not claim that a feature is complete without checking its relevant acceptance criteria and tests.

## **General Principle**

Build the simplest maintainable solution that satisfies the current requirements.

Do not implement hypothetical future requirements unless explicitly requested.

