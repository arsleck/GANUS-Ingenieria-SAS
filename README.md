# GANUS — Plataforma de gestión ganadera

Plataforma web y aplicación móvil (Android) para la gestión operativa de fincas ganaderas: organización, inventario de activos, formularios dinámicos, planificación de tareas, seguimiento operativo y ejecución en campo.

Este repositorio parte de GANUS Frontend v2.0 e incorpora la corrección de los hallazgos de la revisión funcional de la plataforma (Hallazgos GANUS, 15 de agosto de 2026, y su documento de sustento).

## Tecnologías

- React 19 + Vite
- React Router (HashRouter)
- API: Node.js + Express, PostgreSQL en Neon (`@neondatabase/serverless`)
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
| Planificación | Tareas unitarias y masivas: formulario, clave de búsqueda (no editable), recurso, contexto, fechas y prioridad. Segmentación previa (todos, porcentaje o filtros), alcance estimado, vista previa, **Probar tarea**, estados Borrador → Validada → Programada → Disponible → En ejecución → Completada / Cancelada y periodicidad. Calendario con vistas de día, semana y mes (con las repeticiones futuras proyectadas), alertas de campo convertibles en tareas y **reglas automáticas** que convierten una alerta en tarea inmediata según su tipo y prioridad. |
| Seguimiento Operativo | Totales (tareas, vencidas, en curso, pendientes), cumplimiento y su tendencia semanal, gráficas, tablero por estado, filtros (estado, tipo, vencimiento, recurso, prioridad, proceso) y consulta de lo registrado en cada tarea. |
| Dashboard táctico | Resumen de la operación e **indicadores del negocio** elegidos en el onboarding (inventario, peso, preñez, nacimientos, mortalidad, vacunación, leche, capturas, cumplimiento, vencidas, alertas), cada uno con meta opcional y semáforo. |
| GANUS Operativo | Buzón por prioridad, progreso del periodo, búsqueda del activo por clave (RFID, chapeta, código) o por voz dentro de la población de la tarea, datos precargados, **Guardar y siguiente**, dictado por campo, alertas con foto/video/audio e indicador de conexión y sincronización. |

## Datos y sincronización

Todo se guarda primero en el dispositivo, lo que permite trabajar sin conexión. El inventario inicial proviene del dataset de pruebas GANUS (30 animales, personal y equipos de Finca El Paraíso).

Con un servidor configurado (**Configuración → Servidor y sincronización**), la plataforma sincroniza activos, formularios, tareas, capturas y alertas entre el computador y los celulares: al abrir la app, al recuperar la conexión y cada minuto.

- Cada dispositivo envía los registros que cambió y descarga lo que enviaron los demás.
- Por registro gana la versión más reciente; en las tareas, además, se suman las capturas de campo de todos los dispositivos.
- Un dispositivo nuevo adopta primero los datos del servidor, para no reemplazarlos con su copia inicial.

Sin servidor, la plataforma funciona igual pero solo con los datos del dispositivo.

## API y base de datos (Neon)

La API está en `server/` y guarda los datos en PostgreSQL (esquema `ganus`, `server/db/esquema.sql`).

1. Cree un proyecto gratuito en [neon.tech](https://neon.tech) y copie la cadena de conexión.
2. Copie `server/.env.example` a `server/.env` y pegue la cadena en `DATABASE_URL`. Opcionalmente defina `GANUS_API_KEY` para exigir una clave a los dispositivos.
3. Cree las tablas y arranque la API:

```bash
npm run db:migrar
npm run api        # http://localhost:3001/api/salud
```

4. En la app, en **Configuración → Servidor y sincronización**, escriba la dirección de la API (y la clave, si la definió), pulse **Probar conexión** y luego **Guardar y sincronizar**.

Para demos sin cuenta en la nube, `npm run api:local` levanta la misma API sobre un PostgreSQL embebido guardado en `server/.datos`.

| Ruta | Uso |
| --- | --- |
| `GET /api/salud` | Estado del servicio y de la base de datos |
| `POST /api/sync/enviar` | Recibe los cambios de un dispositivo |
| `GET /api/sync/cambios?desde=` | Cambios recibidos después del cursor (paginado) |
| `GET /api/activos/buscar?clave=` | Activo por RFID, chapeta o código |
| `GET /api/resumen` | Conteos, dispositivos y cumplimiento por finca |

Pruebas automáticas de la API (sin conexión a la nube, con PostgreSQL en memoria):

```bash
npm run test:api
```

**Despliegue:** el proyecto incluye `vercel.json`. Al importarlo en Vercel con las variables `DATABASE_URL` (y `GANUS_API_KEY`), se publica la app web y la API en `/api` con HTTPS; esa dirección es la que se configura en el APK. Para un celular en la misma red Wi-Fi también sirve `http://<IP del computador>:3001`.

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
server/         API (Express) y esquema de PostgreSQL
api/            Entrada serverless de la API (Vercel)
src/
  pages/        Pantallas principales por módulo
  components/   Componentes por módulo y comunes
  services/     Lógica de negocio y persistencia
  core/         Entidades y casos de uso del dominio
  data/         Datos iniciales (dataset, formularios, procesos, territorio)
  styles/       Estilos por módulo y tema
android/        Proyecto nativo generado por Capacitor
```
