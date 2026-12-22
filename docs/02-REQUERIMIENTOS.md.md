# **MiFin — Requirements**

**Estado:** Borrador inicial  
**Versión:** 1.0  
**Última actualización:** 2026-12-22

## **1\. Introducción**

Este documento define los requisitos iniciales del sistema.

Los requisitos están identificados mediante códigos para facilitar su seguimiento durante el diseño, desarrollo y testing.

* `FR`: Functional Requirement.  
* `NFR`: Non-Functional Requirement.

## **2\. Requisitos funcionales**

### **2.1. Cuentas**

**FR-001 — Crear cuenta**

El sistema deberá permitir crear una cuenta financiera.

Cada cuenta deberá tener:

* Nombre.  
* Tipo de cuenta.  
* Saldo inicial.  
* Moneda.  
* Estado (activa o inactiva).

**FR-002 — Consultar cuentas**

El usuario deberá poder visualizar las cuentas registradas y sus saldos actuales.

**FR-003 — Modificar cuenta**

El usuario deberá poder modificar los datos descriptivos de una cuenta.

**FR-004 — Desactivar cuenta**

El usuario deberá poder desactivar una cuenta sin eliminar su historial de movimientos.

### **2.2. Transacciones**

**FR-005 — Registrar ingreso**

El sistema deberá permitir registrar un ingreso asociado a una cuenta.

**FR-006 — Registrar gasto**

El sistema deberá permitir registrar un gasto asociado a una cuenta.

**FR-007 — Consultar transacciones**

El sistema deberá mostrar un historial de movimientos ordenado por fecha.

**FR-008 — Modificar transacción**

El usuario deberá poder modificar una transacción existente.

**FR-009 — Eliminar transacción**

El usuario deberá poder eliminar una transacción, solicitando confirmación antes de hacerlo.

**FR-010 — Filtrar transacciones**

El usuario deberá poder filtrar movimientos por:

* Rango de fechas.  
* Cuenta.  
* Categoría.  
* Tipo de movimiento.

### **2.3. Categorías**

**FR-011 — Administrar categorías**

El sistema deberá permitir crear, modificar y desactivar categorías.

**FR-012 — Clasificar transacciones**

Cada transacción podrá asociarse a una categoría.

Las categorías deberán distinguirse entre ingresos y gastos.

### **2.4. Dashboard**

**FR-013 — Consultar resumen financierof**

El dashboard deberá mostrar información resumida del período seleccionado:

* Total de ingresos.  
* Total de gastos.  
* Balance del período.  
* Saldo de las cuentas.

**FR-014 — Consultar evolución**

El sistema deberá permitir visualizar la evolución de ingresos y gastos mediante gráficos.

### **2.5. Reportes**

**FR-015 — Consultar resumen mensual**

El usuario deberá poder consultar los ingresos, gastos y balance de un mes determinado.

**FR-016 — Consultar gastos por categoría**

El sistema deberá permitir visualizar cómo se distribuyen los gastos entre las categorías.

## **3\. Requisitos no funcionales**

**NFR-001 — Mantenibilidad**

El código deberá estar organizado de forma que permita modificar y ampliar funcionalidades sin afectar innecesariamente otros módulos.

**NFR-002 — Separación de responsabilidades**

La lógica de negocio no deberá depender directamente de ASP.NET Core, Entity Framework Core ni de componentes del frontend.

**NFR-003 — Persistencia**

Los datos deberán almacenarse de forma persistente en SQL Server.

**NFR-004 — Validación**

Los datos recibidos por la API deberán validarse antes de ejecutar operaciones de negocio.

**NFR-005 — Manejo de errores**

La API deberá devolver respuestas de error consistentes, sin exponer detalles internos de implementación.

**NFR-006 — Testing**

Las funcionalidades principales deberán contar con pruebas automatizadas.

**NFR-007 — Seguridad**

La aplicación deberá evitar exponer credenciales, cadenas de conexión y datos sensibles.

**NFR-008 — Usabilidad**

La interfaz deberá ser clara, consistente y adaptable a diferentes tamaños de pantalla.

## **4\. Reglas de negocio iniciales**

**BR-001 — Montos**

Los importes deberán ser mayores que cero.

**BR-002 — Tipo de transacción**

Una transacción deberá representar un ingreso o un gasto.

**BR-003 — Cuenta obligatoria**

Toda transacción deberá estar asociada a una cuenta.

**BR-004 — Categorías**

Una categoría de gasto no deberá utilizarse para clasificar ingresos, ni viceversa.

**BR-005 — Historial**

Desactivar una cuenta o categoría no deberá eliminar las transacciones históricas asociadas.

**BR-006 — Saldo**

El saldo actual de una cuenta deberá considerar el saldo inicial y los movimientos registrados.

## **5\. Criterios de aceptación**

Los requisitos deberán validarse mediante criterios de aceptación.

Ejemplo para FR-006:

**Escenario: registrar un gasto correctamente**

* Dado que existe una cuenta activa.  
* Cuando el usuario registra un gasto con un importe válido.  
* Entonces el sistema debe guardar la transacción.  
* Y el saldo de la cuenta debe reflejar el gasto.

**Escenario: registrar un gasto con importe inválido**

* Dado que el usuario intenta registrar un gasto.  
* Cuando el importe es cero o negativo.  
* Entonces el sistema debe rechazar la operación.  
* Y debe informar el error de validación.

## **6\. Fuera del alcance inicial**

* Operaciones bancarias automáticas.  
* Conexión directa con entidades financieras.  
* Compra y venta de inversiones.  
* Declaraciones impositivas.  
* Contabilidad empresarial.  
* Multiusuario y permisos avanzados.  
* Inteligencia artificial para analizar gastos.

## **7\. Pendientes de definición**

Los siguientes puntos deberán definirse antes de implementar las funcionalidades correspondientes:

* Tipos de cuenta disponibles.  
* Moneda inicial y estrategia para múltiples monedas.  
* Autenticación y administración de usuarios.  
* Política de eliminación de transacciones.  
* Tratamiento de transferencias entre cuentas.  
* Tratamiento de fechas y zonas horarias.  
* Reglas para editar saldos iniciales.

