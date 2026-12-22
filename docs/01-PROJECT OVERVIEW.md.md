# **MiFin — Project Overview**

**Estado:** Borrador inicial  
**Versión:** 1.0  
**Última actualización:** 2026-12-22

## **1\. Descripción del proyecto**

MiFin es una aplicación web destinada inicialmente a la administración de finanzas personales.

Su objetivo es permitir que una persona registre y consulte sus ingresos, gastos, cuentas y movimientos financieros desde un único lugar.

El proyecto comenzará como una herramienta sencilla que pueda utilizarse en la vida cotidiana. Su arquitectura deberá permitir incorporar nuevas funcionalidades progresivamente, sin introducir complejidad innecesaria desde el comienzo.

A largo plazo, el sistema podrá evolucionar hacia una plataforma más amplia que contemple tanto finanzas personales como necesidades financieras de pequeños negocios.

## **2\. Objetivos**

* Centralizar la información financiera personal.  
* Registrar ingresos y gastos.  
* Administrar distintas cuentas.  
* Clasificar movimientos mediante categorías.  
* Consultar balances e historiales.  
* Visualizar información financiera mediante reportes.  
* Construir una base técnica mantenible y extensible.

## **3\. Usuarios objetivo**

### **Etapa inicial**

Una persona que necesita organizar sus finanzas personales y comprender mejor sus ingresos, gastos y capacidad de ahorro.

### **Evolución futura**

Emprendedores y pequeños negocios que necesiten administrar sus movimientos financieros y obtener una visión general de su situación económica.

## **4\. Alcance del MVP**

La primera versión deberá incluir:

* Registro y administración de cuentas.  
* Registro de ingresos y gastos.  
* Categorías para clasificar movimientos.  
* Historial de transacciones.  
* Búsqueda y filtros.  
* Dashboard con información resumida.  
* Reportes mensuales básicos.

El objetivo del MVP no es reemplazar un sistema contable ni ofrecer asesoramiento financiero. Es proporcionar una herramienta práctica de seguimiento y organización.

## **5\. Tecnologías principales**

### **Backend**

* C\#  
* .NET 10  
* ASP.NET Core Web API  
* Entity Framework Core  
* SQL Server  
* Clean Architecture

### **Frontend**

* React  
* TypeScript  
* Vite  
* Material UI  
* TanStack Query  
* React Hook Form  
* Zod  
* Recharts

### **Calidad y herramientas**

* xUnit  
* Vitest  
* React Testing Library  
* Docker  
* Docker Compose  
* Git  
* GitHub Actions  
* OpenAPI / Swagger

Las versiones concretas de los paquetes se definirán al inicializar cada proyecto.

## **6\. Principios de arquitectura**

* Utilizar Clean Architecture como organización general del backend.  
* Mantener una arquitectura monolítica modular.  
* Separar las responsabilidades de dominio, aplicación, infraestructura y presentación.  
* Mantener la lógica de negocio independiente de la interfaz y de la base de datos.  
* Utilizar una API REST para la comunicación entre frontend y backend.  
* Evitar abstracciones y dependencias que no aporten valor al alcance actual.

## **7\. Evolución futura**

Las siguientes funcionalidades podrán evaluarse después del MVP:

* Presupuestos mensuales.  
* Objetivos de ahorro.  
* Seguimiento de inversiones.  
* Proyecciones financieras.  
* Gestión de múltiples monedas.  
* Exportación de información.  
* Usuarios y espacios de trabajo.  
* Gestión de clientes y proveedores.  
* Cuentas por cobrar y por pagar.  
* Reportes financieros empresariales.

Estas funcionalidades no forman parte del alcance inicial.

## **8\. Visión del producto**

Construir una herramienta de finanzas personales útil desde su primera versión, que pueda evolucionar gradualmente hacia una plataforma financiera más completa sin perder claridad, simplicidad ni mantenibilidad.

