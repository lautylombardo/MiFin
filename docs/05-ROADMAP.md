# **MiFin Manager — Development Roadmap**

**Estado:** Borrador inicial  
**Versión:** 1.0  
**Última actualización:** 2026-12-22

## **Objetivo**

Organizar el desarrollo en etapas pequeñas y verificables.

El objetivo es obtener una aplicación funcional lo antes posible, incorporando progresivamente buenas prácticas de desarrollo.

## **Fase 1 — Preparación del proyecto**

Objetivo: preparar el repositorio y el entorno de desarrollo.

Tareas:

* Crear repositorio Git.  
* Crear estructura de carpetas.  
* Crear solución .NET.  
* Crear proyectos de Clean Architecture.  
* Inicializar frontend con React y TypeScript.  
* Configurar SQL Server.  
* Configurar Docker Compose.  
* Configurar variables de entorno.  
* Crear documentación inicial.

Resultado esperado: backend, frontend y base de datos preparados para comenzar el desarrollo.

## **Fase 2 — Backend inicial**

Objetivo: implementar la estructura funcional del backend.

Tareas:

* Configurar Entity Framework Core.  
* Configurar conexión con SQL Server.  
* Crear entidades principales.  
* Configurar relaciones.  
* Crear migración inicial.  
* Implementar repositorios necesarios.  
* Configurar manejo global de errores.  
* Configurar validaciones.  
* Publicar documentación OpenAPI.

Resultado esperado: backend conectado a SQL Server y preparado para implementar casos de uso.

## **Fase 3 — Gestión de cuentas y categorías**

Objetivo: permitir administrar los elementos básicos del sistema.

Tareas:

* Crear cuenta.  
* Consultar cuentas.  
* Modificar cuenta.  
* Desactivar cuenta.  
* Crear categoría.  
* Consultar categorías.  
* Modificar categoría.  
* Desactivar categoría.  
* Agregar pruebas automatizadas.

Resultado esperado: gestión básica de cuentas y categorías mediante la API.

## **Fase 4 — Gestión de transacciones**

Objetivo: permitir registrar y consultar movimientos financieros.

Tareas:

* Registrar ingresos.  
* Registrar gastos.  
* Consultar historial.  
* Filtrar movimientos.  
* Modificar transacciones.  
* Eliminar transacciones.  
* Implementar reglas de negocio.  
* Implementar pruebas unitarias y de integración.

Resultado esperado: registro completo de movimientos financieros.

## **Fase 5 — Frontend inicial**

Objetivo: conectar la interfaz con la API.

Tareas:

* Crear layout principal.  
* Crear navegación.  
* Implementar pantalla de cuentas.  
* Implementar formularios.  
* Implementar pantalla de categorías.  
* Implementar historial de transacciones.  
* Conectar endpoints mediante TanStack Query.  
* Gestionar estados de carga y errores.

Resultado esperado: aplicación web capaz de administrar cuentas, categorías y movimientos.

## **Fase 6 — Dashboard y reportes**

Objetivo: proporcionar información resumida de las finanzas.

Tareas:

* Mostrar saldo de cuentas.  
* Calcular ingresos del período.  
* Calcular gastos del período.  
* Calcular balance mensual.  
* Mostrar gráficos.  
* Mostrar distribución de gastos por categoría.

Resultado esperado: dashboard funcional con información financiera básica.

## **Fase 7 — Calidad y automatización**

Objetivo: mejorar la confiabilidad del sistema.

Tareas:

* Revisar cobertura de pruebas.  
* Agregar pruebas de integración.  
* Agregar pruebas de componentes frontend.  
* Configurar GitHub Actions.  
* Automatizar build y tests.  
* Revisar manejo de errores.  
* Revisar seguridad.  
* Actualizar documentación.

Resultado esperado: proyecto con validaciones automáticas y un flujo de desarrollo reproducible.

## **Fase 8 — Evolución**

Las siguientes funcionalidades se evaluarán después de completar el MVP:

* Presupuestos.  
* Objetivos de ahorro.  
* Múltiples monedas.  
* Exportación de reportes.  
* Autenticación y múltiples usuarios.  
* Seguimiento de inversiones.  
* Proyecciones financieras.  
* Funcionalidades para pequeños negocios.

## **Criterio para avanzar entre fases**

Una fase se considerará terminada cuando:

1. Las funcionalidades previstas estén implementadas.  
2. Los criterios de aceptación estén cumplidos.  
3. Las pruebas correspondientes estén ejecutadas.  
4. No existan errores conocidos que bloqueen la siguiente etapa.  
5. La documentación relevante esté actualizada.

