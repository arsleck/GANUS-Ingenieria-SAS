# GANUS — Plataforma de gestión ganadera

Plataforma web y aplicación móvil (Android) para la gestión operativa de fincas ganaderas: organización, inventario de activos, formularios dinámicos, planificación de tareas, seguimiento operativo y ejecución en campo.

Este repositorio parte de GANUS Frontend v2.0 e incorpora la corrección de los hallazgos de la revisión funcional de la plataforma (Hallazgos GANUS, 15 de agosto de 2026, y su documento de sustento).

**Matriz de trazabilidad:** [docs/TRAZABILIDAD.md](docs/TRAZABILIDAD.md) relaciona cada hallazgo (OR, IN, FE, PL, SO, DT, GO y los casos de prueba CP) con dónde verlo, cómo comprobarlo y su commit.

**Informe de entrega:** [docs/INFORME_ENTREGA.md](docs/INFORME_ENTREGA.md) resume todo lo realizado: cumplimiento de los hallazgos, cambios, mejoras adicionales, verificación, limitaciones conocidas y trabajo futuro.

- App web: https://ganus-ingenieria-sas.vercel.app
- API: https://ganus-ingenieria-sas.vercel.app/api/salud

## Guía rápida para el evaluador

No hace falta instalar nada en el computador: la web y la API ya están publicadas, y web y celular comparten los mismos datos.

> **Clave del dispositivo:** la API está protegida y solo sincroniza con dispositivos que tengan la clave. Por seguridad no se publica en este repositorio: se entrega en el correo de la prueba.

1. **Web:** abra https://ganus-ingenieria-sas.vercel.app. En la pantalla de ingreso pulse **Falta la clave del servidor**, pegue la clave recibida y pulse **Guardar y sincronizar**. Luego ingrese con **Administrador1** / **123456** (o **admin** / **123456**, como en la plataforma base: es la misma cuenta). El sistema pide completar el perfil (nombre, correo y nueva contraseña), como exige el hallazgo OR-05. Luego elija los indicadores del negocio que mostrará el Dashboard.
2. **APK:** descargue `GANUS.apk` desde [Releases](../../releases) e instálelo en un Android (permita instalar apps de origen desconocido). Para vincularlo sin escribir: en la web, **Configuración → Servidor y sincronización → Mostrar QR de vinculación**; en el celular, **Conectar con el servidor → Vincular escaneando un QR**. Debe quedar *Conectado al servidor de GANUS*.
3. **Prueba de 5 minutos** (oficina → campo → seguimiento):
   1. En la web, **Organización → Usuarios → Nuevo Usuario**: cree un operario con rol *Operador*.
   2. **Planificación → Nueva tarea**: tarea masiva con el formulario *Registro de peso*, el operario como recurso y filtro *Especie / tipo = Bovino*. Revise el alcance, pulse **Probar tarea** y publíquela para campo.
   3. En el celular, ingrese con el operario: la tarea aparece en su buzón. Toque un animal en el tablero (o búsquelo por chapeta, voz o su etiqueta QR), capture el peso y use **Guardar y siguiente**. También funciona en modo avión; al reconectar se sincroniza sola.
   4. En la web, **Seguimiento Operativo** muestra el avance y las capturas de la tarea.
   5. En el celular, pulse **ALERTA** y reporte una novedad: llega a **Planificación**. Con una regla de alerta configurada, se convierte sola en una tarea.
   6. **Knowledge** muestra los objetivos y riesgos con esos datos, **Advisory** prioriza lo pendiente y responde preguntas (por ejemplo, «¿Qué animales requieren atención?» o «¿Cuál es la producción promedio?»), y **Reportes** descarga a Excel el registro de peso con una columna por campo.
4. **Cada hallazgo, uno por uno:** [docs/TRAZABILIDAD.md](docs/TRAZABILIDAD.md) indica dónde verlo y cómo comprobarlo, incluidos los casos de prueba CP-01 a CP-14.

## Tecnologías

- React 19 + Vite
- React Router (HashRouter)
- API: Node.js + Express, PostgreSQL en Neon (`@neondatabase/serverless`)
- Capacitor 8 (empaquetado Android) y reconocimiento de voz nativo (`@capacitor-community/speech-recognition`)
- Chart.js, Lucide, read-excel-file

