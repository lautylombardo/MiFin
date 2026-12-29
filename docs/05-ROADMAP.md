# MiFin — Development Roadmap

**Estado:** En desarrollo
**Versión:** 1.16
**Última actualización:** 2026-12-29

## Objetivo

Organizar el desarrollo de MiFin en etapas pequeñas y verificables.

El objetivo inicial es construir una aplicación web personal que permita registrar y controlar gastos, consultar movimientos y visualizar información básica sobre las finanzas.

El proyecto comenzará con un alcance reducido, evitando implementar funcionalidades que no sean necesarias para el uso personal.

La arquitectura deberá permitir futuras ampliaciones sin introducir complejidad innecesaria en el MVP.

## Fase 1 — Preparación del proyecto

**Estado:** Completada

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

## Fase 2 — Autenticación, usuario y cuenta personal

**Estado:** Completada

**Objetivo:** permitir el acceso seguro a la aplicación y garantizar que cada usuario disponga de su cuenta personal desde el registro.

Tareas:

- [x] Integrar ASP.NET Core Identity y configurar la persistencia de usuarios.
- [x] Configurar la autenticación mediante cookies.
- [x] Implementar el registro con email y contraseña.
- [x] Crear la entidad `Account` y su migración, sin alterar las tablas de Identity.
- [x] Crear el usuario y su cuenta personal en una misma transacción.
- [x] Contemplar los usuarios ya registrados sin cuenta.
- [x] Implementar pruebas del registro, incluida la reversión cuando falla la creación de la cuenta.
- [x] Implementar inicio y cierre de sesión, con bloqueo por intentos fallidos.
- [x] Permitir consultar el perfil básico del usuario.
- [x] Proteger los endpoints que requieran autenticación.
- [x] Implementar pruebas de inicio y cierre de sesión, y de acceso sin autenticación.

**Resultado esperado:** un usuario puede registrarse, iniciar y cerrar sesión, y acceder a sus datos. Todo usuario registrado tiene su cuenta personal.

## Fase 3 — Estructura visual y navegación

**Estado:** Completada

**Objetivo:** construir la estructura principal de la aplicación.

Tareas:

- [x] Conectar el frontend y la API en el mismo origen mediante el proxy de Vite.
- [x] Implementar la protección CSRF en la API.
- [x] Configurar tema y estilos con Material UI.
- [x] Configurar TanStack Query y las rutas con React Router.
- [x] Crear el cliente de API, con envío y renovación del token CSRF.
- [x] Crear estructura de páginas.
- [x] Crear las pantallas de registro e inicio de sesión, y proteger las rutas privadas.
- [x] Permitir cerrar la sesión y manejar su vencimiento.
- [x] Crear layout principal.
- [x] Evaluar navegación mediante header y sidebar.
- [x] Implementar la opción de navegación seleccionada.
- [x] Implementar los primeros componentes visuales reutilizables. Los demás se incorporarán cuando una funcionalidad los necesite.

**Resultado esperado:** aplicación navegable con una estructura visual consistente.

## Fase 4 — Cuenta personal y categorías

**Estado:** Completada

**Objetivo:** permitir administrar el saldo inicial y las categorías que clasificarán los movimientos.

Tareas:

- [x] Consultar la cuenta personal y su saldo inicial. El saldo actual se incorporará con los movimientos, en la fase 5.
- [x] Editar el saldo inicial.
- [x] Implementar validaciones y pruebas de la cuenta.
- [x] Evaluar la incorporación de categorías predeterminadas. Los usuarios comienzan sin categorías.
- [x] Crear la entidad `Category` y su migración.
- [x] Implementar en la API la creación, consulta, modificación, desactivación y reactivación de categorías, con sus validaciones y pruebas.
- [x] Impedir categorías duplicadas y cambios de tipo.
- [x] Crear la pantalla para administrar las categorías.

**Resultado esperado:** el usuario puede definir su saldo inicial y organizar sus categorías de ingresos y gastos.

## Fase 5 — Registro y administración de movimientos

**Estado:** Completada

**Objetivo:** implementar la funcionalidad principal de MiFin.

Tareas:

- [x] Crear la entidad `Transaction` y su migración.
- [x] Implementar en la API la creación, consulta, modificación y eliminación de movimientos, con sus validaciones y pruebas.
- [x] Crear la sección única de movimientos con un listado básico.
- [x] Registrar ingresos y gastos con importe y fecha, y con categoría y descripción opcionales.
- [x] Implementar los formularios de alta y edición mediante diálogos.
- [x] Modificar movimientos.
- [x] Eliminar movimientos, con confirmación previa.
- [x] Calcular el saldo actual en la API, a partir del saldo inicial y los movimientos.
- [x] Mostrar el saldo actual en la pantalla de la cuenta.
- [x] Impedir la asignación de categorías desactivadas o de distinto tipo.
- [x] Validar importes y datos obligatorios.
- [x] Implementar pruebas unitarias y de integración, incluida la propiedad de los datos.

**Resultado esperado:** el usuario puede registrar y administrar sus movimientos financieros desde una única sección.

## Fase 6 — Historial, búsqueda y filtros

**Estado:** Completada

**Objetivo:** facilitar la consulta y organización de los movimientos registrados.

Tareas:

- [x] Mostrar en el listado el tipo, el importe, la categoría y la fecha.
- [x] Permitir ordenar los movimientos.
- [x] Implementar filtros por rango de fechas, categoría y tipo.
- [x] Implementar búsqueda por descripción.
- [x] Gestionar estados de carga, errores y resultados vacíos.

**Resultado esperado:** historial de movimientos funcional y fácil de consultar.

## Fase 7 — Dashboard y resúmenes

**Estado:** Completada

**Objetivo:** ofrecer una visión general de las finanzas personales.

Tareas:

- [x] Implementar en la API el resumen mensual de ingresos, gastos y balance, con los gastos por categoría y la evolución, y sus pruebas.
- [x] Mostrar el saldo actual.
- [x] Mostrar los ingresos, los gastos y el balance del mes.
- [x] Mostrar la distribución de gastos por categoría.
- [x] Mostrar el gráfico de evolución de ingresos y gastos.
- [x] Permitir consultar distintos meses, años y rangos de fechas.
- [x] Comparar el período con el anterior y mostrar qué categorías cambiaron.
- [x] Mostrar los gastos más grandes del período.

**Resultado esperado:** dashboard con información financiera resumida y útil para el control personal.

## Fase 8 — Calidad y automatización

**Estado:** En desarrollo

**Objetivo:** mejorar la confiabilidad y mantenibilidad del proyecto.

Tareas:

- [x] Revisar manejo de errores.
- [ ] Configurar GitHub Actions.
- [ ] Automatizar build y tests.
- [ ] Revisar cobertura de pruebas.
- [ ] Completar pruebas unitarias.
- [ ] Completar pruebas de integración.
- [ ] Agregar pruebas de componentes frontend.
- [ ] Revisar seguridad y autorización.
- [ ] Actualizar documentación.
- [ ] Verificar configuración de despliegue.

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
- Análisis de los gastos con inteligencia artificial.
- Funcionalidades para pequeños negocios.

Estas funcionalidades no forman parte del alcance inicial.

## Criterio para avanzar entre fases

Una fase se considerará terminada cuando:

1. Las funcionalidades previstas estén implementadas.
2. Los criterios de aceptación estén cumplidos.
3. Las pruebas correspondientes estén ejecutadas.
4. No existan errores conocidos que bloqueen la siguiente etapa.
5. La documentación relevante esté actualizada.
