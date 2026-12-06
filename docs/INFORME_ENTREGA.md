# Informe de entrega — GANUS v2.2

Este informe resume el trabajo realizado sobre GANUS Frontend v2.0 para atender la revisión funcional de la plataforma. Fuentes:

- *Hallazgos 15 ago 2026 ajustado* (Excel, una hoja por módulo).
- *Documento de sustento funcional y técnico de hallazgos GANUS* (Word, identificadores OR, IN, FE, PL, SO, DT y GO, y casos de prueba CP-01 a CP-14).

Para revisar un hallazgo puntual, la [matriz de trazabilidad](TRAZABILIDAD.md) dice dónde verlo, cómo comprobarlo y en qué commit quedó. Este documento da la visión completa: qué se entregó, qué cambió, qué se agregó, cómo se verificó y qué queda por mejorar.

| Entregable | Ubicación |
| --- | --- |
| Aplicación web | https://ganus-ingenieria-sas.vercel.app |
| API | https://ganus-ingenieria-sas.vercel.app/api/salud |
| APK Android | `GANUS.apk` en la sección *Releases* del repositorio (compilación de pruebas, se instala directamente) |
| Código fuente | Este repositorio (rama `main`) |
| Matriz de trazabilidad | [docs/TRAZABILIDAD.md](TRAZABILIDAD.md) |
| Guía para el evaluador | [README](../README.md#guía-rápida-para-el-evaluador) |

Acceso inicial: **Administrador1** / **123456**. También se puede entrar como en la plataforma base, con **admin** / **123456**: es otro nombre de acceso para la misma cuenta Administrador1 y, tras completar el perfil, usa la nueva contraseña. La clave del dispositivo, necesaria para sincronizar con la API publicada, se entrega por correo y no está en el repositorio.

---

## 1. Cumplimiento de los hallazgos

Todos los hallazgos del Excel y del Word están atendidos, incluida la fase 2 (dashboard estratégico, Knowledge, Advisory y Reportes). Solo queda acotado lo que no depende del código: el paquete de iOS.

| Módulo | Hallazgos | Estado |
| --- | --- | --- |
| Organización | OR-01 a OR-06, más filas del Excel | ✅ Completo |
| Inventario | IN-01 a IN-06, más filtros con título y onboarding | ✅ Completo |
| Formularios | FE-01 a FE-06, más los 14 formularios de campo publicados | ✅ Completo |
| Planificación | PL-01 a PL-09, más buzón del recurso en el móvil | ✅ Completo |
| Seguimiento Operativo | SO-01 a SO-03 | ✅ Completo |
| Dashboard táctico | DT-01: indicadores definidos en el onboarding | ✅ Completo |
| Dashboard estratégico / Knowledge | DT-01, segunda parte (fase 2) | ✅ Completo: objetivos, reglas de negocio, riesgos y oportunidades |
| Advisory y Reportes | Fase 2 | ✅ Completo: asesor con datos reales y reportes descargables |
| GANUS Operativo | GO-01 a GO-05 | ✅ Completo |
| Multiplataforma | Android, iOS y tabletas | ◐ APK Android entregado; iOS requiere compilar en macOS |
| Casos de prueba | CP-01 a CP-14 | ✅ Todos ejecutables, con su procedimiento en la matriz |

**Alcance acotado**

- **iOS.** El proyecto es multiplataforma (Capacitor) y su diseño se adapta a celular y tableta. El paquete de iOS solo se puede compilar en un Mac con Xcode, así que se entrega el APK de Android.

---

## 2. Trabajo realizado por módulo

### Organización
- Grupo empresarial con código automático (`GRP-0000`). La relación Grupo–Finca es opcional y las fincas se filtran por grupo.
- Departamento → Municipio dependientes, a partir de un catálogo territorial de Colombia.
- Clasificación Industria → Sector → Negocio, visible en la lista de fincas.
- Segmentación física jerárquica (lote, parcela, potrero, corral) que alimenta la ubicación de los activos.
- Roles predefinidos y solo informativos. El Superusuario, rol interno, no se muestra al cliente.
- Permisos aplicados en la interfaz: cada rol ve solo las acciones que puede ejecutar (ver la sección 3).
- Entrega con un único Administrador1, que en su primer ingreso completa sus datos y cambia la contraseña, y luego crea los usuarios. El acceso de la plataforma base, **admin**, entra a esa misma cuenta. El soporte interno usa su propia cuenta, **superusuario**, y ambos nombres quedan reservados. Grupo, finca y rol quedan amarrados; la finca solo cambia dentro del mismo grupo.
- Procesos ligados a Formularios, actividades que pueden pertenecer a varios procesos y ciclos de vida con nombre, tiempo y tratamiento.
- Índice de secciones para navegar la pantalla.

### Inventario
- Código automático del activo, generado por secuencia.
- Taxonomía parametrizable Dominio → Categoría → Tipo → Subtipo (por ejemplo, Maquinaria → Tractor).
- Datos biológicos (sexo, raza, edad, fecha de nacimiento) y genealogía Padre/Madre/Hijo. El dataset no trae fechas de nacimiento: los 30 animales tienen fechas de referencia (vacas de 2020 a 2023, búfalas de 2019 a 2022) para que la edad y el filtro por edad funcionen.
- Varios identificadores por activo (RFID, chapeta, código); el activo se busca por cualquiera.
- Finca derivada del usuario, como dato informativo. La ubicación se toma de la segmentación; sin ubicación, el activo queda en la finca.
- Documentos adjuntos y carga masiva desde Excel o CSV con mapeo de columnas.
- Filtros con título (Por dominio, Por estado).
- **Etiqueta QR** en la ficha del activo, descargable para imprimir. El celular la lee para identificar al animal.

### Formularios
- El menú se llama **Formularios**. En los módulos del menú ningún texto dice ya "Field Engine" ni "MAKE Control".
- Resumen Plantillas / Publicadas / Borradores. Una plantilla publicada no se modifica; solo admite una nueva versión.
- Se eliminaron Registros dinámicos, Módulos consumidores, contexto funcional y asignación: la asignación se hace en Planificación.
- Código del formulario automático y de solo lectura.
- Claves de búsqueda (RFID, ID LoRa, ID GANUS, ID de animal, chapeta, nombre) con lista desde la base de datos.
- Precarga de datos del activo. Los campos de identidad quedan **bloqueados** y la fecha y hora de captura se llenan solas.
- **Tipos de campo funcionales.** Antes algunos eran simulados:
  - Ubicación GPS real del dispositivo, con su precisión.
  - Documento adjunto.
  - Firma manuscrita con el dedo o el mouse.
  - Usuario y activo tomados de los catálogos reales.
  - QR leído con la cámara.
- El detalle de un registro muestra coordenadas, listas, imágenes y firmas de forma legible, no como JSON.
- 14 formularios de campo GANUS publicados (pesaje, vacunación, parto, mortalidad, etc.) con sus catálogos.

### Planificación
- Un solo módulo para tareas unitarias y masivas, alertas de campo, reglas y calendario.
- Asistente con los datos base: tipo, formulario, clave no editable, recurso, fechas, prioridad y descripción. El contexto (proceso, actividad, segmento) es opcional.
- Tarea masiva por todos, por porcentaje o por filtros combinados, con el alcance estimado visible.
- Consolidación obligatoria antes de publicar y **Probar tarea**, que simula lo que verá el operador.
- Estados Borrador → Validada → Programada → Disponible → En ejecución → Completada / Cancelada, con historial de quién hizo cada paso.
- Periodicidad separada de la segmentación. Cada repetición reevalúa la población.
- Calendario de día, semana y mes, con las repeticiones futuras proyectadas.
- Reglas que convierten una alerta de campo en tarea inmediata según su tipo y prioridad.
- En el detalle de la tarea, cada animal registrado muestra los valores capturados, y **Ver registro** abre la captura completa.

### Seguimiento Operativo
- Totales: tareas, vencidas, en curso, pendientes y ejecutadas.
- Cumplimiento y su tendencia semanal.
- Tablero por estado.
- Filtros por estado, tipo, vencimiento, recurso, prioridad, proceso, actividad y segmento geográfico.
- Consulta de lo registrado en cada tarea.
- **Advisory operacional**: lo que conviene atender primero y la caja «¿Qué desea saber?», como en el diseño de referencia del Excel.

### Dashboard táctico
- Indicadores del negocio elegidos en el onboarding del administrador, entre ellos inventario, peso, preñez, nacimientos, mortalidad, vacunación, producción de leche, cumplimiento y alertas. Incluye los tres del dataset: I001 peso promedio bovino, I002 peso promedio bufalino e I003 producción promedio.
- Cada indicador tiene meta opcional y semáforo verde/rojo, y se puede reconfigurar después.
- Secciones «Resumen táctico» e «Indicadores clave de negocio» y panel GANUS Advisory, como en el diseño de referencia del Excel.

### Knowledge · Dashboard estratégico (fase 2)
- Convierte los indicadores del onboarding en **objetivos estratégicos**: indicador, meta, fecha límite y responsable. Cada objetivo muestra su valor real, su avance y su estado (Cumplido, En curso, En riesgo, Vencido o Sin datos). En indicadores donde lo bueno es bajar, como mortalidad o tareas vencidas, el objetivo se cumple al quedar por debajo de la meta.
- **Reglas de negocio**: una condición sobre un indicador (por ejemplo, tareas vencidas mayor que 3) que, al cumplirse, registra un riesgo o una oportunidad con su recomendación.
- **Hallazgos**: riesgos y oportunidades vigentes, primero los riesgos. Se recalculan con cada tarea, captura, alerta o cambio de finca.
- Catálogo completo de indicadores con su valor actual. Marca los que están en el Dashboard táctico.
- Viene con 5 objetivos y 9 reglas sugeridos que el administrador puede editar o eliminar. Las cuatro primeras reglas son las del dataset: R001 peso menor a 380 kg, R002 vacuna vencida, R003 próximo parto y R004 producción baja. Objetivos y reglas se sincronizan entre dispositivos.
- Usa el historial del dataset (hojas ACTIVIDAD y PRODUCCION_LECHE) junto con lo que se registra en campo. Con esos datos, R002 detecta 30 animales con la vacuna de aftosa vencida desde el 14 de julio de 2026 (aplicada el 15 de enero, vigencia de 180 días) y R004 detecta a Vaca 1, con 9 L/día. Una vacunación registrada en campo renueva la vigencia.
- El Dashboard táctico muestra el resumen estratégico: objetivos en riesgo, riesgos y oportunidades.

### Advisory · Asesor operativo (fase 2)
- **Qué atender primero**: lista priorizada a partir de alertas críticas, tareas vencidas, tareas que vencen en 3 días, recursos sobrecargados, alertas abiertas y hallazgos estratégicos. Cada asunto trae su evidencia y un enlace al módulo donde se resuelve.
- **Consultas**: responde en lenguaje natural las tres preguntas del dataset («¿Qué animales requieren atención?», «¿Qué vacunas están pendientes?», «¿Cuál es la producción promedio?») y otras frecuentes (estado de la operación, tareas vencidas, alertas, objetivos, carga por recurso, peso del hato, registros de la semana, inventario), siempre con los datos actuales. La producción promedio del dataset es 14,5 L por animal al día.
- Todo se calcula en el dispositivo: funciona sin conexión y no envía datos a servicios externos.
- El panel lateral del Dashboard usa el mismo asesor. Antes mostraba respuestas fijas con cifras de ejemplo.

### Reportes (fase 2)
- Cinco reportes con datos reales de la finca de trabajo:
  - Seguimiento de tareas.
  - Registros de campo: todos los formularios o uno solo, con una columna por campo.
  - Inventario de activos.
  - Alertas de campo.
  - Indicadores y objetivos.
- Filtro por periodo (desde y hasta) en los reportes que dependen de una fecha.
- Vista previa en tabla, **descarga a Excel** (CSV con tildes y columnas correctas) e **impresión a PDF**.
- La descarga depende del permiso de exportar del rol.

### GANUS Operativo (celular)
- Buzón por prioridad y vencimiento, con el progreso del periodo.
- Work package por tarea: el operario ve solo la población de su tarea, nunca todo el inventario.
- Identificación del activo:
  - **Tablero táctil** con pestañas pendientes, registrados y todos.
  - Búsqueda por clave escrita.
  - Lector RFID o de código de barras que actúe como teclado.
  - **QR con la cámara**, o desde una foto si el navegador no da video.
  - Voz.
- **Guardar y siguiente** para recorrer tareas masivas.
- Dictado por campo.
- Botón **ALERTA** con foto, video o audio. La alerta llega a Planificación.
- Funciona sin conexión. Al reconectar sincroniza con la hora real de cada edición.

---

## 3. Seguridad y control de acceso

| Tema | Implementación |
| --- | --- |
| Contraseñas | Cifradas con PBKDF2-SHA256 con sal. La API rechaza usuarios con contraseña en texto plano. |
| Primer ingreso | Administrador1 (o admin, que entra a la misma cuenta) debe completar su perfil y cambiar la contraseña antes de usar la plataforma. |
| Rutas protegidas | Sin sesión, toda ruta lleva al ingreso. Cada módulo exige su permiso, y la URL del editor de plantillas exige permiso de edición. |
| Vencimiento de sesión | 30 minutos sin uso o 12 horas en total, aunque la app o el navegador se hayan cerrado. Una sesión de una versión anterior, sin marcas de tiempo, se descarta. |
| Usuario vigente | En cada navegación, rol, finca y estado se leen del catálogo. Un usuario desactivado sale de inmediato. |
| Personal de campo | El Operador entra siempre a su buzón. Si escribe la dirección del Dashboard o de Configuración, vuelve a GANUS Operativo. |
| Permisos por rol | Matriz central y versionada. Si cambia en una actualización, los roles guardados en los dispositivos se reemplazan por la vigente. |
| API | Exige la clave del dispositivo (`x-ganus-clave`), comparada en tiempo constante. Los errores internos no exponen detalles. |
| Vinculación | QR con dirección y clave desde un equipo conectado, para no escribir la clave en cada celular. |
| Secretos | Ni la clave de la API, ni la cadena de Neon, ni la llave de firma del APK están en el repositorio. |

Permisos efectivos por rol:

| Acción | Administrador | Dueño | Supervisor | Operador |
| --- | :-: | :-: | :-: | :-: |
| Crear y editar grupos, fincas, usuarios, segmentos | ✅ | consulta | consulta | — |
| Crear y editar plantillas de formulario | ✅ | consulta | consulta y captura | — |
| Activos del inventario | ✅ | consulta | ✅ | — |
| Crear tareas, reglas de alerta y convertir alertas | ✅ | consulta | ✅ | — |
| Objetivos y reglas de negocio (Knowledge) | ✅ | consulta | consulta | — |
| Seguimiento Operativo, Dashboard y Advisory | ✅ | ✅ | ✅ | — |
| Reportes | ✅ con descarga | ✅ con descarga | ✅ con descarga | — |
| GANUS Operativo y alertas de campo | ✅ | consulta | ✅ | ✅ |
| Roles | consulta | — | consulta | — |
| Configuración del sistema | ✅ | — | ✅ | — |

El Dueño tiene un perfil de consulta estratégica: ve toda la operación y descarga reportes, sin modificarla.

---

## 4. Arquitectura

```
Web (Vercel) ─┐                         ┌─ PostgreSQL (Neon), esquema ganus
              ├─ HTTPS + clave ── API ──┤
APK Android ──┘   (Express en Vercel)   └─ tablas por colección + dispositivos
   │
   └─ localStorage: todo se guarda primero en el dispositivo (offline)
```

- **Frontend:** React 19, Vite, React Router (HashRouter), Chart.js y Lucide. Cada módulo se descarga al abrirlo (React.lazy), así el ingreso carga rápido también en el celular.
- **Móvil:** Capacitor 8.6, con reconocimiento de voz nativo, cámara y geolocalización.
- **API:** Node.js y Express 5. Corre en Vercel como función serverless y localmente con `npm run api`. Hay un modo `--local` con PostgreSQL embebido (PGlite) para demos sin nube.
- **Sincronización:**
  - Cada dispositivo envía lo que cambió y descarga lo que enviaron los demás, con paginación por cursor.
  - Por registro gana la edición más reciente, según la hora real de la edición.
  - En las tareas se suman las capturas de todos los dispositivos.
  - Las eliminaciones se propagan. Si una colección queda vacía de golpe, no se propaga, como protección.
  - Un dispositivo nuevo adopta primero los datos del servidor.
- **Esquema:** la API aplica `server/db/esquema.sql` antes de atender su primera petición, así que una versión nueva nunca encuentra tablas desactualizadas.

---

## 5. Mejoras adicionales (más allá de los hallazgos)

- Backend en la nube compartido por web y celulares, con sincronización robusta y funcionamiento sin conexión.
- Clave de dispositivo y vinculación por QR.
- Etiquetas QR de los animales y lectura por cámara o por foto.
- Tablero táctil para tareas masivas en el celular.
- Fase 2 completa: dashboard estratégico (Knowledge), asesor operativo (Advisory) y reportes descargables, todos con datos reales.
- Tipos de campo reales: GPS, firma, documento, usuario y activo.
- Sesiones que vencen, rutas protegidas y permisos aplicados en la interfaz.
- Calendario de día, semana y mes con repeticiones proyectadas.
- Corrección de fechas: las fechas sin hora se leían en UTC y en Colombia las alertas aparecían un día antes.
- Limpieza del código heredado: 54 archivos que nada importaba (capas de dominio sin uso, grillas, gráficas y servicios antiguos). Después, otros 43 del motor de Knowledge y del Advisory simulado, reemplazados por los módulos de la fase 2: unas 18.000 líneas menos.
- Carga por módulo: el ingreso descarga solo su paquete (unos 440 kB, 127 kB comprimido); cada módulo y librerías como el lector QR se descargan al abrirlos.
- Dependencias al día, sin vulnerabilidades en producción (`npm audit --omit=dev`). La CLI de Capacitor pasó a dependencias de desarrollo.
- Pruebas automáticas e integración continua que también compila el APK.
- Firma del APK de producción preparada: `npm run apk:release` lo firma con una llave que se guarda fuera del repositorio (ver README). El APK entregado es la compilación de pruebas, que se instala sin configurar nada.

---

## 6. Verificación

| Verificación | Resultado |
| --- | --- |
| `npm run lint` | Sin errores ni advertencias |
| `npm test` (Vitest) | 68 pruebas en verde: ingreso y acceso admin, validación de fechas de tareas, contraseñas, sesiones, permisos por rol, planificación y filtro por edad, seguimiento, reglas de alerta, precarga y claves de búsqueda, QR, fechas, sincronización, historial del dataset, objetivos y reglas de negocio, asesor y reportes |
| `npm run test:api` | 15 pruebas en verde contra PostgreSQL en memoria: sincronización, conflictos, eliminaciones, paginación, clave de la API y validaciones |
| `npm run build` | Build de producción correcto |
| GitHub Actions | Lint, pruebas y build web en cada push, y compilación del APK de depuración como artefacto |
| Pruebas manuales | Flujo oficina → campo → seguimiento en web y APK. Vinculación por QR. Lectura de etiquetas QR. Captura sin conexión. Vencimiento de sesión. Usuario desactivado. Operador que intenta abrir el Dashboard. Supervisor sin acceso a la edición de plantillas. Knowledge: crear, evaluar y eliminar un objetivo; reglas R001 a R004 con el dataset. Advisory: prioridades, consultas y las tres preguntas del dataset. Reportes: los cinco tipos, el formulario con sus columnas y el periodo. Vistas de celular sin desbordes. Casos CP-01 a CP-14 |

---

## 7. Historial de cambios

El historial completo está en `git log`, con commits pequeños y descriptivos. Por etapas:

1. **Base y hallazgos funcionales.** Organización, Inventario, Formularios, Planificación, Seguimiento, Dashboard táctico y GANUS Operativo, según la matriz.
2. **Backend y sincronización.** API Express, esquema PostgreSQL en Neon, modo local, sincronización de todas las colecciones, eliminaciones y hora real de edición.
3. **Seguridad.** Contraseñas cifradas, clave de la API y conexión de un dispositivo nuevo desde el ingreso.
4. **Calidad.** Pruebas con Vitest y node:test, integración continua y configuración de firma del APK de producción.
5. **Campo.** Lector QR, vinculación por QR, tablero táctil, identidad bloqueada, fecha automática, etiqueta QR y revisión de capturas en Planificación.
6. **Acceso.** Vencimiento de sesión, rutas protegidas, validación del usuario en cada navegación y permisos por rol en la interfaz.
7. **Pulido final.** Tipos de campo reales, nombre "Formularios" en todos los textos, corrección de fechas, carga por módulo, limpieza de código sin uso, dependencias y documentación.
8. **Fase 2.** Dashboard estratégico con objetivos y reglas de negocio, asesor operativo, reportes descargables, panel del Dashboard con datos reales y retiro del motor de Knowledge heredado.
9. **Revisión final con el dataset y los diseños del Excel.** Comparación de cada pantalla con las imágenes de referencia de Planificación, Seguimiento, Dashboard y GANUS Operativo: filtros por actividad y segmento, Advisory operacional en Seguimiento, títulos del Dashboard, encabezado móvil y validación de fechas de las tareas. Además: claves Chapeta e ID LoRa, fechas de nacimiento para el filtro por edad, historial de vacunas y producción, indicadores I001 a I003, reglas R001 a R004 y las preguntas del dataset en Advisory.

---

## 8. Limitaciones conocidas y trabajo futuro

Se documentan con transparencia para priorizar una siguiente fase.

### Seguridad
- **Autorización en el cliente.** Permisos y sesiones se controlan en la aplicación. La API protege el acceso con la clave del dispositivo, pero no identifica al usuario en cada petición. Siguiente paso: autenticación en el servidor con tokens por usuario (por ejemplo, JWT con expiración) y permisos validados en la API.
- **Clave del dispositivo.** Si se incorpora en el APK con `VITE_GANUS_API_KEY`, se puede extraer del paquete. Protege del acceso casual, no es un secreto fuerte. Por eso se entrega por correo y se vincula por QR.
- **Cuenta interna de soporte.** El Superusuario de GANUS tiene credenciales fijas en el código del cliente. Antes de una operación comercial debe moverse al servidor o desactivarse en los builds de cliente.
- **CORS abierto y sin límite de peticiones.** La API acepta cualquier origen y no limita la frecuencia de peticiones. Conviene restringir los orígenes a los dominios de la web y del APK y agregar *rate limiting*.

### Datos
- **Evidencias dentro del registro.** Fotos, audios, videos, documentos y firmas se guardan como data URL dentro del registro sincronizado. Funciona con volúmenes de prueba, pero en producción conviene un almacenamiento de objetos (S3, Vercel Blob) y guardar solo la referencia.
- **Almacenamiento local.** El navegador y el APK usan `localStorage`, con un límite cercano a 5–10 MB. Para fincas grandes conviene migrar a IndexedDB o SQLite (Capacitor).
- **Conflictos.** Gana la edición más reciente por registro, salvo las capturas de tareas, que se suman. Dos ediciones simultáneas del mismo registro de catálogo no se fusionan campo a campo.

### Funcionalidad
- **iOS:** compilar y publicar desde macOS con Xcode. El código ya es compatible con Capacitor.
- **Notificaciones push** para avisar al operario de una tarea nueva sin abrir la app.
- **RFID nativo** por Bluetooth Low Energy. Hoy se usan lectores que funcionan como teclado.
- **Asesor con IA.** Advisory responde con reglas y palabras clave sobre los datos del dispositivo. Un modelo de lenguaje permitiría preguntas abiertas, a cambio de requerir conexión y enviar datos a un servicio externo.
- **Reportes en el APK.** En el celular los reportes se consultan en pantalla; la descarga a Excel y la impresión están en la versión web, porque el visor de Android no descarga archivos generados. Se puede agregar con el plugin de archivos de Capacitor.
- **Plan sanitario configurable.** La vigencia de cada vacuna (aftosa 180 días, las demás un año) y los umbrales de bajo peso (380 kg) y producción baja (10 L/día) están en el código. Conviene que el administrador los defina por finca.
- **Históricos de indicadores.** Los indicadores se calculan con el estado actual; guardar una foto periódica permitiría ver su tendencia en el dashboard estratégico.

### Mantenimiento
- **Componentes grandes.** Algunos módulos heredados (Planificación, el constructor de formularios) concentran mucha lógica en un solo archivo. Conviene dividirlos al seguir creciendo.
- **Pruebas de interfaz.** Las pruebas actuales cubren servicios y reglas de negocio. El siguiente paso son pruebas de extremo a extremo (Playwright) para los flujos CP-01 a CP-14.
- **Avisos de dependencias de desarrollo.** `npm audit` todavía reporta avisos en herramientas de desarrollo (dependencias de ESLint). No afectan el build ni la aplicación publicada.
- **Tipado.** Migrar gradualmente a TypeScript reduciría errores en los contratos entre la app y la API.
