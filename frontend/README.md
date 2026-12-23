# mifin — Frontend

Aplicación web de mifin. Las instrucciones para ejecutarla están en el [README principal](../README.md).

## Estructura

```text
src/
├── api/        Cliente HTTP y manejo del token CSRF
├── app/        Configuración general: tema, rutas y TanStack Query
├── components/ Componentes visuales reutilizables
├── features/   Funcionalidades, con sus llamadas a la API y sus hooks
├── pages/      Páginas asociadas a las rutas
└── test/       Configuración y utilidades de pruebas
```

Toda comunicación con la API debe pasar por `apiClient`, que envía y renueva el token CSRF automáticamente.

## Comandos

| Comando | Uso |
|---|---|
| `npm run dev` | Iniciar el entorno de desarrollo |
| `npm test` | Ejecutar las pruebas |
| `npm run lint` | Revisar el código con ESLint |
| `npm run build` | Verificar los tipos y generar la versión de producción |
