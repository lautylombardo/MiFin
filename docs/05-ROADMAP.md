# MiFin — Development Roadmap

**Estado:** Borrador inicial
**Versión:** 1.1
**Última actualización:** 2026-12-23

## Objetivo

Organizar el desarrollo de MiFin en etapas pequeñas y verificables.

El objetivo inicial es construir una aplicación web personal que permita registrar y controlar gastos, consultar movimientos y visualizar información básica sobre las finanzas.

El proyecto comenzará con un alcance reducido, evitando implementar funcionalidades que no sean necesarias para el uso personal.

La arquitectura deberá permitir futuras ampliaciones sin introducir complejidad innecesaria en el MVP.

## Fase 1 — Preparación del proyecto

**Objetivo:** preparar el repositorio y el entorno de desarrollo.

Tareas:

- Crear repositorio Git.
- Crear estructura de carpetas.
- Crear solución .NET.
- Crear proyectos de Clean Architecture.
- Inicializar frontend con React y TypeScript.
- Configurar SQL Server.
- Configurar Docker Compose.
- Configurar variables de entorno.
- Crear documentación inicial.

**Resultado esperado:** backend, frontend y base de datos preparados para comenzar el desarrollo.

## Fase 2 — Autenticación y usuario

**Objetivo:** permitir el acceso seguro a la aplicación mediante una cuenta personal.

Tareas:

- Integrar ASP.NET Core Identity.
- Configurar registro e inicio de sesión.
- Utilizar email y contraseña.
- Implementar cierre de sesión.
- Proteger los endpoints que requieran autenticación.
- Crear el perfil básico del usuario.
- Configurar persistencia de usuarios.
- Implementar pruebas de autenticación.

**Resultado esperado:** un usuario puede registrarse, iniciar sesión y acceder a sus datos de forma autenticada.

## Fase 3 — Estructura visual y navegación

**Objetivo:** construir la estructura principal de la aplicación.

Tareas:

- Crear layout principal.
- Evaluar navegación mediante header y sidebar.
- Implementar la opción de navegación seleccionada.
- Crear estructura de páginas.
- Implementar componentes visuales reutilizables.
- Configurar tema y estilos con Material UI.
- Integrar el frontend con la autenticación.

**Resultado esperado:** aplicación navegable con una estructura visual consistente.

## Fase 4 — Gestión básica de cuentas y categorías

**Objetivo:** preparar los elementos necesarios para clasificar los movimientos.

Tareas:

- Crear una cuenta personal inicial.
- Permitir consultar los datos de la cuenta.
- Definir la estructura para incorporar más cuentas en el futuro.
- Crear categorías de gastos.
- Permitir consultar categorías.
- Permitir crear y modificar categorías.
- Permitir desactivar categorías.
- Implementar validaciones y pruebas.

**Resultado esperado:** el usuario dispone de una cuenta personal inicial y categorías para organizar sus gastos.

La administración de múltiples cuentas se incorporará cuando el control básico de movimientos esté consolidado.

## Fase 5 — Registro y administración de movimientos

**Objetivo:** implementar la funcionalidad principal de MiFin.

Tareas:

- Crear sección única de movimientos.
- Registrar gastos.
- Registrar ingresos básicos cuando sean necesarios para el control del saldo.
- Seleccionar categoría.
- Registrar importe, descripción y fecha.
- Consultar movimientos.
- Modificar movimientos.
- Eliminar movimientos.
- Validar importes y datos obligatorios.
- Implementar pruebas unitarias y de integración.

**Resultado esperado:** el usuario puede registrar y administrar sus movimientos financieros desde una única sección.

## Fase 6 — Historial y filtros

**Objetivo:** facilitar la consulta y organización de los movimientos registrados.

Tareas:

- Crear grilla de movimientos.
- Mostrar tipo, importe, categoría y fecha.
- Implementar filtros por período.
- Implementar filtros por categoría.
- Permitir consultar el detalle de un movimiento.
- Implementar formularios de alta y edición mediante diálogos.
- Gestionar estados de carga, errores y resultados vacíos.

**Resultado esperado:** historial de movimientos funcional y fácil de consultar.

## Fase 7 — Dashboard

**Objetivo:** ofrecer una visión general de las finanzas personales.

Tareas:

- Mostrar saldo disponible.
- Calcular gastos del período.
- Mostrar ingresos del período.
- Calcular balance mensual.
- Mostrar distribución de gastos por categoría.
- Incorporar gráficos básicos.
- Permitir consultar distintos períodos.

**Resultado esperado:** dashboard con información financiera resumida y útil para el control personal.

## Fase 8 — Calidad y automatización

**Objetivo:** mejorar la confiabilidad y mantenibilidad del proyecto.

Tareas:

- Revisar cobertura de pruebas.
- Completar pruebas unitarias.
- Completar pruebas de integración.
- Agregar pruebas de componentes frontend.
- Configurar GitHub Actions.
- Automatizar build y tests.
- Revisar manejo de errores.
- Revisar seguridad y autorización.
- Actualizar documentación.
- Verificar configuración de despliegue.

**Resultado esperado:** aplicación estable, con validaciones automáticas y un flujo de desarrollo reproducible.

## Fase 9 — Evolución futura

Las siguientes funcionalidades se evaluarán una vez que el MVP esté funcionando correctamente.

### Ampliaciones de gestión personal

- Administración de múltiples cuentas.
- Transferencias entre cuentas.
- Presupuestos.
- Objetivos de ahorro.
- Movimientos recurrentes.
- Exportación de reportes.
- Múltiples monedas.

### Ampliaciones avanzadas

- Seguimiento de inversiones.
- Proyecciones financieras.
- Reportes avanzados.
- Funcionalidades para pequeños negocios.

Estas funcionalidades no forman parte del alcance inicial.

## Criterio para avanzar entre fases

Una fase se considerará terminada cuando:

1. Las funcionalidades previstas estén implementadas.
2. Los criterios de aceptación estén cumplidos.
3. Las pruebas correspondientes estén ejecutadas.
4. No existan errores conocidos que bloqueen la siguiente etapa.
5. La documentación relevante esté actualizada.