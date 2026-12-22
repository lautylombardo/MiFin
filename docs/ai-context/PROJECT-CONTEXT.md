# **MiFin — Project Context**

**Version:** 1.0  
**Last updated:** 2026-12-22

## **Project Summary**

MiFin is a web application initially designed to manage personal finances.

The goal is to build a practical tool to track income, expenses, financial accounts, categories, balances, and monthly reports.

The application must be useful from its first version while allowing gradual expansion.

## **Current Scope**

The MVP includes:

* Accounts management.  
* Income and expense transactions.  
* Categories.  
* Transaction history.  
* Search and filters.  
* Financial dashboard.  
* Basic monthly reports.

Do not implement future features unless explicitly requested.

## **Long-Term Vision**

The project may eventually support:

* Budgets.  
* Savings goals.  
* Investments.  
* Multiple currencies.  
* Financial projections.  
* Multiple users.  
* Small business financial management.  
* Customers and suppliers.  
* Payables and receivables.

These features are not part of the initial MVP.

## **Technology Stack**

### **Backend**

* C\#  
* .NET 10  
* ASP.NET Core Web API  
* Entity Framework Core  
* SQL Server  
* Clean Architecture

### **Frontend**

* React  
* TypeScript  
* Vite  
* Material UI  
* TanStack Query  
* React Hook Form  
* Zod  
* Recharts

### **Testing and Infrastructure**

* xUnit  
* Vitest  
* React Testing Library  
* Docker  
* Docker Compose  
* GitHub Actions  
* OpenAPI

## **Architecture**

The backend uses four projects:

* Api  
* Application  
* Domain  
* Infrastructure

The application starts as a modular monolith.

The frontend communicates with the backend through a REST API.

SQL Server is the initial persistence layer.

## **Main Domain Entities**

* Account  
* Category  
* Transaction

An Account has many Transactions.

A Category may be associated with many Transactions.

A Transaction belongs to one Account and may have one Category.

Transactions represent either income or expenses.

Monetary amounts must use decimal precision.

## **Development Principles**

* Follow Clean Architecture.  
* Keep business logic out of API controllers.  
* Keep Domain independent from infrastructure.  
* Prefer simple solutions.  
* Avoid unnecessary abstractions.  
* Write tests for important behavior.  
* Use English for code identifiers.  
* Keep documentation updated.  
* Do not implement hypothetical future requirements.

## **Important Technical Decisions**

* Clean Architecture for backend organization.  
* SQL Server as the initial database.  
* React and TypeScript for frontend.  
* Modular monolith instead of microservices.  
* Docker for local development.  
* Automated testing from the beginning.  
* Avoid premature complexity such as CQRS, MediatR, Redis, and microservices.

## **Documentation**

Before making significant changes, review:

* `docs/01-PROJECT-OVERVIEW.md`  
* `docs/02-REQUIREMENTS.md`  
* `docs/03-ARCHITECTURE.md`  
* `docs/04-DATABASE-DESIGN.md`  
* `docs/05-ROADMAP.md`  
* `docs/06-DECISIONS.md`  
* `AGENTS.md`

## **Collaboration Expectations**

Work incrementally.

Explain important decisions and trade-offs.

Do not silently introduce new technologies.

Ask for clarification when a requirement is ambiguous and the ambiguity affects implementation.

Do not claim that tests passed unless they were executed.

The goal is to help build the project while also helping the developer understand the technologies and implementation decisions.

