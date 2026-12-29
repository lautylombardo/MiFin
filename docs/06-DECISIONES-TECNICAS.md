# MiFin — Decisiones Técnicas

**Estado:** En desarrollo
**Versión:** 1.10
**Última actualización:** 2026-12-29

## 1. Objetivo

Este documento registra las principales decisiones técnicas y de diseño adoptadas durante el desarrollo de MiFin.

Su objetivo es mantener criterios consistentes, evitar decisiones contradictorias y documentar los motivos detrás de las elecciones realizadas.

El proyecto prioriza la simplicidad y la mantenibilidad durante el MVP, permitiendo incorporar nuevas funcionalidades cuando exista una necesidad concreta.

## 2. Enfoque general

**DEC-001 — Desarrollo incremental**

El desarrollo se realizará en etapas pequeñas y verificables.

Cada funcionalidad se implementará de forma vertical, contemplando backend, persistencia, frontend y pruebas correspondientes.

**DEC-002 — Simplicidad inicial**

MiFin comenzará como una aplicación personal para el control de gastos y movimientos financieros.

No se incorporarán funcionalidades avanzadas ni abstracciones innecesarias durante el MVP.

**DEC-003 — Evolución progresiva**

La solución deberá permitir futuras ampliaciones, pero no se implementarán anticipadamente funcionalidades que todavía no formen parte de las necesidades del proyecto.

## 3. Arquitectura

**DEC-004 — Clean Architecture**

El backend utilizará una estructura de cuatro proyectos:

- `MiFin.Api`
- `MiFin.Application`
- `MiFin.Domain`
- `MiFin.Infrastructure`

Cada proyecto tendrá responsabilidades diferenciadas y dependencias controladas.

**DEC-005 — Monolito modular**

La aplicación comenzará como un monolito modular.

No se utilizarán microservicios durante el MVP.

**DEC-006 — API REST**

El frontend se comunicará con el backend mediante una API REST.

No se permitirá el acceso directo del frontend a SQL Server.

## 4. Backend

**DEC-007 — Tecnologías**

Se utilizarán:

- C#.
- .NET 10.
- ASP.NET Core Web API.
- Entity Framework Core 10.
- SQL Server 2022.

**DEC-008 — Persistencia**

Entity Framework Core será el mecanismo principal de acceso a datos.

Las modificaciones del esquema se administrarán mediante migraciones.

**DEC-009 — Separación de responsabilidades**

Las reglas de negocio no deberán depender de los detalles de infraestructura.

Los endpoints no deberán concentrar la lógica de negocio ni acceder directamente a la base de datos.

**DEC-010 — Validaciones**

Las validaciones deberán realizarse en el backend.

El frontend podrá incorporar validaciones adicionales para mejorar la experiencia de usuario, pero no reemplazará las validaciones del servidor.

## 5. Autenticación y usuarios

**DEC-011 — ASP.NET Core Identity**

La autenticación se implementará utilizando ASP.NET Core Identity.

No se desarrollará un sistema propio de almacenamiento y administración de contraseñas.

**DEC-012 — Credenciales**

El acceso inicial utilizará:

- Email.
- Contraseña.

No se incorporará un nombre de usuario independiente como credencial de acceso.

**DEC-013 — Seguridad inicial**

No se implementará autenticación de dos factores durante el MVP.

Se utilizarán los mecanismos de seguridad proporcionados por Identity.

**DEC-014 — Propiedad de los datos**

Los recursos financieros estarán asociados al usuario autenticado.

El backend será responsable de verificar que cada usuario solamente pueda acceder y modificar sus propios datos.

**DEC-032 — Autenticación mediante cookies**

Las sesiones se administrarán mediante las cookies de ASP.NET Core Identity.

El único cliente previsto es la aplicación web en React, por lo que no se implementará JWT propio en el alcance inicial. El navegador enviará la cookie automáticamente y no será necesario emitir, renovar ni almacenar tokens manualmente.

El frontend y la API compartirán el mismo origen, porque forman parte de una única aplicación:

- En desarrollo, Vite redirigirá las solicitudes a `/api` hacia la API mediante su proxy.
- En producción, ambos se servirán desde el mismo dominio.

Por lo tanto, no se habilitará CORS. Esta decisión reemplaza la previsión inicial de utilizar CORS con credenciales.

**DEC-033 — Registro transaccional**

