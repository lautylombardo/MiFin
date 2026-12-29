# Requisitos del proyecto — mifin

**Estado:** Alcance del MVP confirmado
**Versión:** 1.7
**Última actualización:** 2026-12-29

## 1. Objetivo

mifin es una aplicación web para administrar finanzas personales. Su objetivo inicial es permitir que una persona registre sus ingresos y gastos, los organice mediante categorías y consulte sus movimientos.

El desarrollo se realizará de forma incremental, priorizando una primera versión funcional antes de incorporar funcionalidades avanzadas.

## 2. Alcance del MVP

La primera versión incluirá:

- Registro e inicio de sesión mediante email y contraseña.
- Perfil básico del usuario.
- Navegación entre las secciones principales.
- Una única cuenta personal por usuario, creada automáticamente al registrarse.
- Administración de categorías de ingresos y gastos.
- Registro, consulta, edición y eliminación de movimientos.
- Visualización de ingresos y gastos en una misma sección.
- Moneda inicial: pesos argentinos (ARS).
- Búsqueda de movimientos por descripción y filtros por rango de fechas, categoría y tipo.
- Dashboard con un resumen financiero básico.
- Resumen mensual y gráfico de evolución de ingresos y gastos.

No se implementarán inicialmente múltiples cuentas, transferencias entre cuentas, múltiples monedas, autenticación de dos factores ni funcionalidades financieras avanzadas.

## 3. Requisitos funcionales

### 3.1. Usuarios y autenticación

- **FR-001:** El sistema debe permitir registrar usuarios mediante email y contraseña.
- **FR-002:** El sistema debe permitir iniciar sesión mediante email y contraseña.
- **FR-003:** El sistema debe permitir cerrar sesión.
- **FR-004:** El sistema debe permitir consultar los datos básicos del usuario autenticado.
- **FR-005:** Cada usuario debe acceder únicamente a sus propios datos.
- **FR-006:** El sistema debe proteger las operaciones que requieran autenticación.

La autenticación se implementará utilizando ASP.NET Core Identity. La verificación en dos pasos y otros mecanismos adicionales quedan fuera del MVP.

### 3.2. Cuenta personal

- **FR-007:** El sistema debe crear automáticamente una cuenta personal al registrar un usuario.
- **FR-008:** Cada usuario debe tener una única cuenta. El MVP no permitirá crear cuentas adicionales ni eliminar la existente.
- **FR-009:** La cuenta debe crearse con el nombre `Cuenta personal`, que no podrá modificarse en el MVP, y con saldo inicial 0.
- **FR-010:** El usuario debe poder editar el saldo inicial de su cuenta, incluso después de registrar movimientos.
- **FR-011:** El usuario debe poder consultar su cuenta y su saldo actual.

### 3.3. Categorías

- **FR-012:** El usuario debe poder organizar sus movimientos mediante categorías.
- **FR-013:** Las categorías deben distinguir entre ingresos y gastos.
- **FR-014:** El sistema podrá proporcionar categorías predeterminadas para facilitar el uso inicial.
- **FR-026:** El usuario debe poder crear, consultar y modificar categorías.
- **FR-027:** El usuario debe poder desactivar categorías sin perder los movimientos asociados ni su historial, y reactivarlas posteriormente.

### 3.4. Movimientos

- **FR-015:** El usuario debe poder registrar ingresos y gastos.
- **FR-016:** Cada movimiento debe asociarse a la cuenta personal del usuario.
- **FR-017:** Cada movimiento debe permitir indicar una categoría.
- **FR-018:** Cada movimiento debe registrar importe, fecha (sin hora), tipo y descripción opcional. La fecha debe poder seleccionarse al registrar o editar el movimiento.
- **FR-019:** El usuario debe poder consultar sus movimientos en una única sección.
- **FR-020:** El usuario debe poder ordenar los movimientos y filtrarlos por rango de fechas, categoría y tipo (ingreso o gasto).
- **FR-021:** El usuario debe poder consultar todos los datos de un movimiento. En el MVP se muestran en la lista y en el diálogo de edición, sin una vista de detalle.
- **FR-022:** El usuario debe poder editar y eliminar sus movimientos.
- **FR-028:** El sistema debe solicitar confirmación antes de eliminar un movimiento.
- **FR-031:** El usuario debe poder buscar movimientos por texto, exclusivamente sobre su descripción.

### 3.5. Dashboard y resúmenes

