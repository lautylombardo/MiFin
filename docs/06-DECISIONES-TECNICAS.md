# MiFin — Decisiones Técnicas

**Estado:** En desarrollo
**Versión:** 1.1
**Última actualización:** 2026-12-23

## 1. Objetivo

Este documento registra las principales decisiones técnicas y de diseño adoptadas durante el desarrollo de MiFin.

Su objetivo es mantener criterios consistentes, evitar decisiones contradictorias y documentar los motivos detrás de las elecciones realizadas.

El proyecto prioriza la simplicidad y la mantenibilidad durante el MVP, permitiendo incorporar nuevas funcionalidades cuando exista una necesidad concreta.

## 2. Enfoque general

**DEC-001 — Desarrollo incremental**

El desarrollo se realizará en etapas pequeñas y verificables.

Cada funcionalidad se implementará de forma vertical, contemplando backend, persistencia, frontend y pruebas correspondientes.

**DEC-002 — Simplicidad inicial**

MiFin comenzará como una aplicación personal para el control de gastos y movimientos financieros.

No se incorporarán funcionalidades avanzadas ni abstracciones innecesarias durante el MVP.

**DEC-003 — Evolución progresiva**

La solución deberá permitir futuras ampliaciones, pero no se implementarán anticipadamente funcionalidades que todavía no formen parte de las necesidades del proyecto.

## 3. Arquitectura

**DEC-004 — Clean Architecture**

El backend utilizará una estructura de cuatro proyectos:

- `MiFin.Api`
- `MiFin.Application`
- `MiFin.Domain`
- `MiFin.Infrastructure`

Cada proyecto tendrá responsabilidades diferenciadas y dependencias controladas.

**DEC-005 — Monolito modular**

La aplicación comenzará como un monolito modular.

No se utilizarán microservicios durante el MVP.

**DEC-006 — API REST**

El frontend se comunicará con el backend mediante una API REST.

No se permitirá el acceso directo del frontend a SQL Server.

## 4. Backend

**DEC-007 — Tecnologías**

Se utilizarán:

- C#.
- .NET 10.
- ASP.NET Core Web API.
- Entity Framework Core 10.
- SQL Server 2022.

**DEC-008 — Persistencia**

Entity Framework Core será el mecanismo principal de acceso a datos.

Las modificaciones del esquema se administrarán mediante migraciones.

**DEC-009 — Separación de responsabilidades**

Las reglas de negocio no deberán depender de los detalles de infraestructura.

Los endpoints no deberán concentrar la lógica de negocio ni acceder directamente a la base de datos.

**DEC-010 — Validaciones**

Las validaciones deberán realizarse en el backend.

El frontend podrá incorporar validaciones adicionales para mejorar la experiencia de usuario, pero no reemplazará las validaciones del servidor.

## 5. Autenticación y usuarios

**DEC-011 — ASP.NET Core Identity**

La autenticación se implementará utilizando ASP.NET Core Identity.

No se desarrollará un sistema propio de almacenamiento y administración de contraseñas.

**DEC-012 — Credenciales**

El acceso inicial utilizará:

- Email.
- Contraseña.

No se incorporará un nombre de usuario independiente como credencial de acceso.

**DEC-013 — Seguridad inicial**

No se implementará autenticación de dos factores durante el MVP.

Se utilizarán los mecanismos de seguridad proporcionados por Identity.

**DEC-014 — Propiedad de los datos**

Los recursos financieros estarán asociados al usuario autenticado.

El backend será responsable de verificar que cada usuario solamente pueda acceder y modificar sus propios datos.

**DEC-032 — Autenticación mediante cookies**

Las sesiones se administrarán mediante las cookies de ASP.NET Core Identity.

El único cliente previsto es la aplicación web en React, por lo que no se implementará JWT propio en el alcance inicial. El navegador enviará la cookie automáticamente y no será necesario emitir, renovar ni almacenar tokens manualmente.

La integración con React requerirá configurar CORS con credenciales y protección CSRF.

## 6. Base de datos y modelo financiero

**DEC-015 — Motor de base de datos**

