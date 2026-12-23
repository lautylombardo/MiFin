# MiFin — Diseño de Base de Datos

**Estado:** Propuesta inicial
**Versión:** 1.0
**Última actualización:** 2026-12-23

## 1. Introducción

Este documento define el diseño inicial de la base de datos de MiFin.

El modelo está pensado para el MVP de finanzas personales y contempla usuarios, cuentas, categorías y movimientos financieros.

La persistencia se realizará utilizando SQL Server y Entity Framework Core.

## 2. Tecnologías

- Motor de base de datos: SQL Server 2022.
- ORM: Entity Framework Core 10.
- Base de datos: `MiFinDb`.
- Contexto principal: `MiFinDbContext`.
- Migraciones: Entity Framework Core Migrations.

## 3. Entidades principales

El modelo inicial estará compuesto por las siguientes entidades:

- `ApplicationUser`: usuario registrado y autenticado.
- `Account`: cuenta o medio donde el usuario administra su dinero.
- `Category`: categoría utilizada para clasificar movimientos.
- `Transaction`: ingreso o gasto registrado.

## 4. Diseño de entidades

### 4.1. ApplicationUser

Representa al usuario de la aplicación.

Se implementará utilizando ASP.NET Core Identity, mediante una clase que extienda `IdentityUser`.

Datos principales:

- `Id`: identificador del usuario.
- `Email`: correo electrónico.
- `UserName`: identificador interno utilizado por Identity.
- `CreatedAt`: fecha de registro.

La contraseña y sus mecanismos de seguridad serán administrados por Identity. No se almacenarán contraseñas en texto plano ni se creará una tabla de usuarios propia.

### 4.2. Account

Representa una cuenta financiera perteneciente a un usuario.

Campos:

| Campo | Tipo | Descripción |
|---|---|---|
| Id | uniqueidentifier | Identificador |
| UserId | nvarchar | Propietario |
| Name | nvarchar(100) | Nombre |
| Type | int | Tipo de cuenta |
| InitialBalance | decimal(18,2) | Saldo inicial |
| IsActive | bit | Estado |
| CreatedAt | datetime2 | Fecha de creación |
| UpdatedAt | datetime2 | Última modificación |

Tipos de cuenta:

- `Cash`: efectivo.
- `BankAccount`: cuenta bancaria.
- `DigitalWallet`: billetera virtual.

El saldo actual se calculará utilizando el saldo inicial y los movimientos asociados.

No se almacenará un saldo actual independiente en esta primera versión, para evitar inconsistencias entre el saldo y el historial de movimientos.

### 4.3. Category

Representa una categoría perteneciente a un usuario.

Campos:

| Campo | Tipo | Descripción |
|---|---|---|
| Id | uniqueidentifier | Identificador |
| UserId | nvarchar | Propietario |
| Name | nvarchar(100) | Nombre |
| Type | int | Tipo de categoría |
| IsActive | bit | Estado |
| CreatedAt | datetime2 | Fecha de creación |
| UpdatedAt | datetime2 | Última modificación |

Tipos de categoría:

- `Income`: ingreso.
- `Expense`: gasto.

Una categoría solamente podrá utilizarse en movimientos del mismo tipo.

Por ejemplo, una categoría de tipo `Expense` no podrá asociarse a un ingreso.

### 4.4. Transaction

Representa un movimiento financiero, ya sea un ingreso o un gasto.

Campos:

| Campo | Tipo | Descripción |
|---|---|---|
| Id | uniqueidentifier | Identificador |
| UserId | nvarchar | Propietario |
| AccountId | uniqueidentifier | Cuenta asociada |
| CategoryId | uniqueidentifier, nullable | Categoría |
| Type | int | Tipo de movimiento |
| Amount | decimal(18,2) | Importe |
| Description | nvarchar(250), nullable | Descripción |
| TransactionDate | date | Fecha del movimiento |
| CreatedAt | datetime2 | Fecha de creación |
| UpdatedAt | datetime2 | Última modificación |

Tipos de movimiento:

- `Income`: ingreso.
- `Expense`: gasto.

El importe siempre deberá ser mayor que cero. El tipo de movimiento determinará si el importe suma o resta al saldo de la cuenta.

La categoría será opcional para permitir registrar movimientos sin clasificar.

## 5. Relaciones

Las relaciones principales serán:

- Un usuario puede tener muchas cuentas.
- Un usuario puede tener muchas categorías.
- Un usuario puede tener muchos movimientos.
- Una cuenta puede tener muchos movimientos.
- Una categoría puede estar asociada a muchos movimientos.
- Un movimiento pertenece a una sola cuenta.
- Un movimiento puede tener una categoría o ninguna.

Todas las entidades financieras deberán conservar la referencia al usuario propietario.

Las relaciones deberán garantizar que un movimiento no pueda asociarse a una cuenta o categoría perteneciente a otro usuario.

## 6. Reglas de negocio y persistencia

### 6.1. Propiedad de los datos

Cada cuenta, categoría y movimiento deberá pertenecer a un usuario.

La API deberá obtener el identificador del usuario autenticado y utilizarlo para filtrar y validar las operaciones.

No será suficiente con recibir un identificador desde el frontend.

Alcance de movimientos entre cuentas

El MVP permitirá registrar ingresos y gastos asociados a cuentas personales.

No se contemplarán transferencias entre cuentas en esta etapa. Esta funcionalidad podrá incorporarse posteriormente sin modificar el concepto principal de movimientos financieros.

### 6.2. Importes