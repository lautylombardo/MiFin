# Arquitectura del proyecto — mifin

## 1. Visión general

mifin utiliza una arquitectura de aplicación web cliente-servidor, con una API REST desarrollada en .NET y un frontend independiente desarrollado en React.

El backend sigue los principios de Clean Architecture para separar las reglas de negocio, los casos de uso, el acceso a datos y los detalles de infraestructura.

El proyecto se desarrollará como un monolito modular. No se utilizarán microservicios en esta etapa.

## 2. Tecnologías

### Backend

- C#
- .NET 10
- ASP.NET Core Web API
- Entity Framework Core
- SQL Server
- ASP.NET Core Identity
- OpenAPI

### Frontend

- React
- TypeScript
- Vite
- Material UI
- TanStack Query
- React Hook Form
- Zod
- Recharts

### Testing

- xUnit
- Vitest
- React Testing Library

### Infraestructura y herramientas

- Docker
- Docker Compose
- Git
- GitHub Actions

## 3. Estructura de la solución

La solución backend está organizada en cuatro proyectos principales:

```text
backend/
├── MiFin.slnx
├── src/
│   ├── MiFin.Api/
│   ├── MiFin.Application/
│   ├── MiFin.Domain/
│   └── MiFin.Infrastructure/
└── tests/
    ├── MiFin.UnitTests/
    └── MiFin.IntegrationTests/
```

### 3.1. MiFin.Domain

Contiene el núcleo del negocio.

Responsabilidades:

- Entidades de dominio.
- Enumeraciones.
- Reglas e invariantes del negocio.
- Objetos de valor cuando sean necesarios.

No debe depender de Infrastructure, Application ni Api.

### 3.2. MiFin.Application

Contiene los casos de uso y la lógica de aplicación.

Responsabilidades:

- Casos de uso.
- DTOs.
- Interfaces y contratos.
- Validaciones de aplicación.
- Coordinación entre el dominio y la infraestructura.

Depende de Domain, pero no de Infrastructure ni de Api.

### 3.3. MiFin.Infrastructure

Implementa los detalles técnicos necesarios para que la aplicación funcione.

Responsabilidades:

- Persistencia con Entity Framework Core.
- Configuraciones de entidades.
- Implementaciones de repositorios, cuando sean necesarias.
- Configuración de SQL Server.
- Integración con ASP.NET Core Identity.
- Implementaciones de servicios externos.

Depende de Application y Domain.

La configuración de Identity y su persistencia se mantendrán en esta capa para evitar que el dominio dependa directamente de detalles del framework de autenticación.

### 3.4. MiFin.Api

Es el punto de entrada del backend.

Responsabilidades:

- Definición de endpoints REST.
- Configuración de autenticación y autorización.
- Configuración de inyección de dependencias.
- Configuración de middleware.
- Traducción de solicitudes HTTP a casos de uso.
- Exposición de OpenAPI.

Depende de Application e Infrastructure.

## 4. Dirección de dependencias

Las dependencias deben respetar la siguiente dirección:

```text
MiFin.Api
   │
   ├── MiFin.Application
   │       │
   │       └── MiFin.Domain
   │
   └── MiFin.Infrastructure
           │
           ├── MiFin.Application
           └── MiFin.Domain
```

Las reglas de negocio no deben depender de detalles de infraestructura ni del framework web.

## 5. Persistencia y base de datos

- Motor: SQL Server 2022.
- ORM: Entity Framework Core 10.
- Base de datos: MiFinDb.
- Migraciones administradas mediante EF Core.

El contexto principal será `MiFinDbContext`, ubicado en Infrastructure.

Las entidades de negocio se mapearán mediante configuraciones de Entity Framework Core, preferentemente utilizando Fluent API cuando la configuración lo justifique.

### 5.1. Entidades principales previstas

- **ApplicationUser:** representa al usuario registrado y autenticado. Se integrará con ASP.NET Core Identity.
- **Account:** representa una cuenta o medio donde el usuario administra su dinero.
- **Category:** representa una categoría de ingreso o gasto.
- **Transaction:** representa un ingreso o gasto asociado a una cuenta.