El usuario y su cuenta personal se crearán en una misma transacción de base de datos. Si falla cualquiera de las dos operaciones, se revertirán ambas.

La cookie de autenticación se generará únicamente después de confirmar la transacción.

Esto evita que existan usuarios registrados sin cuenta.

**DEC-038 — Protección del inicio de sesión**

Después de 5 intentos fallidos consecutivos, el usuario quedará bloqueado durante 5 minutos. Se utilizará el mecanismo de Identity, sin lógica propia.

El inicio de sesión devolverá la misma respuesta 401 cuando el email no exista, la contraseña sea incorrecta o el usuario esté bloqueado, para no revelar qué emails están registrados. Como consecuencia, una persona bloqueada no recibirá un aviso específico.

El registro sí responde 409 cuando el email ya existe. Evitarlo requeriría verificación por email, que está fuera del MVP.

**DEC-039 — Duración y cierre de la sesión**

Se utilizará una cookie de sesión del navegador, no persistente y sin opción «Recordarme». El ticket de autenticación que contiene tiene una expiración interna de 14 días con renovación deslizante, según los valores predeterminados de ASP.NET Core.

El cierre de sesión no requerirá autorización y responderá 204 también cuando no exista una sesión, por lo que podrá repetirse sin error.

El cierre es local: elimina la cookie del navegador, pero no revoca copias obtenidas previamente, que seguirán siendo válidas hasta que venza su ticket. Se acepta esta limitación durante el MVP. Revocarlas exigiría cerrar todas las sesiones del usuario o almacenar las sesiones en el servidor.

**DEC-040 — Protección CSRF**

El navegador envía la cookie de sesión automáticamente, por lo que compartir el origen no alcanza para descartar solicitudes falsificadas. Se utilizará el mecanismo antiforgery de ASP.NET Core:

- `GET /api/auth/csrf-token` devolverá un token y establecerá una cookie antiforgery `HttpOnly`.
- Toda solicitud que no sea de lectura deberá enviar el token en el encabezado `X-CSRF-TOKEN`, incluidos el registro, el inicio y el cierre de sesión. Si falta o no es válido, la API responderá 400 con el código `invalid_csrf_token`.
- La validación se aplicará de forma global, para que los endpoints nuevos queden protegidos sin configuración adicional.

El token está vinculado al usuario. El cliente de API del frontend centralizará su manejo: obtendrá el token antes de la primera escritura y lo renovará después del registro, el inicio y el cierre de sesión. Si la API lo rechaza, por ejemplo porque venció la sesión, obtendrá otro y repetirá la solicitud una sola vez. Repetirla es seguro porque la API la rechaza antes de procesarla.

## 6. Base de datos y modelo financiero

**DEC-015 — Motor de base de datos**

Se utilizará SQL Server 2022.

La base de datos de desarrollo se denominará `MiFinDb` y se ejecutará mediante Docker Compose.

**DEC-016 — Moneda inicial**

La aplicación utilizará exclusivamente pesos argentinos (ARS).

No se implementará soporte para múltiples monedas durante el MVP.

**DEC-017 — Cuenta única**

Cada usuario tendrá una única cuenta personal, creada automáticamente al registrarse con saldo inicial 0. Un índice único sobre `Account.UserId` lo garantizará.

Su nombre será `Cuenta personal` y no podrá modificarse durante el MVP. La cuenta no tendrá tipo ni estado, porque no cumplen una función en el alcance actual.

La administración de múltiples cuentas se evaluará en una etapa posterior.

**DEC-018 — Movimientos unificados**

Los ingresos y gastos se administrarán desde una única sección denominada `Movimientos`.

Cada movimiento tendrá un tipo que permitirá identificar si representa un ingreso o un gasto.

**DEC-019 — Categorías**

Las categorías permitirán clasificar los movimientos.

Se diferenciarán las categorías de ingresos y gastos para evitar asociaciones incorrectas.

El tipo de una categoría no podrá modificarse después de crearla.

Las categorías no se eliminarán: podrán desactivarse y reactivarse. Una categoría desactivada conservará sus movimientos históricos, pero no podrá asignarse a movimientos nuevos.

No se permitirán categorías con el mismo nombre y tipo para un usuario, aunque una esté desactivada. Para volver a utilizarla, se reactivará la existente.

Los usuarios nuevos comenzarán sin categorías. Las predeterminadas podrán incorporarse más adelante.

