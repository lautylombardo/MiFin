# **MiFin Manager — Architecture**

**Estado:** Borrador inicial  
**Versión:** 1.0  
**Última actualización:** 2026-12-22

## **1\. Objetivo**

Definir la estructura técnica del sistema y las responsabilidades de sus principales componentes.

La arquitectura deberá permitir desarrollar el MVP de forma sencilla, manteniendo una separación clara entre las reglas de negocio y los detalles técnicos.

## **2\. Arquitectura general**

El sistema utilizará una arquitectura cliente-servidor:

* Frontend: aplicación web desarrollada con React.  
* Backend: API REST desarrollada con ASP.NET Core.  
* Database: SQL Server.

El backend seguirá los principios de Clean Architecture.

Se comenzará con un monolito modular. No se utilizarán microservicios en la etapa inicial.

## **3\. Backend**

El backend estará organizado en cuatro proyectos.

### **3.1. PersonalFinance.Api**

Responsabilidad: presentación y exposición de endpoints HTTP.

Contendrá:

* Controllers o endpoints.  
* Configuración de dependencias.  
* Middleware.  
* Configuración de autenticación cuando corresponda.  
* Configuración de Swagger/OpenAPI.

No deberá contener reglas de negocio.

### **3.2. PersonalFinance.Application**

Responsabilidad: coordinar los casos de uso del sistema.

Contendrá:

* Services o handlers de aplicación.  
* DTOs.  
* Interfaces de repositorios.  
* Validaciones de aplicación.  
* Lógica de coordinación de operaciones.

No deberá depender de Infrastructure ni de la capa API.

### **3.3. PersonalFinance.Domain**

Responsabilidad: representar el dominio y sus reglas principales.

Contendrá:

* Entidades.  
* Value Objects cuando sean necesarios.  
* Enums.  
* Reglas de negocio.  
* Excepciones propias del dominio.

Esta capa no deberá depender de las demás capas del sistema.

### **3.4. PersonalFinance.Infrastructure**

Responsabilidad: implementar los detalles técnicos externos.

Contendrá:

* DbContext de Entity Framework Core.  
* Configuraciones de entidades.  
* Implementaciones de repositorios.  
* Migraciones.  
* Acceso a SQL Server.  
* Integraciones externas futuras.

## **4\. Dependencias entre capas**

La dirección de dependencias deberá respetar el siguiente esquema:

* Api depende de Application.  
* Api configura y utiliza Infrastructure.  
* Application depende de Domain.  
* Infrastructure depende de Application y Domain.  
* Domain no depende de ninguna otra capa del proyecto.

Las interfaces deberán ubicarse en la capa que define la necesidad, mientras que sus implementaciones concretas podrán vivir en Infrastructure.

## **5\. Estructura propuesta del backend**

```
backend/
└── PersonalFinance.sln
    ├── src/
    │   ├── PersonalFinance.Api/
    │   ├── PersonalFinance.Application/
    │   ├── PersonalFinance.Domain/
    │   └── PersonalFinance.Infrastructure/
    └── tests/
        ├── PersonalFinance.UnitTests/
        └── PersonalFinance.IntegrationTests/
```

Los proyectos de testing se incorporarán progresivamente.

## **6\. Frontend**

El frontend utilizará:

* React.  
* TypeScript.  
* Vite.  
* Material UI.  
* TanStack Query.  
* React Hook Form.  
* Zod.  
* Recharts.

Responsabilidades:

* Mostrar información financiera.  
* Capturar datos del usuario.  
* Validar formularios.  
* Consumir la API.  
* Presentar reportes y gráficos.  
* Gestionar estados de carga y errores.

Estructura inicial sugerida:

```
frontend/
└── src/
    ├── components/
    ├── features/
    │   ├── accounts/
    │   ├── transactions/
    │   ├── categories/
    │   └── dashboard/
    ├── hooks/
    ├── services/
    ├── types/
    ├── layouts/
    └── routes/
```

La estructura podrá evolucionar según el crecimiento del frontend.

## **7\. Comunicación**

El frontend se comunicará con el backend mediante HTTP y JSON.

La API seguirá convenciones REST y documentará sus endpoints mediante OpenAPI.

## **8\. Persistencia**

Entity Framework Core será el ORM principal.

SQL Server será el motor de base de datos inicial.

Las modificaciones del esquema deberán gestionarse mediante migraciones.

## **9\. Testing**

### **Backend**

* xUnit para pruebas unitarias.  
* Pruebas de integración para endpoints y persistencia.  
* Validación de reglas de negocio.

### **Frontend**

* Vitest.  
* React Testing Library.

Se priorizarán pruebas de comportamiento y casos de uso importantes.

## **10\. Infraestructura y despliegue**

Docker se utilizará para facilitar la ejecución del entorno de desarrollo.

Docker Compose permitirá levantar los servicios necesarios, comenzando por SQL Server.

GitHub Actions se utilizará posteriormente para automatizar compilaciones y pruebas.

## **11\. Principios de diseño**

* Mantener el dominio independiente de la infraestructura.  
* Evitar lógica de negocio dentro de Controllers.  
* Evitar acceso directo a la base de datos desde el frontend.  
* Evitar duplicación de reglas de negocio.  
* No introducir patrones o librerías sin una necesidad concreta.  
* Preferir soluciones simples y explícitas.  
* Documentar decisiones arquitectónicas importantes.