## Requisitos

- Node.js 22.9 o superior
- Para generar el APK: JDK 21 y Android SDK (plataforma 36)

## Puesta en marcha

```bash
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

### Acceso inicial

La plataforma se entrega con una única cuenta de cliente: usuario **Administrador1**, contraseña **123456**. En el primer ingreso el sistema pide completar el perfil (nombre, correo y nueva contraseña). Desde **Organización → Usuarios** el administrador crea las cuentas de supervisores y operarios con su usuario y contraseña inicial; no existe auto-registro.

Las contraseñas se guardan cifradas (PBKDF2-SHA256 con sal), nunca en texto plano. Los usuarios creados en un dispositivo se sincronizan, así que pueden ingresar desde cualquier celular conectado al mismo servidor.

Rutas protegidas: sin sesión vigente toda ruta lleva al ingreso. La sesión vence tras 30 minutos sin uso o 12 horas en total, también si el navegador o la app se cerraron, así que un equipo compartido no reabre la cuenta anterior. En cada navegación el rol y el estado se leen del catálogo de usuarios (un usuario desactivado sale de inmediato), cada módulo exige su permiso y el personal de campo entra siempre a su buzón de **GANUS Operativo**, nunca al Dashboard de oficina.

Los operarios entran directamente a **GANUS Operativo** (`/operativo`), la vista móvil de campo. Administradores y supervisores también la tienen en el menú para ejecutar las tareas que se asignen a sí mismos.

### Roles y permisos

Los roles son predefinidos (OR-04) y en Organización solo se consultan. Sus permisos se aplican en toda la interfaz: cada usuario ve únicamente las acciones que su rol puede ejecutar.

| Rol | Alcance |
| --- | --- |
| Administrador | Todos los módulos con creación, edición y desactivación: organización, usuarios, formularios, inventario y planificación. Los roles solo se consultan. |
| Dueño | Consulta estratégica: ve toda la operación, Knowledge y Advisory, y descarga reportes, sin modificar nada. |
| Supervisor | Planifica y hace seguimiento, gestiona el inventario y alertas. Consulta Organización, Knowledge y los formularios publicados, sin crear ni editar plantillas, objetivos ni reglas de negocio. |
| Operador | Solo GANUS Operativo: su buzón de tareas, la captura en campo y las alertas. |

La matriz de permisos lleva un número de versión: si cambia en una actualización, los roles guardados en los dispositivos se reemplazan por la matriz vigente.

## Módulos

| Módulo | Qué resuelve |
| --- | --- |
| Organización | Grupos empresariales y fincas con código automático, ubicación (departamento/municipio), clasificación de negocio, segmentación jerárquica (potreros, lotes, corrales), roles, procesos, actividades y ciclos de vida. |
| Inventario | Activos con taxonomía controlada, varios identificadores (RFID, chapeta, código), datos biológicos y genealogía, documentos, contexto de finca y carga masiva desde Excel/CSV con mapeo de columnas. |
| Formularios | Constructor de plantillas con claves de búsqueda (RFID, ID LoRa, ID GANUS, ID de animal, chapeta, nombre) y reglas de precarga. Tipos de campo reales: texto, número, fecha y hora, listas, foto, video, audio, documento, ubicación GPS del dispositivo, firma manuscrita, QR, usuario y activo del catálogo. Incluye publicados los 14 formularios de campo GANUS (pesaje, vacunación, parto, mortalidad, etc.) con sus catálogos. |
| Planificación | Tareas unitarias y masivas: formulario, clave de búsqueda (no editable), recurso, contexto, fechas y prioridad. Segmentación previa (todos, porcentaje o filtros), alcance estimado, vista previa, **Probar tarea**, estados Borrador → Validada → Programada → Disponible → En ejecución → Completada / Cancelada y periodicidad. Calendario con vistas de día, semana y mes (con las repeticiones futuras proyectadas), alertas de campo convertibles en tareas y **reglas automáticas** que convierten una alerta en tarea inmediata según su tipo y prioridad. |
| Seguimiento Operativo | Totales (tareas, vencidas, en curso, pendientes), cumplimiento y su tendencia semanal, gráficas, tablero por estado, filtros (estado, tipo, vencimiento, recurso, prioridad, proceso) y consulta de lo registrado en cada tarea. |
| Dashboard táctico | Resumen de la operación e **indicadores del negocio** elegidos en el onboarding (inventario, peso, preñez, nacimientos, mortalidad, vacunación, leche, capturas, cumplimiento, vencidas, alertas), cada uno con meta opcional y semáforo. |
| Knowledge | Dashboard estratégico (fase 2): objetivos con meta y fecha sobre los indicadores del onboarding, reglas de negocio que detectan riesgos y oportunidades con su recomendación (incluidas las del dataset, R001 a R004), y el catálogo completo de indicadores con su valor real (incluidos I001 a I003). |
| Advisory | Asesor operativo (fase 2): prioriza lo que conviene atender (alertas críticas, vencidas, carga por recurso, hallazgos estratégicos) y responde consultas con los datos actuales, sin conexión, entre ellas las del dataset: qué animales requieren atención, qué vacunas están pendientes y cuál es la producción promedio. |
| Reportes | Seguimiento de tareas, registros de campo por formulario, inventario, alertas e indicadores y objetivos, con filtro por periodo, descarga a Excel (CSV) e impresión a PDF. |
| GANUS Operativo | Buzón por prioridad, progreso del periodo, identificación del activo en un **tablero táctil** (pendientes / registrados / todos), por clave escrita (RFID, chapeta, código), lector RFID, **QR con la cámara** o voz dentro de la población de la tarea, datos precargados (la identidad del animal queda bloqueada y la fecha y hora se completan solas), **Guardar y siguiente**, dictado por campo, alertas con foto/video/audio e indicador de conexión y sincronización. |

## Datos y sincronización

Todo se guarda primero en el dispositivo, lo que permite trabajar sin conexión. El inventario inicial proviene del dataset de pruebas GANUS (30 animales, personal y equipos de Finca El Paraíso), junto con su historial de actividades (pesajes, vacunas y desparasitación) y de producción de leche. El dataset no trae fechas de nacimiento: los animales tienen fechas de referencia para que la edad se pueda consultar y filtrar.

Con un servidor configurado, la plataforma sincroniza entre el computador y los celulares: al abrir la app, al recuperar la conexión y cada minuto. El servidor se configura en **Configuración → Servidor y sincronización** o, en un dispositivo nuevo, desde **Conectar con el servidor** en la pantalla de ingreso. El APK y la web publicada ya vienen apuntando a la API publicada (`VITE_GANUS_API_URL` en `.env.production`).

Se sincronizan activos, formularios, tareas, capturas, alertas, usuarios, grupos, fincas, roles, procesos, actividades, ciclos de vida, reglas de alerta, indicadores del negocio, objetivos estratégicos y reglas de negocio.

- Cada dispositivo envía los registros que cambió o eliminó y descarga lo que enviaron los demás.
- Cada edición guarda su hora real: lo que se editó sin conexión viaja con esa hora, no con la de la reconexión.
- Por registro gana la versión más reciente; en las tareas, además, se suman las capturas de campo de todos los dispositivos.
- Las eliminaciones llegan a los demás dispositivos. Si una colección queda vacía de golpe, no se propagan sus eliminaciones (protección ante datos borrados por error).
- Un dispositivo nuevo adopta primero los datos del servidor, para no reemplazarlos con su copia inicial.

Sin servidor, la plataforma funciona igual pero solo con los datos del dispositivo.

## API y base de datos (Neon)

La API está en `server/` y guarda los datos en PostgreSQL (esquema `ganus`, `server/db/esquema.sql`).

1. Cree un proyecto gratuito en [neon.tech](https://neon.tech) y copie la cadena de conexión.
2. Copie `server/.env.example` a `server/.env` y pegue la cadena en `DATABASE_URL`. Defina también `GANUS_API_KEY` para exigir una clave a los dispositivos (recomendado en una API publicada).
3. Cree las tablas y arranque la API. La API también aplica el esquema sola antes de atender su primera petición, así que una versión nueva nunca encuentra tablas desactualizadas:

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

Las contraseñas viajan y se guardan solo cifradas; la API rechaza usuarios con contraseña en texto plano.

**Despliegue:** el proyecto incluye `vercel.json`. Al importarlo en Vercel con las variables `DATABASE_URL` (y `GANUS_API_KEY`), se publica la app web y la API en `/api` con HTTPS. Para un celular en la misma red Wi-Fi también sirve `http://<IP del computador>:3001`.

