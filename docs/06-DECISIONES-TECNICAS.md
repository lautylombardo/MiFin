# **MiFin Manager — Architecture Decision Records**

**Estado:** Borrador inicial  
**Versión:** 1.0  
**Última actualización:** 2026-12-22

Este documento registra las decisiones técnicas importantes del proyecto y sus justificaciones.

Las decisiones podrán revisarse si aparecen nuevos requisitos o limitaciones.

---

## **ADR-001 — Utilizar Clean Architecture**

**Estado:** Aceptada

### **Contexto**

El proyecto debe permitir incorporar funcionalidades progresivamente y mantener separadas las reglas de negocio de los detalles técnicos.

### **Decisión**

Utilizar Clean Architecture con cuatro proyectos:

* Api.  
* Application.  
* Domain.  
* Infrastructure.

### **Consecuencias**

Ventajas:

* Separación de responsabilidades.  
* Mayor facilidad para probar la lógica de negocio.  
* Menor acoplamiento con frameworks y herramientas externas.

Desventajas:

* Mayor estructura inicial.  
* Más archivos y configuraciones.  
* Puede generar complejidad si se aplica de forma excesiva.

La arquitectura deberá mantenerse simple y adaptada al tamaño del proyecto.

---

## **ADR-002 — Utilizar SQL Server**

**Estado:** Aceptada

### **Contexto**

El desarrollador ya tiene experiencia trabajando con SQL Server y Entity Framework Core.

### **Decisión**

Utilizar SQL Server como motor de base de datos inicial.

### **Consecuencias**

* Reutilización de conocimientos existentes.  
* Integración directa con Entity Framework Core.  
* Menor curva de aprendizaje en la etapa inicial.

No se descarta evaluar otros motores en el futuro.

---

## **ADR-003 — Utilizar React y TypeScript**

**Estado:** Aceptada

### **Contexto**

El sistema requiere una interfaz web interactiva y el desarrollador busca profundizar sus conocimientos de frontend.

### **Decisión**

Utilizar React con TypeScript y Vite.

Material UI será la biblioteca inicial de componentes.

### **Consecuencias**

* Separación entre frontend y backend.  
* Tipado estático en el frontend.  
* Desarrollo de componentes reutilizables.  
* Mayor facilidad para mantener la interfaz a medida que crece.

---

## **ADR-004 — Comenzar con un monolito**

**Estado:** Aceptada

### **Contexto**

El proyecto comienza como una aplicación personal con un alcance reducido.

No existe una necesidad actual de distribuir funcionalidades entre servicios independientes.

### **Decisión**

Desarrollar un monolito modular con una API REST.

### **Consecuencias**

* Menor complejidad de infraestructura.  
* Desarrollo y despliegue más sencillos.  
* Menor cantidad de componentes que mantener.

La separación modular deberá permitir una evolución futura sin asumir que será necesario migrar a microservicios.

---

## **ADR-005 — Utilizar Docker para el entorno local**

**Estado:** Aceptada

### **Contexto**

Se busca reproducibilidad del entorno y facilidad para levantar los servicios necesarios.

### **Decisión**

Utilizar Docker y Docker Compose, comenzando por SQL Server.

### **Consecuencias**

* Entorno de desarrollo más reproducible.  
* Menor dependencia de instalaciones locales específicas.  
* Facilidad para incorporar otros servicios cuando sean necesarios.

La configuración inicial deberá mantenerse liviana.

---

## **ADR-006 — Incorporar testing desde el inicio**

**Estado:** Aceptada

### **Contexto**

El proyecto también tiene un objetivo educativo: aprender a desarrollar software con buenas prácticas.

### **Decisión**

Incorporar pruebas automatizadas progresivamente.

Backend:

* xUnit.

Frontend:

* Vitest.  
* React Testing Library.

### **Consecuencias**

* Mayor confianza al modificar funcionalidades.  
* Detección temprana de errores.  
* Aprendizaje de testing durante el desarrollo, en lugar de dejarlo para el final.

---

## **ADR-007 — Evitar complejidad prematura**

**Estado:** Aceptada

### **Contexto**

El proyecto puede evolucionar hacia una plataforma más amplia, pero el MVP tiene un alcance personal y reducido.

### **Decisión**

No incorporar tecnologías o patrones avanzados sin una necesidad concreta.

Inicialmente se evitarán:

* Microservicios.  
* Redis.  
* CQRS.  
* MediatR.  
* Event sourcing.  
* Sistemas de mensajería.  
* Abstracciones genéricas innecesarias.

### **Consecuencias**

* Menor complejidad inicial.  
* Mayor foco en las funcionalidades principales.  
* Posibilidad de incorporar herramientas cuando aporten un beneficio real.

---

## **Cómo registrar nuevas decisiones**

Cada decisión importante deberá documentar:

1. Contexto y problema.  
2. Alternativas consideradas.  
3. Decisión tomada.  
4. Consecuencias positivas y negativas.  
5. Estado de la decisión.

Cuando una decisión sea reemplazada, no deberá desaparecer su historial: se deberá registrar una nueva decisión que la sustituya.

