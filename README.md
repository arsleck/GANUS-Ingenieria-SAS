# GANUS — Plataforma de gestión ganadera

Plataforma web y aplicación móvil (Android) para la gestión operativa de fincas ganaderas: organización, inventario de activos, formularios dinámicos, planificación de tareas, seguimiento operativo y ejecución en campo.

Este repositorio parte de GANUS Frontend v2.0 e incorpora la corrección de los hallazgos de la revisión funcional de la plataforma (Hallazgos GANUS, 15 de agosto de 2026, y su documento de sustento).

## Tecnologías

- React 19 + Vite
- React Router (HashRouter)
- Capacitor 8 (empaquetado Android) y reconocimiento de voz nativo (`@capacitor-community/speech-recognition`)
- Chart.js, Lucide, read-excel-file

## Requisitos

- Node.js 22 o superior
- Para generar el APK: JDK 21 y Android SDK (plataforma 36)

## Puesta en marcha

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

### Acceso inicial

La plataforma se entrega con una única cuenta de cliente: usuario **Administrador1**, contraseña **123456**. En el primer ingreso el sistema pide completar el perfil (nombre, correo y nueva contraseña). Desde **Organización → Usuarios** el administrador crea las cuentas de supervisores y operarios con su usuario y contraseña inicial; no existe auto-registro.

Los operarios entran directamente a **GANUS Operativo** (`/operativo`), la vista móvil de campo. Administradores y supervisores también la tienen en el menú para ejecutar las tareas que se asignen a sí mismos.

## Módulos

| Módulo | Qué resuelve |
| --- | --- |
| Organización | Grupos empresariales y fincas con código automático, ubicación (departamento/municipio), clasificación de negocio, segmentación jerárquica (potreros, lotes, corrales), roles, procesos, actividades y ciclos de vida. |
| Inventario | Activos con taxonomía controlada, varios identificadores (RFID, chapeta, código), datos biológicos y genealogía, documentos, contexto de finca y carga masiva desde Excel/CSV con mapeo de columnas. |
| Formularios | Constructor de plantillas con claves de búsqueda y reglas de precarga. Incluye publicados los 14 formularios de campo GANUS (pesaje, vacunación, parto, mortalidad, etc.) con sus catálogos. |
| Planificación | Tareas unitarias y masivas: formulario, clave de búsqueda (no editable), recurso, contexto, fechas y prioridad. Segmentación previa (todos, porcentaje o filtros), alcance estimado, vista previa, **Probar tarea**, estados Borrador → Validada → Programada → Disponible → En ejecución → Completada / Cancelada y periodicidad. Calendario semanal y alertas de campo convertibles en tareas. |
| Seguimiento Operativo | Totales (tareas, vencidas, en curso, pendientes), cumplimiento, gráficas, tablero por estado, filtros (estado, tipo, vencimiento, recurso, prioridad, proceso) y consulta de lo registrado en cada tarea. |
| Dashboard táctico | Resumen de la operación e indicadores calculados con los datos del inventario y de las tareas. |
| GANUS Operativo | Buzón por prioridad, progreso del periodo, búsqueda del activo por clave (RFID, chapeta, código) o por voz dentro de la población de la tarea, datos precargados, **Guardar y siguiente**, dictado por campo, alertas con foto/video/audio e indicador de conexión y sincronización. |

## Datos

Los datos se guardan en el almacenamiento local del navegador o del dispositivo, lo que permite trabajar sin conexión. El inventario inicial proviene del dataset de pruebas GANUS (30 animales, personal y equipos de Finca El Paraíso).

Las capturas y alertas de campo pasan por una cola de sincronización (`src/services/sincronizacionService.js`). El envío al servidor está aislado en `enviarOperacion`, de modo que conectar el backend consiste en implementar esa llamada sin cambiar las pantallas.

## Build de producción

```bash
npm run build
```

El resultado queda en `dist/` y puede publicarse en cualquier hosting estático.

## APK Android

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

El APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. Gradle necesita `ANDROID_HOME` o un `android/local.properties` con `sdk.dir` apuntando al Android SDK.

La aplicación solicita los permisos de cámara (evidencia fotográfica y video) y micrófono (búsqueda y dictado por voz, audio en alertas) cuando se usan por primera vez. Los lectores RFID o de código de barras que funcionan como teclado (Bluetooth/USB) escriben la clave directamente en el buscador de la tarea.

## Estructura

```
src/
  pages/        Pantallas principales por módulo
  components/   Componentes por módulo y comunes
  services/     Lógica de negocio y persistencia
  core/         Entidades y casos de uso del dominio
  data/         Datos iniciales (dataset, formularios, procesos, territorio)
  styles/       Estilos por módulo y tema
android/        Proyecto nativo generado por Capacitor
```