Si la API exige clave, cada dispositivo la escribe en **Servidor y sincronización** (el inicio de sesión avisa «Falta la clave del servidor»). La forma más cómoda es el **QR de vinculación**: en un equipo ya conectado, **Configuración → Servidor y sincronización → Mostrar QR de vinculación**; en el celular, **Conectar con el servidor → Vincular escaneando un QR** carga dirección y clave y sincroniza. Para que el APK la traiga de fábrica, defina `VITE_GANUS_API_KEY` en un `.env.production.local` (no se sube al repositorio) antes de compilarlo. Esa clave queda dentro del APK: protege la API del acceso casual, no es un secreto fuerte. Por eso no conviene ponerla en el build de la web publicada.

## Pruebas e integración continua

```bash
npm run lint
npm test           # frontend (Vitest + jsdom)
npm run test:api   # API con PostgreSQL en memoria, sin conexión a la nube
```

En GitHub Actions (`.github/workflows/ci.yml`), cada push y pull request a `main` corre el lint, las pruebas y el build web y, si pasan, compila el APK de depuración y lo deja como artefacto descargable del workflow.

## Build de producción

```bash
npm run build
```

El resultado queda en `dist/` y puede publicarse en cualquier hosting estático.

## APK Android

```bash
npm run apk:debug     # APK de pruebas: android/app/build/outputs/apk/debug/app-debug.apk
npm run apk:release   # APK de producción: android/app/build/outputs/apk/release/app-release.apk
```