Ante un nombre repetido, la API responde 409 con el código `category_name_taken` e incluye la categoría existente, para que el frontend pueda ofrecer reactivarla. El nombre se comprueba antes de guardar, y el índice único resuelve las solicitudes simultáneas con la misma respuesta.

Las categorías de otro usuario responden 404, igual que las inexistentes.

**DEC-020 — Importes monetarios**

Los importes se representarán utilizando `decimal`.

No se utilizarán tipos de punto flotante para almacenar valores monetarios.

**DEC-021 — Cálculo de saldos**

Los saldos se calcularán a partir del saldo inicial y los movimientos registrados.

Se evitará mantener información duplicada que pueda generar inconsistencias.

El saldo inicial podrá ser negativo y editarse incluso después de registrar movimientos. El cambio modificará el saldo actual, pero no los movimientos.

**DEC-034 — Fechas**

La fecha de un movimiento se representará con `DateOnly` en .NET y `date` en SQL Server, sin hora ni zona horaria.

Se permitirán fechas futuras, y esos movimientos formarán parte del saldo actual. Prohibirlas obligaría a determinar el día actual según la zona horaria del usuario.

Las fechas técnicas, como `CreatedAt` y `UpdatedAt`, se almacenarán en UTC y se convertirán a hora local únicamente en la interfaz.

**DEC-035 — Integridad mediante claves foráneas compuestas**

Las relaciones de los movimientos con su cuenta y su categoría incluirán al usuario propietario. La relación con la categoría incluirá también el tipo.

De esta forma, la base de datos impedirá asociaciones entre datos de distintos usuarios o tipos aunque falle una validación de la API. Requiere definir claves alternativas en `Accounts` y `Categories`, y agrega algo de configuración en Entity Framework Core.

**DEC-036 — Eliminación de movimientos**

Los movimientos se eliminarán físicamente, con confirmación previa en la interfaz.

No se implementará eliminación lógica durante el MVP.

**DEC-037 — Búsqueda de movimientos**

La búsqueda de texto operará exclusivamente sobre la descripción. Los filtros por fechas, categoría y tipo serán independientes de ella.

**DEC-042 — Resúmenes**

Los totales del resumen los calculará SQL Server, con decimales exactos, y no el navegador.

- El período será un mes, un año o un rango de fechas. No habrá una opción por semana, porque el rango la cubre.
- El balance será la diferencia entre ingresos y gastos del período, sin el saldo inicial.
- El cliente enviará las fechas, porque el servidor puede estar en otra zona horaria.
- La evolución abarcará los últimos seis meses o los últimos cinco años. En un rango mostrará solo sus fechas: por día hasta 31 días, por mes hasta 24 meses y por año si es más largo.
- Las fechas estarán entre 1900 y 2100, para limitar el tamaño de la evolución.
- Un mes o un año terminado se comparará completo con el anterior. Si está en curso, se comparará hasta la fecha actual con el mismo tramo del anterior, para que un mes incompleto no parezca siempre de menor gasto.
- Un rango se comparará con la misma cantidad de días inmediatamente anteriores.
- Un período que todavía no empezó no tendrá comparación.

**DEC-043 — Manejo de errores**

Todos los errores de la API tendrán el formato `ProblemDetails`, con los mecanismos de ASP.NET Core y sin dependencias adicionales.

- Un error inesperado responderá 500 con un mensaje genérico en todos los entornos, incluido el de desarrollo. El detalle quedará solo en el log.
- Cada error inesperado se registrará una única vez, en el middleware. Los servicios no lo registrarán, y los avisos de Entity Framework Core sobre las mismas excepciones pasarán al nivel `Debug`.
- Los servicios atraparán solo los errores de base de datos que pueden reconocer con precisión. Los demás seguirán su curso hasta el middleware.
- El email único lo garantiza el índice `UserNameIndex`, porque el nombre de usuario es el email (DEC-012) y el índice `EmailIndex` de Identity no es único. Dos registros simultáneos responderán 201 y 409.
- Si un movimiento se elimina mientras se guarda su modificación, la respuesta será 404.

## 7. Frontend

**DEC-022 — Tecnologías**

Se utilizarán:

- React.
- TypeScript.
- Vite.
- Material UI.
- React Router, para la navegación entre páginas.
- TanStack Query.
- React Hook Form.
- Zod.
- Recharts.

