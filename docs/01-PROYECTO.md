# MiFin — Visión General

**Estado:** En desarrollo
**Versión:** 1.3
**Última actualización:** 2026-12-23

## 1. Descripción del proyecto

MiFin es una aplicación web destinada inicialmente al control y administración de finanzas personales.

Su objetivo es permitir que una persona registre, organice y consulte sus gastos e ingresos desde un único lugar.

El proyecto comenzará como una herramienta sencilla para uso personal, priorizando el seguimiento de gastos, la consulta de movimientos y la visualización de información financiera básica.

La arquitectura deberá permitir incorporar nuevas funcionalidades progresivamente, sin introducir complejidad innecesaria desde el comienzo.

## 2. Objetivos

- Centralizar la información financiera personal.
- Registrar y controlar gastos.
- Registrar ingresos para mantener una visión general del dinero disponible.
- Clasificar movimientos mediante categorías.
- Consultar historiales y balances.
- Visualizar información financiera mediante un dashboard.
- Construir una base técnica mantenible y extensible.

## 3. Usuarios objetivo

### Etapa inicial

Una persona que necesita organizar sus finanzas personales, registrar sus gastos y comprender mejor sus hábitos de consumo.

Cada usuario tendrá una única cuenta personal, creada automáticamente al registrarse.

### Evolución futura

El proyecto podrá incorporar más cuentas y funcionalidades de administración financiera personal.

A largo plazo, también podrá evaluarse su adaptación a otras necesidades, pero esto no forma parte de los objetivos actuales.

## 4. Alcance del MVP

La primera versión deberá incluir:

- Registro e inicio de sesión mediante email y contraseña.
- Perfil básico del usuario.
- Una única cuenta personal por usuario, con saldo inicial editable.
- Registro de ingresos y gastos.
- Categorías para clasificar movimientos, con posibilidad de desactivarlas sin perder el historial.
- Historial de movimientos.
- Búsqueda y filtros por rango de fechas, categoría y tipo.
- Dashboard con información resumida.
- Resumen mensual de ingresos, gastos y balance.
- Gráficos de evolución de ingresos y gastos, y de distribución de gastos por categoría.

El objetivo del MVP no es reemplazar un sistema contable ni ofrecer asesoramiento financiero. Es proporcionar una herramienta práctica para registrar y controlar las finanzas personales.

### Fuera del alcance inicial

- Administración de múltiples cuentas.
- Transferencias entre cuentas.
- Múltiples monedas.
- Presupuestos.
- Objetivos de ahorro.
- Seguimiento de inversiones.
- Funcionalidades para pequeños negocios.

## 5. Tecnologías principales

### Backend

- C#
- .NET 10
- ASP.NET Core Web API
- ASP.NET Core Identity
- Entity Framework Core
- SQL Server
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

### Calidad y herramientas

- xUnit
- Vitest
- React Testing Library
- Docker
- Docker Compose
- Git
- GitHub Actions
- OpenAPI

Las versiones concretas de los paquetes se definirán al inicializar o actualizar cada proyecto.

## 6. Principios de arquitectura

- Utilizar Clean Architecture como organización general del backend.
- Mantener una arquitectura monolítica modular.
- Separar las responsabilidades de dominio, aplicación, infraestructura y presentación.
- Mantener la lógica de negocio independiente de la interfaz y de la base de datos.
- Utilizar una API REST para la comunicación entre frontend y backend.
- Proteger los datos del usuario autenticado.
- Evitar abstracciones y dependencias que no aporten valor al alcance actual.
- Diseñar pensando en la mantenibilidad y evolución progresiva.

## 7. Moneda y movimientos

La moneda inicial será el peso argentino (ARS).

Los ingresos y gastos se administrarán desde una única sección denominada `Movimientos`.

Cada movimiento tendrá un tipo que permitirá identificar su naturaleza:

- `Income`: ingreso.
- `Expense`: gasto.

Cada movimiento tendrá una fecha, sin hora.

Los importes se almacenarán utilizando tipos decimales para evitar errores de precisión monetaria.

## 8. Evolución futura

Una vez consolidado el MVP podrán evaluarse las siguientes funcionalidades:

- Administración de múltiples cuentas.
- Transferencias entre cuentas.
- Presupuestos mensuales.
- Objetivos de ahorro.
- Movimientos recurrentes.
- Gestión de múltiples monedas.
- Exportación de información.
- Seguimiento de inversiones.
- Proyecciones financieras.
- Funcionalidades para pequeños negocios.

Estas funcionalidades no forman parte del alcance inicial y su incorporación dependerá de las necesidades reales del proyecto.

## 9. Visión del producto

Construir una herramienta de finanzas personales útil desde su primera versión, que permita controlar gastos y consultar movimientos de manera sencilla.

El proyecto deberá evolucionar de forma gradual, priorizando las necesidades actuales y evitando complejidad prematura, sin limitar futuras ampliaciones.
