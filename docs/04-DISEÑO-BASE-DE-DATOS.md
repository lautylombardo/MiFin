# MiFin — Diseño de Base de Datos

**Estado:** Aprobado
**Versión:** 1.5
**Última actualización:** 2026-12-28

## 1. Introducción

Este documento define el diseño de la base de datos de MiFin para el MVP de finanzas personales: usuarios, cuenta personal, categorías y movimientos.

Los requisitos (`FR`) y reglas de negocio (`BR`) citados se definen en `02-REQUERIMIENTOS.md`.

## 2. Tecnologías y convenciones

- Motor de base de datos: SQL Server 2022.
- ORM: Entity Framework Core 10.
- Base de datos: `MiFinDb`.
- Contexto principal: `MiFinDbContext`.
- Esquema administrado mediante migraciones de Entity Framework Core.
- Tablas y columnas en inglés; tablas en plural.
- Claves primarias `uniqueidentifier` generadas por la aplicación, excepto las tablas de Identity.
- Todas las columnas son obligatorias salvo que se indique lo contrario.

## 3. Entidades

| Entidad | Tabla | Descripción |
|---|---|---|
| `ApplicationUser` | `AspNetUsers` | Usuario registrado y autenticado |
| `Account` | `Accounts` | Cuenta personal del usuario |
| `Category` | `Categories` | Clasificación de movimientos |
| `Transaction` | `Transactions` | Ingreso o gasto |

### 3.1. ApplicationUser

Extiende `IdentityUser`. Identity administra las credenciales y sus tablas; no se crea una tabla de usuarios propia.

| Campo | Tipo | Descripción |
|---|---|---|
| Id | nvarchar(450) | Identificador generado por Identity |
| Email | nvarchar(256) | Correo electrónico y credencial de acceso |
| UserName | nvarchar(256) | Uso interno de Identity; contiene el email |
| CreatedAt | datetime2 | Fecha de registro, en UTC |

Se muestran solo los campos relevantes para MiFin.

### 3.2. Account

| Campo | Tipo | Descripción |
|---|---|---|
| Id | uniqueidentifier | Identificador |
| UserId | nvarchar(450) | Propietario; único |
| Name | nvarchar(100) | Nombre; siempre `Cuenta personal` en el MVP |
| InitialBalance | decimal(18,2) | Saldo inicial; comienza en 0 |
| CreatedAt | datetime2 | Fecha de creación, en UTC |
| UpdatedAt | datetime2 | Última modificación, en UTC |

- Cada usuario tiene una única cuenta, creada automáticamente al registrarse.
- El nombre no puede modificarse en el MVP.
- El saldo inicial puede ser positivo, cero o negativo.
- La cuenta no tiene tipo ni estado, porque no cumplen una función en el MVP.

### 3.3. Category

| Campo | Tipo | Descripción |
|---|---|---|
| Id | uniqueidentifier | Identificador |
| UserId | nvarchar(450) | Propietario |
| Name | nvarchar(100) | Nombre |
| Type | int | `Income` = 1, `Expense` = 2 |
| IsActive | bit | Estado; comienza activa |
| CreatedAt | datetime2 | Fecha de creación, en UTC |
| UpdatedAt | datetime2 | Última modificación, en UTC |

- Un usuario no puede tener dos categorías con el mismo nombre y tipo, aunque una esté desactivada.
- El tipo no puede modificarse después de crear la categoría.
- Las categorías no se eliminan: se desactivan. Para volver a utilizar una, se reactiva la existente en lugar de crear otra.

### 3.4. Transaction

| Campo | Tipo | Descripción |
|---|---|---|
| Id | uniqueidentifier | Identificador |
| UserId | nvarchar(450) | Propietario |
| AccountId | uniqueidentifier | Cuenta del usuario |
| CategoryId | uniqueidentifier, opcional | Categoría |
| Type | int | `Income` = 1, `Expense` = 2 |
| Amount | decimal(18,2) | Importe, siempre mayor que cero |
| Description | nvarchar(250), opcional | Descripción |
| TransactionDate | date | Fecha del movimiento, sin hora (`DateOnly`) |
| CreatedAt | datetime2 | Fecha de creación, en UTC |
| UpdatedAt | datetime2 | Última modificación, en UTC |

- El tipo determina si el importe suma o resta; nunca se guardan importes negativos.
- El tipo puede modificarse; la categoría debe ser del nuevo tipo o quitarse (BR-020).
- La categoría es opcional para permitir movimientos sin clasificar.
- `TransactionDate` admite cualquier fecha, incluidas las futuras.

## 4. Relaciones

| Origen | Destino | Cardinalidad | Clave foránea |
|---|---|---|---|
| Account | ApplicationUser | 1 a 1 | `UserId` |
| Category | ApplicationUser | N a 1 | `UserId` |
| Transaction | Account | N a 1 | `(AccountId, UserId)` |
| Transaction | Category | N a 0..1 | `(CategoryId, UserId, Type)` |

Las claves foráneas compuestas hacen que la propia base de datos impida:

- Asociar un movimiento a una cuenta o categoría de otro usuario.
- Asociar un movimiento a una categoría de distinto tipo.

Cuando `CategoryId` es nulo, la relación con la categoría no se verifica.