(Los scripts usan `gradlew` de Windows; en Linux o macOS ejecute `./gradlew assembleDebug` dentro de `android/`.) Gradle necesita `ANDROID_HOME` o un `android/local.properties` con `sdk.dir` apuntando al Android SDK.

**Firma del APK de producción.** La llave nunca se sube al repositorio:

1. Cree la llave una sola vez, dentro de `android/`. `keytool` viene con el JDK y pide una contraseña; guárdela, porque cada actualización de la app debe firmarse con la misma llave:

   ```bash
   keytool -genkeypair -v -keystore ganus-release.jks -alias ganus -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Copie `android/keystore.properties.example` a `android/keystore.properties` y escriba la contraseña.
3. Ejecute `npm run apk:release`. Sin `keystore.properties`, Gradle genera el APK release sin firmar.

La aplicación solicita los permisos de cámara (evidencia fotográfica y video) y micrófono (búsqueda y dictado por voz, audio en alertas) cuando se usan por primera vez. La cámara también lee códigos QR: las etiquetas de los animales (**Inventario → ficha del animal → Etiqueta QR**, con el ID GANUS), los campos tipo QR de los formularios y el QR de vinculación. Los lectores RFID o de código de barras que funcionan como teclado (Bluetooth/USB) escriben la clave directamente en el buscador de la tarea.

## Estructura

```
server/         API (Express), esquema de PostgreSQL y sus pruebas
api/            Entrada serverless de la API (Vercel)
docs/           Matriz de trazabilidad e informe de entrega
.github/        Integración continua (GitHub Actions)
src/
  pages/        Pantallas principales por módulo
  components/   Componentes por módulo y comunes
  services/     Lógica de negocio y persistencia
  core/         Contexto de autenticación y entidades de la organización
  routes/       Protección de rutas por sesión y permiso
  layouts/      Menú lateral y barra superior
  utils/        Utilidades compartidas (fechas)
  data/         Datos iniciales (dataset, formularios, procesos, territorio)
  styles/       Estilos por módulo y tema
android/        Proyecto nativo generado por Capacitor
```
