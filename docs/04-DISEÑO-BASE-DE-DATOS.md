# **MiFin — Database Design**

**Estado:** Borrador inicial  
**Versión:** 1.0  
**Última actualización:** 2026-12-22

## **1\. Objetivo**

Definir el modelo de datos inicial para soportar las funcionalidades del MVP.

El modelo deberá ser sencillo, consistente y extensible.

## **2\. Entidades principales**

### **2.1. Account**

Representa una cuenta financiera del usuario.

| Campo | Tipo conceptual | Descripción |
| ----- | ----- | ----- |
| Id | UniqueIdentifier | Identificador |
| Name | String | Nombre de la cuenta |
| AccountType | Enum | Tipo de cuenta |
| InitialBalance | Decimal | Saldo inicial |
| CurrencyCode | String | Código de moneda |
| IsActive | Boolean | Estado |
| CreatedAt | DateTime | Fecha de creación |
| UpdatedAt | DateTime | Última modificación |

### **2.2. Category**

Representa una categoría utilizada para clasificar transacciones.

| Campo | Tipo conceptual | Descripción |
| ----- | ----- | ----- |
| Id | UniqueIdentifier | Identificador |
| Name | String | Nombre |
| Type | Enum | Income o Expense |
| IsActive | Boolean | Estado |
| CreatedAt | DateTime | Fecha de creación |
| UpdatedAt | DateTime | Última modificación |

### **2.3. Transaction**

Representa un ingreso o gasto registrado en una cuenta.

| Campo | Tipo conceptual | Descripción |
| ----- | ----- | ----- |
| Id | UniqueIdentifier | Identificador |
| AccountId | UniqueIdentifier | Cuenta asociada |
| CategoryId | UniqueIdentifier? | Categoría opcional |
| Type | Enum | Income o Expense |
| Amount | Decimal | Importe |
| Description | String | Descripción |
| TransactionDate | DateTime | Fecha del movimiento |
| CreatedAt | DateTime | Fecha de creación |
| UpdatedAt | DateTime | Última modificación |

## **3\. Relaciones**

* Una cuenta puede tener muchas transacciones.  
* Una categoría puede estar asociada a muchas transacciones.  
* Una transacción pertenece a una única cuenta.  
* Una transacción puede tener una categoría o no tenerla.

## **4\. Representación conceptual**

```
Account
  |
  | 1
  |
  | N
Transaction
  |
  | N
  |
  | 1
Category
```

La relación entre Transaction y Category será opcional.

## **5\. Reglas de persistencia**

* Los importes se almacenarán utilizando un tipo decimal, nunca float o double.  
* La precisión y escala deberán definirse explícitamente en Entity Framework Core.  
* Las claves primarias serán identificadores únicos.  
* Las relaciones deberán configurarse mediante claves foráneas.  
* Las cuentas y categorías podrán desactivarse sin perder su historial.  
* Las migraciones deberán utilizarse para modificar el esquema.

## **6\. Cálculo de saldos**

El saldo actual de una cuenta se calculará considerando:

Saldo actual \= Saldo inicial \+ Ingresos \- Gastos.

Los movimientos deberán impactar únicamente en la cuenta a la que pertenecen.

El cálculo deberá centralizarse en la lógica de aplicación o dominio correspondiente, evitando mantener saldos duplicados sin una estrategia de consistencia definida.

## **7\. Consideraciones monetarias**

Los valores monetarios deberán almacenarse con precisión decimal.

No se deberán realizar cálculos monetarios utilizando tipos de punto flotante binario.

El código de moneda deberá permitir identificar la moneda utilizada en cada cuenta.

La conversión entre monedas no forma parte del MVP.

## **8\. Decisiones pendientes**

Antes de implementar el modelo definitivo deberán resolverse:

* Lista de tipos de cuenta.  
* Moneda inicial del sistema.  
* Si se permitirán categorías personalizadas y categorías predeterminadas.  
* Si las transferencias se modelarán como una entidad independiente.  
* Si se permitirá modificar el saldo inicial luego de registrar movimientos.  
* Estrategia de usuarios y propiedad de las cuentas.  
* Política de eliminación lógica o física.

## **9\. Evolución futura**

El modelo podrá ampliarse con nuevas entidades, por ejemplo:

* User.  
* Budget.  
* SavingsGoal.  
* Investment.  
* Transfer.  
* Currency.  
* BusinessWorkspace.

Estas entidades no deberán agregarse hasta que exista un requisito concreto que las justifique.

