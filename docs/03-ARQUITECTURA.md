# Arquitectura del proyecto — mifin

**Estado:** En desarrollo
**Versión:** 1.8
**Última actualización:** 2026-12-29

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
- React Router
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
- **Account:** representa la cuenta personal del usuario. Cada usuario tiene una sola.
- **Category:** representa una categoría de ingreso o gasto.
- **Transaction:** representa un ingreso o gasto asociado a la cuenta del usuario.

Los campos, relaciones, restricciones e índices se definen en `04-DISEÑO-BASE-DE-DATOS.md`.

## 6. Autenticación y autorización

La autenticación se implementará utilizando ASP.NET Core Identity.

### Alcance inicial

- Registro mediante email y contraseña.
- Inicio de sesión mediante email y contraseña.
- Cierre de sesión.
- Consulta del usuario autenticado.
- Protección de endpoints privados.

Las sesiones se administrarán mediante las cookies de ASP.NET Core Identity. La API expondrá endpoints de registro, inicio y cierre de sesión.

La cookie será `HttpOnly`, `Secure` y `SameSite=Lax`. Ante solicitudes sin autenticación o sin permisos, la API responderá con los códigos 401 y 403 en lugar de redirigir.

El frontend y la API comparten el mismo origen, por lo que no se habilita CORS. Las solicitudes que no son de lectura requieren un token CSRF en el encabezado `X-CSRF-TOKEN` (DEC-032 y DEC-040).

No se implementará inicialmente un servidor JWT propio ni lógica manual de emisión y validación de JWT.

La verificación en dos pasos, los proveedores externos y la recuperación de contraseña quedan fuera del alcance inicial.

### 6.1. Registro y cuenta personal

El registro crea el usuario y su cuenta personal como una única operación:

1. Iniciar una transacción de base de datos.
2. Crear el usuario mediante Identity.
3. Crear la cuenta `Cuenta personal` con saldo inicial 0.
4. Confirmar la transacción.
5. Generar la cookie de autenticación.

Si falla la creación del usuario o de la cuenta, se revierte la transacción completa y no se genera la cookie.

Application define el contrato del servicio de autenticación. Infrastructure lo implementa y coordina Identity, la persistencia y la transacción.

### 6.2. Usuario y datos financieros

El usuario autenticado será el propietario de su cuenta, sus categorías y sus movimientos.

Las operaciones sobre estos recursos deberán validar la pertenencia al usuario autenticado. No será suficiente con recibir un identificador de recurso desde el frontend.

La base de datos reforzará esta protección mediante claves foráneas compuestas, que impiden asociar un movimiento a una cuenta o categoría de otro usuario.

El modelo de usuario de Identity se implementará en Infrastructure, evitando que Domain dependa del framework de autenticación.

## 7. API REST

La comunicación entre frontend y backend se realizará mediante HTTP y JSON.

La API expondrá endpoints organizados por funcionalidad, utilizando nombres y convenciones en inglés.

Las respuestas deberán utilizar códigos HTTP apropiados y mantener un formato consistente.

OpenAPI se utilizará para documentar y probar los endpoints durante el desarrollo.

## 8. Frontend

El frontend estará ubicado en:

```text
frontend/
```

Se desarrollará con React y TypeScript utilizando Vite.

### Organización funcional prevista

- Autenticación.
- Dashboard.
- Movimientos.
- Cuenta personal.
- Categorías.
- Perfil.

### Navegación

Las páginas privadas comparten un layout, ubicado en `frontend/src/layout/`: un header con el nombre de la aplicación y el cierre de sesión, y un sidebar con la navegación. En pantallas pequeñas, el sidebar se reemplaza por un menú desplegable (DEC-023).

Las secciones son Inicio (`/`), Movimientos (`/movimientos`), Categorías (`/categorias`) y Cuenta (`/cuenta`). Las pantallas de registro e inicio de sesión no muestran el layout.

### Organización del código

- `api/`: cliente HTTP centralizado y manejo del token CSRF. Toda comunicación con la API pasa por él.
- `app/`: configuración general, como el tema, las rutas y TanStack Query. `theme.ts` reúne los estilos generales; los propios de una pantalla quedan en su componente.
- `components/`: componentes visuales reutilizables.
- `features/`: funcionalidades, con sus llamadas a la API y sus hooks.
- `pages/`: páginas asociadas a las rutas.
- `utils/`: funciones compartidas, como el formato y la validación de importes y fechas.

### Gestión de datos y formularios

- TanStack Query: consultas, caché y sincronización de datos del backend.
- React Hook Form: gestión de formularios.
- Zod: validación de datos.
- Material UI: componentes visuales.
- Recharts: visualizaciones del dashboard.

La sección de movimientos reúne ingresos y gastos en una única lista, que se ordena, se busca y se filtra en el navegador porque la API la devuelve completa. El alta y la edición se realizan mediante el mismo diálogo, que también permite consultar todos los datos (DEC-024).

La página de inicio es el dashboard. Muestra el saldo actual y el resumen de un mes, un año o un rango de fechas, cuyos totales calcula la API (DEC-042).

## 9. Estrategia de desarrollo

El desarrollo se realizará por funcionalidades verticales: cada etapa incluirá los cambios necesarios en backend, persistencia, pruebas y frontend cuando corresponda.

Orden inicial:

1. Autenticación, usuario y creación de la cuenta personal.
2. Estructura visual y navegación.
3. Cuenta personal y categorías.
4. Registro y administración de movimientos.
5. Historial, búsqueda y filtros.
6. Dashboard y resúmenes.
7. Calidad, testing y automatización.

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

En desarrollo, el navegador accede a la aplicación en `http://localhost:5173` y Vite redirige `/api` hacia la API en `https://localhost:7183`. En producción, el frontend y la API se servirán desde el mismo dominio.

Las configuraciones sensibles, como contraseñas y credenciales, deben almacenarse fuera del repositorio mediante variables de entorno o mecanismos de configuración apropiados.

El archivo `.env` no debe subirse a Git.

## 12. Principios de diseño

- Mantener una arquitectura simple y mantenible.
- Evitar complejidad prematura.
- No introducir patrones o abstracciones sin una necesidad concreta.
- Mantener las reglas de negocio independientes de la infraestructura.
- Validar la propiedad de los recursos en el backend.
- Utilizar tipos decimales para representar importes monetarios.
- Almacenar las fechas técnicas en UTC y convertirlas a hora local únicamente en la interfaz.
- Mantener identificadores y código en inglés.
- Mantener la documentación en español.
- Actualizar la documentación cuando cambien requisitos o decisiones.
