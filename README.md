# GANUS — Plataforma de gestión ganadera

Plataforma web y aplicación móvil (Android) para la gestión operativa de fincas ganaderas: organización, inventario de activos, formularios dinámicos, planificación de tareas, seguimiento operativo y ejecución en campo.

Este repositorio parte de GANUS Frontend v2.0 e incorpora la corrección de los hallazgos de la revisión funcional de la plataforma.

## Tecnologías

- React 19 + Vite
- React Router (HashRouter)
- Capacitor (empaquetado Android)
- Chart.js, Lucide

## Requisitos

- Node.js 22 o superior
- Para generar el APK: JDK 21 y Android Studio (Android SDK)

## Puesta en marcha

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Build de producción

```bash
npm run build
```

El resultado queda en `dist/` y puede publicarse en cualquier hosting estático.

## Estructura

```
src/
  pages/        Pantallas principales por módulo
  components/   Componentes por módulo y comunes
  services/     Lógica de negocio y persistencia
  core/         Entidades y casos de uso del dominio
  data/         Datos iniciales
  styles/       Estilos por módulo y tema
```