- **FR-023:** El sistema debe mostrar un resumen de ingresos y gastos.
- **FR-024:** El sistema debe mostrar el balance del período seleccionado.
- **FR-025:** El sistema debe permitir visualizar la distribución de gastos por categoría.
- **FR-029:** El usuario debe poder consultar un resumen con los ingresos, los gastos y el balance de un mes, de un año o de un rango de fechas.
- **FR-030:** El sistema debe mostrar un gráfico con la evolución de ingresos y gastos.
- **FR-032:** El sistema debe comparar los ingresos y los gastos del período con los del anterior, e indicar qué categorías de gasto cambiaron.
- **FR-033:** El sistema debe mostrar los cinco gastos de mayor importe del período.

## 4. Requisitos no funcionales

- **NFR-001:** El backend debe utilizar Clean Architecture para separar responsabilidades.
- **NFR-002:** El sistema debe utilizar SQL Server como base de datos.
- **NFR-003:** El acceso a datos debe realizarse mediante Entity Framework Core.
- **NFR-004:** Las contraseñas deben gestionarse mediante mecanismos seguros de ASP.NET Core Identity.
- **NFR-005:** Los endpoints privados deben validar la identidad del usuario autenticado.
- **NFR-006:** Los datos de un usuario no deben ser accesibles por otros usuarios.
- **NFR-007:** Las entradas deben validarse tanto en el frontend como en el backend.
- **NFR-008:** La API debe devolver respuestas y errores consistentes.
- **NFR-009:** El proyecto debe incorporar tests unitarios y de integración.
- **NFR-010:** La interfaz debe ser usable en resoluciones de escritorio y dispositivos móviles.
- **NFR-011:** El código y los identificadores técnicos deben escribirse en inglés. La documentación del proyecto se mantendrá en español.

## 5. Reglas de negocio

- **BR-001:** Los importes de los movimientos deben ser positivos.
- **BR-002:** Un movimiento debe ser de tipo ingreso o gasto.
- **BR-003:** Todo movimiento debe pertenecer a una cuenta.
- **BR-004:** Una categoría, cuando se indique, debe ser compatible con el tipo de movimiento.
- **BR-005:** Los movimientos deben pertenecer al usuario autenticado.
- **BR-006:** El saldo de una cuenta se calcula a partir de su saldo inicial y sus movimientos.
- **BR-007:** Los ingresos incrementan el saldo de una cuenta.
- **BR-008:** Los gastos reducen el saldo de una cuenta.
- **BR-009:** Los importes del MVP se expresan en ARS.
- **BR-010:** Un usuario no puede consultar, modificar ni eliminar recursos pertenecientes a otro usuario.
- **BR-011:** Todo usuario registrado debe tener una cuenta. El registro del usuario y la creación de su cuenta forman parte de una misma operación: si una falla, no debe persistirse ninguna.
- **BR-012:** Desactivar una categoría no elimina ni modifica los movimientos asociados.
- **BR-013:** Una categoría desactivada no puede asignarse a movimientos nuevos.
- **BR-014:** La fecha de un movimiento es una fecha de calendario, sin hora ni zona horaria. Puede ser futura.
- **BR-015:** El saldo inicial puede ser positivo, cero o negativo. Modificarlo cambia el saldo actual, pero no altera los movimientos registrados.
- **BR-016:** El saldo actual incluye todos los movimientos, sin importar su fecha.
- **BR-017:** El tipo de una categoría no puede modificarse después de crearla.
- **BR-018:** Un usuario no puede tener dos categorías con el mismo nombre y tipo, aunque una esté desactivada. Para volver a utilizar una categoría desactivada, debe reactivarse.
- **BR-019:** Las fechas técnicas, como `CreatedAt`, se almacenan en UTC y se convierten a hora local únicamente al mostrarlas.
- **BR-020:** El tipo de un movimiento puede modificarse. Al hacerlo, su categoría debe reemplazarse por una del nuevo tipo o quitarse.

## 6. Fuera del alcance inicial

Las siguientes funcionalidades podrán evaluarse en futuras versiones:

- Autenticación de dos factores.
- Recuperación de contraseña por email.
- Inicio de sesión con proveedores externos.
- Administración de múltiples cuentas.
- Múltiples monedas y conversión de divisas.
- Transferencias entre cuentas.
- Presupuestos y límites de gastos.
- Operaciones recurrentes.
- Importación automática de movimientos bancarios.
- Exportación de reportes.
- Notificaciones.
- Gestión financiera de pequeños negocios.

## 7. Criterios generales de aceptación

Una funcionalidad se considerará lista cuando:

1. Cumpla el requisito funcional correspondiente.
2. Respete las reglas de negocio.
3. Tenga validaciones en el backend.
4. Respete la separación de responsabilidades de la arquitectura.
5. Incluya tests cuando corresponda.
6. Esté integrada con el frontend si forma parte de una funcionalidad visible.
7. Tenga su documentación actualizada.
