# mifin

Aplicación web para administrar finanzas personales.

mifin permitirá registrar ingresos y gastos, clasificarlos por categorías y consultar el saldo, el historial y los resúmenes mensuales. La primera versión contempla una única cuenta personal por usuario y opera en pesos argentinos (ARS).

## Estado del proyecto

En desarrollo. Todavía no hay una versión utilizable.

| Área | Estado |
|---|---|
| Preparación del proyecto (fase 1) | Completada |
| Autenticación, usuario y cuenta personal (fase 2) | Completada |
| Interfaz web (fase 3) | Completada |
| Cuenta personal y categorías (fase 4) | Completada |
| Registro y administración de movimientos (fase 5) | Completada |
| Historial, búsqueda y filtros (fase 6) | Completada |
| Dashboard y resúmenes (fase 7) | En desarrollo |

Funcionalidad disponible en la API:

- **Registro de usuarios** (`POST /api/auth/register`): recibe email y contraseña, crea el usuario junto con su cuenta personal, con saldo inicial 0, e inicia la sesión mediante una cookie. Si falla cualquiera de los pasos de creación, no se guarda nada.
- **Inicio de sesión** (`POST /api/auth/login`): bloquea al usuario durante 5 minutos después de 5 intentos fallidos.
- **Usuario actual** (`GET /api/auth/me`): devuelve el id y el email. Requiere una sesión iniciada.
- **Cierre de sesión** (`POST /api/auth/logout`): elimina la cookie de sesión.
- **Cuenta personal** (`GET /api/account`): devuelve el nombre, el saldo inicial y el saldo actual. Requiere una sesión iniciada.
- **Saldo inicial** (`PUT /api/account/initial-balance`): modifica el saldo inicial, que puede ser negativo. Requiere una sesión iniciada.
- **Categorías** (`/api/categories`): permite crear, consultar, renombrar, desactivar y reactivar categorías de ingresos y gastos. Requiere una sesión iniciada.
- **Movimientos** (`/api/transactions`): permite crear, consultar, modificar y eliminar ingresos y gastos. Requiere una sesión iniciada.
- **Resumen** (`GET /api/summary?period=Month&date=2026-12-01&today=2026-12-29`): devuelve los ingresos, los gastos y el balance de un mes, un año o un rango de fechas, los gastos por categoría, los cinco gastos más grandes, la comparación con el período anterior y la evolución. Requiere una sesión iniciada.

Estas funciones también están disponibles en la interfaz web. La página de inicio muestra el saldo actual y el resumen de un mes, un año o un rango de fechas, con sus gráficos, la comparación con el período anterior y los gastos más grandes. La lista de movimientos se puede ordenar, buscar por descripción y filtrar por tipo, categoría y fechas. El próximo objetivo es mejorar la calidad y automatizar las pruebas.

El plan completo está en el [roadmap](docs/05-ROADMAP.md).

## Tecnologías

- **Backend:** C#, .NET 10, ASP.NET Core Web API, ASP.NET Core Identity, Entity Framework Core 10 y SQL Server 2022, con Clean Architecture.
- **Frontend:** React, TypeScript, Vite, Material UI, React Router, TanStack Query, React Hook Form, Zod y Recharts.
- **Pruebas:** xUnit, Vitest y React Testing Library.
- **Infraestructura:** Docker Compose. GitHub Actions está previsto para la fase 8.

## Estructura del repositorio

```text
mifin/
├── backend/
│   ├── MiFin.slnx
│   ├── src/
│   │   ├── MiFin.Api/
│   │   ├── MiFin.Application/
│   │   ├── MiFin.Domain/
│   │   └── MiFin.Infrastructure/
│   └── tests/
│       ├── MiFin.IntegrationTests/
│       └── MiFin.UnitTests/
├── docs/
│   └── ai-context/
├── frontend/
├── AGENTS.md
├── README.md
├── docker-compose.yml
└── global.json
```

## Requisitos

- SDK de .NET 10.0.405 o una versión 10.0 posterior.
- Node.js 24.
- Docker con Docker Compose.
- Herramienta `dotnet-ef` 10: `dotnet tool install --global dotnet-ef --version 10.0.16`

## Ejecución local

Todos los comandos se ejecutan desde la raíz del repositorio.

### 1. Base de datos

Crear un archivo `.env` en la raíz con una contraseña para SQL Server. Debe tener al menos 8 caracteres y combinar mayúsculas, minúsculas, números o símbolos:

```text
MSSQL_SA_PASSWORD=<contraseña>
```

Iniciar SQL Server:

```bash
docker compose up -d
```

### 2. Backend

Guardar la cadena de conexión en los secretos de usuario, con la misma contraseña:

```bash
dotnet user-secrets set "ConnectionStrings:MiFinConnection" "Server=localhost,1433;Database=MiFinDb;User Id=sa;Password=<contraseña>;Encrypt=True;TrustServerCertificate=True" --project backend/src/MiFin.Api
```

Confiar en el certificado de desarrollo, aplicar las migraciones e iniciar la API:

```bash
dotnet dev-certs https --trust
dotnet ef database update --project backend/src/MiFin.Infrastructure --startup-project backend/src/MiFin.Api
dotnet run --project backend/src/MiFin.Api --launch-profile https
```

La API queda disponible en `https://localhost:7183`. El perfil `https` es necesario porque la cookie de sesión solo se envía por HTTPS.

- Documentación interactiva para probar los endpoints: `https://localhost:7183/swagger`. Envía el token CSRF automáticamente.
- Comprobación de la conexión con la base de datos: `https://localhost:7183/health/database`

### 3. Frontend

```bash
npm ci --prefix frontend
npm run dev --prefix frontend
```

La aplicación queda disponible en `http://localhost:5173`. Vite redirige `/api` hacia la API, que debe estar en ejecución.

## Pruebas

```bash
dotnet test backend/MiFin.slnx
npm test --prefix frontend
```

Las pruebas de integración del backend requieren SQL Server en ejecución y la cadena de conexión configurada. Utilizan una base de datos temporal, que se elimina al terminar.

Si la API está en ejecución, hay que detenerla antes de ejecutar las pruebas para que no bloquee la compilación.

## Seguridad

El archivo `.env` y las cadenas de conexión no deben subirse al repositorio.

## Documentación

- [Visión general](docs/01-PROYECTO.md)
- [Requerimientos](docs/02-REQUERIMIENTOS.md)
- [Arquitectura](docs/03-ARQUITECTURA.md)
- [Diseño de base de datos](docs/04-DISEÑO-BASE-DE-DATOS.md)
- [Roadmap](docs/05-ROADMAP.md)
- [Decisiones técnicas](docs/06-DECISIONES-TECNICAS.md)
- [Instrucciones para herramientas de IA](AGENTS.md)
- [Contexto actual del proyecto](docs/ai-context/PROJECT-CONTEXT.md)