Se utilizará SQL Server 2022.

La base de datos de desarrollo se denominará `MiFinDb` y se ejecutará mediante Docker Compose.

**DEC-016 — Moneda inicial**

La aplicación utilizará exclusivamente pesos argentinos (ARS).

No se implementará soporte para múltiples monedas durante el MVP.

**DEC-017 — Cuenta inicial**

El sistema comenzará con una cuenta personal inicial.

La administración de múltiples cuentas se evaluará en una etapa posterior.

**DEC-018 — Movimientos unificados**

Los ingresos y gastos se administrarán desde una única sección denominada `Movimientos`.

Cada movimiento tendrá un tipo que permitirá identificar si representa un ingreso o un gasto.

**DEC-019 — Categorías**

Las categorías permitirán clasificar los movimientos.

Se diferenciarán las categorías de ingresos y gastos para evitar asociaciones incorrectas.

**DEC-020 — Importes monetarios**

Los importes se representarán utilizando `decimal`.

No se utilizarán tipos de punto flotante para almacenar valores monetarios.

**DEC-021 — Cálculo de saldos**

Los saldos se calcularán a partir del saldo inicial y los movimientos registrados.

Se evitará mantener información duplicada que pueda generar inconsistencias.

## 7. Frontend

**DEC-022 — Tecnologías**

Se utilizarán:

- React.
- TypeScript.
- Vite.
- Material UI.
- TanStack Query.
- React Hook Form.
- Zod.
- Recharts.

**DEC-023 — Navegación**

Se evaluarán dos alternativas para la navegación principal:

- Header.
- Sidebar.

La decisión definitiva se tomará durante la implementación de la estructura visual.

**DEC-024 — Formularios y diálogos**

La creación y edición de movimientos se realizará inicialmente mediante diálogos desde la pantalla de movimientos.

No se crearán pantallas independientes para estas operaciones durante el MVP.

**DEC-025 — Comunicación con la API**

TanStack Query se utilizará para gestionar las consultas, mutaciones y estados de comunicación con el backend.

## 8. Testing

**DEC-026 — Backend**

Se utilizará xUnit para pruebas unitarias.

También se implementarán pruebas de integración para endpoints, persistencia, autenticación y reglas de negocio.

**DEC-027 — Frontend**

Se utilizarán:

- Vitest.
- React Testing Library.

Se priorizarán las pruebas de los componentes y flujos principales.

## 9. Infraestructura y herramientas

**DEC-028 — Docker**

Docker Compose se utilizará para facilitar la ejecución del entorno local, comenzando por SQL Server.

**DEC-029 — Control de versiones**

Git y GitHub se utilizarán para el control de versiones.

**DEC-030 — Automatización**

GitHub Actions se incorporará para automatizar compilaciones y pruebas cuando el proyecto tenga sus primeros flujos funcionales.

**DEC-031 — Configuración sensible**

Las contraseñas, cadenas de conexión y demás credenciales no deberán almacenarse en el repositorio.

Se utilizarán variables de entorno o mecanismos apropiados de configuración local.

## 10. Alcance y funcionalidades futuras

Las siguientes funcionalidades quedan fuera del MVP:

- Administración de múltiples cuentas.
- Transferencias entre cuentas.
- Presupuestos.
- Objetivos de ahorro.
- Movimientos recurrentes.
- Múltiples monedas.
- Seguimiento de inversiones.
- Proyecciones financieras.
- Funcionalidades para pequeños negocios.

Su incorporación dependerá de las necesidades que aparezcan durante el uso de la aplicación.

## 11. Principios de diseño

Las decisiones futuras deberán respetar los siguientes principios:

- Priorizar soluciones simples y explícitas.
- Evitar complejidad prematura.
- No introducir patrones, librerías o abstracciones sin una necesidad concreta.
- Mantener separadas las responsabilidades.
- Evitar duplicación de lógica y datos.
- Proteger la información de cada usuario.
- Mantener identificadores y código en inglés.
- Mantener la documentación en español.
- Actualizar este documento cuando se modifiquen decisiones importantes.