Las entidades de negocio y sus relaciones se definirán antes de generar las migraciones correspondientes.

## 6. Autenticación y autorización

La autenticación se implementará utilizando ASP.NET Core Identity.

### Alcance inicial

- Registro mediante email y contraseña.
- Inicio de sesión mediante email y contraseña.
- Cierre de sesión.
- Consulta del usuario autenticado.
- Protección de endpoints privados.

Las sesiones se administrarán mediante las cookies de ASP.NET Core Identity. La API expondrá endpoints de registro, inicio y cierre de sesión.

No se implementará inicialmente un servidor JWT propio ni lógica manual de emisión y validación de JWT.

La verificación en dos pasos, los proveedores externos y la recuperación de contraseña quedan fuera del alcance inicial.

### 6.1. Usuario y datos financieros

El usuario autenticado será el propietario de sus cuentas, categorías y movimientos.

Las operaciones sobre estos recursos deberán validar la pertenencia al usuario autenticado. No será suficiente con recibir un identificador de recurso desde el frontend.

El modelo de usuario de Identity se implementará en Infrastructure, evitando que Domain dependa del framework de autenticación.

## 7. API REST

La comunicación entre frontend y backend se realizará mediante HTTP y JSON.

La API expondrá endpoints organizados por funcionalidad, utilizando nombres y convenciones en inglés.

Las respuestas deberán utilizar códigos HTTP apropiados y mantener un formato consistente.

OpenAPI se utilizará para documentar y probar los endpoints durante el desarrollo.

## 8. Frontend

El frontend estará ubicado en:

```text
frontend/mifin-web/
```

Se desarrollará con React y TypeScript utilizando Vite.

### Organización funcional prevista

- Autenticación.
- Dashboard.
- Movimientos.
- Cuentas.
- Categorías.
- Perfil.

### Navegación

Se evaluarán dos alternativas de navegación:

- Header superior.
- Sidebar lateral.

Ambas alternativas se probarán sobre una estructura de layout compartida antes de decidir el diseño definitivo.

### Gestión de datos y formularios

- TanStack Query: consultas, caché y sincronización de datos del backend.
- React Hook Form: gestión de formularios.
- Zod: validación de datos.
- Material UI: componentes visuales.
- Recharts: visualizaciones del dashboard.

La sección de movimientos reunirá ingresos y gastos en una única pantalla. El alta y la consulta del detalle comenzarán mediante diálogos, evitando crear pantallas independientes sin necesidad.

## 9. Estrategia de desarrollo

El desarrollo se realizará por funcionalidades verticales: cada etapa incluirá los cambios necesarios en backend, persistencia, pruebas y frontend cuando corresponda.

Orden inicial:

1. Autenticación y usuario.
2. Estructura visual y navegación.
3. Cuentas.
4. Categorías.
5. Registro y administración de movimientos.
6. Grilla de movimientos, filtros y detalles.
7. Dashboard.
8. Calidad, testing y automatización.

El backend se implementará y probará antes de conectar cada funcionalidad con React.

## 10. Testing

### Backend

- xUnit para tests unitarios.
- Tests de integración para endpoints y persistencia.
- Validación de reglas de negocio.
- Pruebas de autenticación y autorización.

### Frontend

- Vitest para ejecución de tests.
- React Testing Library para componentes.
- Pruebas de formularios y flujos principales.

## 11. Infraestructura y ejecución local

SQL Server se ejecutará mediante Docker Compose.

Las configuraciones sensibles, como contraseñas y credenciales, deben almacenarse fuera del repositorio mediante variables de entorno o mecanismos de configuración apropiados.

El archivo `.env` no debe subirse a Git.

## 12. Principios de diseño

- Mantener una arquitectura simple y mantenible.
- Evitar complejidad prematura.
- No introducir patrones o abstracciones sin una necesidad concreta.
- Mantener las reglas de negocio independientes de la infraestructura.
- Validar la propiedad de los recursos en el backend.
- Utilizar tipos decimales para representar importes monetarios.
- Mantener identificadores y código en inglés.
- Mantener la documentación en español.
- Actualizar la documentación cuando cambien requisitos o decisiones.