`Transaction.UserId` no necesita una clave foránea directa a `AspNetUsers`: su validez queda garantizada a través de la cuenta.

Ninguna de estas relaciones elimina en cascada (`NO ACTION`). La eliminación de usuarios no forma parte del MVP.

## 5. Restricciones e índices

### 5.1. Restricciones

| Tabla | Restricción | Propósito |
|---|---|---|
| Accounts | Única `(Id, UserId)` | Destino de la clave foránea compuesta |
| Categories | Única `(Id, UserId, Type)` | Destino de la clave foránea compuesta |
| Categories | `Type IN (1, 2)` | Tipo válido |
| Transactions | `Type IN (1, 2)` | Tipo válido |
| Transactions | `Amount > 0` | Importe positivo (BR-001) |

### 5.2. Índices

| Tabla | Índice | Propósito |
|---|---|---|
| Accounts | Único `UserId` | Una cuenta por usuario (FR-008) |
| Categories | Único `(UserId, Type, Name)` | Evitar duplicados y listar por tipo |
| Transactions | `(UserId, TransactionDate, CreatedAt)` | Historial y filtros por fecha |
| Transactions | `(AccountId, UserId)` | Clave foránea y cálculo del saldo |
| Transactions | `(CategoryId, UserId, Type)` | Clave foránea y filtro por categoría |

El índice único de `Categories` no se filtra por `IsActive`: la restricción alcanza también a las categorías desactivadas.

Los nombres se comparan con la intercalación predeterminada de SQL Server, que no distingue mayúsculas pero sí acentos: `Comida` y `comida` son el mismo nombre, `Café` y `Cafe` no.

No se crea un índice para la búsqueda por descripción: opera sobre los movimientos de un solo usuario.

## 6. Reglas de negocio y persistencia

### 6.1. Propiedad de los datos

La API obtiene el identificador del usuario autenticado y lo utiliza para filtrar y validar todas las operaciones. Nunca se acepta el propietario desde el frontend.

Las restricciones de la base de datos complementan estas validaciones, no las reemplazan.

### 6.2. Registro y creación de la cuenta

El usuario y su cuenta se crean dentro de una misma transacción de base de datos. Si falla cualquiera de las dos operaciones, se revierten ambas (BR-011).

Identity guarda el usuario por su cuenta, por lo que se requiere una transacción explícita que abarque ambas operaciones. La cookie de autenticación se genera únicamente después de confirmarla.

### 6.3. Importes y saldo

- Los importes se representan con `decimal` en C# y `decimal(18,2)` en SQL Server.
- El backend rechaza importes con más de dos decimales, para evitar redondeos silenciosos.
- El importe de un movimiento no puede superar 999.999.999.999,99, y el saldo inicial admite valores entre −999.999.999.999,99 y 999.999.999.999,99. Es un rango menor que el de la columna, para que el frontend pueda representar los importes sin perder centavos.
- El saldo actual no se almacena. Se calcula siempre así:

> Saldo actual = saldo inicial + ingresos − gastos

- El cálculo incluye todos los movimientos, sin importar su fecha.
- El saldo inicial puede editarse aunque existan movimientos. El cambio modifica el saldo actual, pero no altera los movimientos registrados.

### 6.4. Fechas

- `TransactionDate` es una fecha de calendario y no se convierte entre zonas horarias (BR-014).
- `CreatedAt` y `UpdatedAt` se guardan en UTC. Al crear un registro, ambas tienen el mismo valor.
- `datetime2` no conserva la zona horaria: al leer estos valores deben marcarse como UTC, para que la API los devuelva como tales.
- La conversión a hora local se realiza únicamente al mostrarlas en la interfaz.

### 6.5. Categorías desactivadas

- Una categoría desactivada no puede asignarse a movimientos nuevos (BR-013), ni a un movimiento existente que no la tuviera.
- Los movimientos que ya la utilizan la conservan y la siguen mostrando (BR-012), y pueden editarse sin cambiarla.

### 6.6. Eliminación de movimientos

Los movimientos se eliminan físicamente, previa confirmación en la interfaz (FR-028). El saldo refleja el cambio automáticamente porque se calcula.

### 6.7. Consulta de movimientos

- Orden predeterminado: `TransactionDate` descendente y, para una misma fecha, `CreatedAt` descendente.
- Filtros independientes y combinables: rango de fechas, categoría y tipo.
- Búsqueda de texto únicamente sobre `Description`.

## 7. Migraciones

- `InitialIdentity`: tablas de Identity. Aplicada.
- `AddAccounts`: tabla `Accounts` y creación de la cuenta de los usuarios ya registrados. Aplicada.
- `AddCategories`: tabla `Categories`. Aplicada.
- `AddTransactions`: tabla `Transactions`, con sus claves foráneas compuestas. Aplicada.
- Antes de aplicar cada migración nueva se verificará que las migraciones anteriores permanezcan intactas y que la migración no vuelva a crear ni modifique las tablas de Identity.

## 8. Evolución futura

El modelo podrá ampliarse sin rehacer lo existente. Por ejemplo, para admitir varias cuentas se eliminaría el índice único de `Accounts.UserId`, ya que cada movimiento referencia su cuenta.

Las cuentas múltiples, las transferencias y las demás funcionalidades futuras no forman parte de este diseño.