**DEC-023 — Navegación**

Se evaluaron un header y un sidebar, y se eligió combinarlos:

- Un header de ancho completo muestra el nombre de la aplicación, alineado con el sidebar, y el botón para cerrar sesión, a la derecha.
- El sidebar contiene la navegación entre las secciones principales. Admite más secciones que un header sin que los enlaces se aprieten.
- En pantallas de menos de 900 px, el sidebar se reemplaza por un menú desplegable que se abre desde el header.

**DEC-024 — Formularios y diálogos**

La creación y edición de movimientos se realizará inicialmente mediante diálogos desde la pantalla de movimientos.

No se crearán pantallas independientes para estas operaciones durante el MVP.

Tampoco habrá una vista de detalle: la lista y el diálogo de edición ya muestran todos los datos que carga el usuario. Se reconsiderará si se agregan datos que no entren en la lista.

Los movimientos se muestran en una única lista con un selector de orden, en lugar de una grilla, porque funciona igual en pantallas grandes y pequeñas.

**DEC-025 — Comunicación con la API**

TanStack Query se utilizará para gestionar las consultas, mutaciones y estados de comunicación con el backend.

**DEC-041 — Sesión en el frontend**

La API es la única fuente de verdad sobre la sesión: el frontend la consulta mediante `/api/auth/me` al iniciar o recargar. No se guardará el usuario ni la sesión en el almacenamiento del navegador.

- Todas las rutas son privadas, excepto `/ingresar` y `/registro`.
- Solo una respuesta 401 indica que la sesión terminó. Ante un error de red o del servidor se conserva la sesión, o se ofrece reintentar si todavía no se conoce.
- Al terminar la sesión o cambiar el usuario, se eliminan de la memoria los datos cargados.
- Si la sesión vence, se recuerda la página para volver a ella después de ingresar. Tras un cierre voluntario no se recuerda, porque puede ingresar otra persona.
- La página se recuerda en el estado de navegación y no en la dirección, para impedir enlaces que redirijan a otros sitios.
- Si falla la solicitud de cierre, se conserva la sesión y se informa el error, porque la cookie podría seguir siendo válida.

Los cambios de sesión hechos en otra pestaña se detectan al volver a la aplicación o ante el primer 401. No se sincronizarán en tiempo real durante el MVP.

## 8. Testing

**DEC-026 — Backend**

Se utilizará xUnit para pruebas unitarias.

También se implementarán pruebas de integración para endpoints, persistencia, autenticación y reglas de negocio.

**DEC-027 — Frontend**

Se utilizarán:

- Vitest.
- React Testing Library.

Se priorizarán las pruebas de los componentes y flujos principales.

## 9. Infraestructura y herramientas

**DEC-028 — Docker**

Docker Compose se utilizará para facilitar la ejecución del entorno local, comenzando por SQL Server.

**DEC-029 — Control de versiones**

Git y GitHub se utilizarán para el control de versiones.

**DEC-030 — Automatización**

GitHub Actions se incorporará para automatizar compilaciones y pruebas cuando el proyecto tenga sus primeros flujos funcionales.

**DEC-031 — Configuración sensible**

Las contraseñas, cadenas de conexión y demás credenciales no deberán almacenarse en el repositorio.

Se utilizarán variables de entorno o mecanismos apropiados de configuración local.

## 10. Alcance y funcionalidades futuras

Las siguientes funcionalidades quedan fuera del MVP:

- Administración de múltiples cuentas.
- Transferencias entre cuentas.
- Presupuestos.
- Objetivos de ahorro.
- Movimientos recurrentes.
- Múltiples monedas.
- Seguimiento de inversiones.
- Proyecciones financieras.
- Funcionalidades para pequeños negocios.

Su incorporación dependerá de las necesidades que aparezcan durante el uso de la aplicación.

## 11. Principios de diseño

Las decisiones futuras deberán respetar los siguientes principios:

- Priorizar soluciones simples y explícitas.
- Evitar complejidad prematura.
- No introducir patrones, librerías o abstracciones sin una necesidad concreta.
- Mantener separadas las responsabilidades.
- Evitar duplicación de lógica y datos.
- Proteger la información de cada usuario.
- Mantener identificadores y código en inglés.
- Mantener la documentación en español.
- Actualizar este documento cuando se modifiquen decisiones importantes.
