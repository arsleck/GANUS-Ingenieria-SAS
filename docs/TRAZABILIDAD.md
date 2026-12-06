# Matriz de trazabilidad de hallazgos

Relaciona cada hallazgo de la revisión funcional con su implementación en GANUS: dónde verlo en la aplicación, cómo comprobarlo y en qué commit quedó.

- **Fuentes:** *Hallazgos 15 ago 2026 ajustado* (Excel, una hoja por módulo) y *Documento de sustento funcional y técnico* (Word, identificadores OR, IN, FE, PL, SO, DT y GO, y casos de prueba CP).
- **Estado:** ✅ implementado · ◐ implementado con alcance acotado (se explica en la fila).
- **Commits:** abreviados; `git show <commit>` muestra el detalle.

## 1. Organización

| ID | Hallazgo | Dónde verlo | Cómo comprobarlo | Estado | Commits |
| --- | --- | --- | --- | --- | --- |
| OR-01 | Relación Grupo–Finca opcional y filtro de fincas por grupo | Organización → Fincas | Crear una finca sin grupo y otra con grupo; filtrar la lista por grupo | ✅ | `33d26b2` |
| OR-01 | Código automático del Grupo Empresarial (secuencia) | Organización → Grupos | Crear un grupo: recibe `GRP-0000` sin digitarlo | ✅ | `33d26b2` |
| OR-02 | Departamento → Municipio dependientes; Industria → Sector → Negocio, visibles en la lista | Organización → Fincas → Nueva finca | Al elegir un departamento solo aparecen sus municipios; la clasificación se ve en la lista de fincas | ✅ | `a67a191` |
| OR-03 | Segmentación física de la finca (lote, parcela, potrero, corral) que alimenta la ubicación de los activos | Organización → Fincas → Segmentación | Crear un potrero y elegirlo como ubicación de un activo | ✅ | `bf82747`, `5dc3067` |
| OR-04 | Roles predefinidos e informativos; el Superusuario no se muestra al cliente | Organización → Roles | Con Administrador1 los roles son solo consulta y no aparece Superusuario | ✅ | `42c14a3`, `9e4f201` |
| OR-04 | Permisos definidos centralmente y aplicados en la interfaz: cada rol ve solo las acciones que puede ejecutar | Formularios, Organización, Planificación, Inventario | Con un Supervisor no aparece **Nueva plantilla**, los borradores no se abren para editar, Organización queda en modo consulta y la URL del editor redirige; el Administrador conserva todo | ✅ | `ac7ae9e`, `87b5add`, `459c42c` |
| OR-05 | Rutas protegidas y sesión que vence: el operador no entra al menú de oficina | Cualquier ruta | Sin sesión toda ruta lleva al ingreso; tras 30 min sin uso o 12 h en total la sesión vence; un usuario desactivado sale de inmediato; un operador que escribe `#/` termina en su buzón | ✅ | `30f095c`, `089f6de` |
| OR-05 | Entrega con un único Administrador1 que completa sus datos y crea los usuarios; Grupo, Finca y Rol amarrados; finca editable dentro del grupo | Login y Organización → Usuarios | Primer ingreso pide nombre, correo y nueva contraseña; admin / 123456 entra a la misma cuenta; en la edición de un usuario solo cambian finca (mismo grupo) y rol (predefinido) | ✅ | `839dfbc`, `64d8e41`, `9e4f201`, `0050a6a`, `de7d298` |
| OR-06 | Procesos ligados a Formularios, actividades en varios procesos, ciclos de vida (nombre, tiempo, tratamiento) | Organización → Procesos / Actividades / Ciclos de vida | Asignar una actividad a dos procesos; crear un ciclo "Destete" con tiempo y tratamiento | ✅ | `a37781e`, `61d1dc7` |

## 2. Inventario

| ID | Hallazgo | Dónde verlo | Cómo comprobarlo | Estado | Commits |
| --- | --- | --- | --- | --- | --- |
| Excel | Títulos en los filtros: Por dominio, Por estado | Inventario | Los dos filtros muestran su título | ✅ | `e765ac9` |
| IN-01 | Código automático del activo | Inventario → Nuevo activo | El código no se digita: se asigna con la secuencia | ✅ | `15a88aa` |
| IN-02 | Taxonomía Dominio → Categoría → Tipo → Subtipo parametrizable (p. ej. un tractor) | Inventario → Taxonomía | Crear la categoría "Maquinaria" y el tipo "Tractor" y registrar un tractor | ✅ | `6d79be3` |
| IN-03 | Sexo, raza, edad y fecha para activos biológicos; relación Padre/Hijo | Inventario → Nuevo activo (biológico) → Relaciones | Registrar una cría y relacionarla con su madre; los 30 animales del dataset muestran su edad | ✅ | `400f929`, `1f77cca`, `174d2f8` |
| IN-04 | Varios identificadores por activo | Inventario → Nuevo activo → Identificadores | Agregar RFID y chapeta; buscar el activo por cualquiera de los dos | ✅ | `15a88aa` |
| IN-05 | Finca derivada del usuario (informativa) y ubicación desde Organización; por defecto, la finca | Inventario → Nuevo activo | La finca no es editable; sin ubicación el activo queda en la finca | ✅ | `5dc3067` |
| IN-06 | Documentos del activo y carga masiva desde Excel con mapeo de columnas | Inventario → Ficha del activo / Carga masiva | Adjuntar un documento; importar un Excel asignando sus columnas | ✅ | `82c9e8b`, `f83dbf0` |
| Excel | Tareas de onboarding (carga masiva, clasificación de usuarios, procesos y actividades) | Inventario, Organización | Cubierto por IN-06, OR-05 y OR-06 | ✅ | — |

## 3. Formularios (Field Engine)

| ID | Hallazgo | Dónde verlo | Cómo comprobarlo | Estado | Commits |
| --- | --- | --- | --- | --- | --- |
| FE-01 | El menú se llama Formularios: crear, previsualizar y publicar; una plantilla publicada es un formulario y no se modifica | Formularios | Publicar una plantilla: queda "Publicada" y solo admite una nueva versión. En los módulos del menú ningún texto dice ya "Field Engine" ni "MAKE Control" | ✅ | `561aa7e`, `80063d1`, versión base |
| FE-02 | Quitar Registros dinámicos, Módulos consumidores, contexto funcional y asignación (se hace en Planificación) | Formularios | Esas secciones ya no existen | ✅ | `adbe65c` |
| FE-03 | Resumen Plantillas / Publicadas / Borradores; solo se editan las no publicadas | Formularios → Plantillas | Contadores por estado; las publicadas abren en modo consulta | ✅ | versión base, `adbe65c` |
| FE-04 | Código del formulario automático y no editable | Formularios → Plantilla | El código aparece como dato de solo lectura | ✅ | `4b71559` |
| FE-05 | Campos clave / claves de búsqueda (RFID, ID LoRa, ID GANUS, ID animal, chapeta, nombre) con lista desde la base de datos | Formularios → Plantilla → Claves de búsqueda | Una clave RFID o Chapeta despliega los activos existentes | ✅ | `4b71559`, `7ed45d1` |
| FE-06 | Precarga de datos relacionados (ID animal → nombre, raza, peso…) | Formularios → Capturar | Al identificar el activo se llenan sus datos; los de identidad (nombre, código, RFID, chapeta) quedan bloqueados y la fecha y hora se completan solas | ✅ | `4b71559`, `f782564` |
| Excel | Tipos de campo funcionales: ubicación GPS, documento, firma, usuario y activo | Formularios → Capturar | El GPS toma la posición del dispositivo con su precisión, la firma se dibuja con el dedo, usuario y activo listan el catálogo real; el detalle del registro los muestra legibles | ✅ | `684e0b6`, `5c8ac0e` |
| Excel | Formularios de campo GANUS listos para usar | Formularios | Vienen publicados los 14 formularios (pesaje, vacunación, parto…) | ✅ | `7567166` |

## 4. Planificación

| ID | Hallazgo | Dónde verlo | Cómo comprobarlo | Estado | Commits |
| --- | --- | --- | --- | --- | --- |
| PL-01 | El menú se llama Planificación y concentra tareas unitarias y masivas con formularios, recursos, contexto y calendario | Planificación | Calendario con todas las tareas por recurso y filtros | ✅ | `e2d6ba8`, `ba1d23b`, `8c81b18` |
| PL-02 | Datos base de toda tarea: tipo, formulario, clave (no editable), recurso, fechas, prioridad, descripción; contexto opcional | Planificación → Nueva tarea | El asistente exige los obligatorios; proceso, actividad y segmento son opcionales | ✅ | `6dc3555` |
| PL-03 | Tarea unitaria: un formulario → un activo → un recurso → una captura | Planificación → Nueva tarea → Unitaria | El activo se elige por su clave y llega identificado al móvil | ✅ | `e2d6ba8`, `6dc3555` |
| PL-04 | Tarea masiva: todos, porcentaje o filtros combinados | Planificación → Nueva tarea → Masiva | Filtrar Especie = Bovino y Edad 3–12 meses; o tomar el 20 % | ✅ | `e2d6ba8`, `1f77cca` |
| PL-05 | Vista previa obligatoria (población, muestra, condiciones, recurso, formulario, fechas, prioridad) | Paso "Consolidación" | No se publica sin ver el alcance | ✅ | `6dc3555` |
| PL-06 | Probar tarea: simular lo que recibe el operador | Botón **Probar tarea** | Muestra activo de ejemplo, clave, datos precargados y campos | ✅ | `6dc3555` |
| PL-07 | Estados Borrador → Validada → Programada → Disponible → En ejecución → Completada / Cancelada | Planificación y Seguimiento | Guardar no envía al campo; publicar sí | ✅ | `e2d6ba8`, `ba1d23b` |
| PL-08 | Periodicidad separada de la segmentación, con reevaluación de la población | Nueva tarea → Periodicidad | Cada repetición recalcula la población; el calendario mensual muestra las repeticiones proyectadas | ✅ | `e2d6ba8`, `8c81b18` |
| PL-09 | Work package al móvil: formulario, clave, recurso, fechas, prioridad, contexto y población; no todo el inventario | GANUS Operativo | El operario ve solo los activos de su tarea | ✅ | `4aa60a5`, `e79fa8e` |
| Excel | La tarea aparece en el buzón del móvil del recurso asignado | GANUS Operativo (otro dispositivo) | Crear la tarea en el PC y verla en el celular del recurso | ✅ | `f96650f`, `71d467b` |

## 5. Seguimiento Operativo

| ID | Hallazgo | Dónde verlo | Cómo comprobarlo | Estado | Commits |
| --- | --- | --- | --- | --- | --- |
| SO-01 | Tareas → Seguimiento Operativo: avance y estado (vencidas, en curso, pendientes, ejecutadas) | Seguimiento Operativo | Tablero por estado | ✅ | `f0af532`, `422cdd7` |
| SO-02 | Totales y cumplimiento (ejecutadas / total) | Seguimiento Operativo | Tarjetas de totales e indicador de cumplimiento, más su tendencia semanal | ✅ | `f0af532`, `eef8497` |
| Excel | Diseño de referencia de Seguimiento (imagen de la hoja): filtros por prioridad, proceso-actividad, segmento geográfico y responsable; Advisory operacional con "¿Qué desea saber?" | Seguimiento Operativo | Filtrar por segmento geográfico; en Advisory operacional preguntar "¿Qué tareas están vencidas?" | ✅ | `af07c24` |
| SO-03 | Filtros por estado, tipo, vencimiento y recurso; consulta de lo registrado en una tarea | Seguimiento Operativo → detalle; Planificación → detalle → Población | Filtrar por recurso y abrir una tarea con sus capturas; cada animal registrado muestra sus valores y **Ver registro** abre la captura completa | ✅ | `422cdd7`, `c90f6cd` |

## 6. Dashboard táctico

| ID | Hallazgo | Dónde verlo | Cómo comprobarlo | Estado | Commits |
| --- | --- | --- | --- | --- | --- |
| DT-01 | Los indicadores del negocio se definen en el onboarding y alimentan el dashboard | Primer ingreso del administrador; Dashboard → Configurar; Organización → Indicadores | Elegir 4 indicadores con meta; el Dashboard muestra solo esos, en verde o rojo | ✅ | `5744bf9`, `0ff66a7`, `9d9e5d6` |
| Excel | Diseño de referencia del Dashboard (imagen de la hoja): "Resumen táctico", "Indicadores clave de negocio" y panel GANUS Advisory con consultas sugeridas | Dashboard táctico | Los títulos y el panel del asesor coinciden con la imagen | ✅ | `7044fff`, `fab56ea` |
| DT-01 | Dashboard estratégico y Knowledge (fase 2): los indicadores del onboarding alimentan objetivos con meta y reglas de negocio | Knowledge | Crear el objetivo "Reducir alertas abiertas" con meta ≤ 3: aparece En riesgo con el valor real; una regla "Tareas vencidas mayor que 3" registra el riesgo y su recomendación | ✅ | `278dc6e`, `be54e85`, `d14ac7e` |
| DT-01 | Reglas, indicadores y preguntas del dataset de pruebas: R001 peso < 380, R002 vacuna vencida, R003 próximo parto, R004 producción baja; I001 a I003 | Knowledge, Advisory, Dashboard | Knowledge muestra R002 (30 animales con aftosa vencida desde el 14 jul 2026) y R004 (Vaca 1, 9 L/día); Advisory responde las tres preguntas del dataset (producción promedio: 14,5 L por animal al día) | ✅ | `a3b0059`, `fec9806`, `3bfef47`, `8e454b3` |
| DT-01 | Asesor y reportes de la fase 2 | Advisory, Reportes y panel del Dashboard | Advisory prioriza vencidas, alertas y riesgos y responde "¿Qué tareas están vencidas?" con la lista real; Reportes descarga a Excel el registro de peso con una columna por campo | ✅ | `417017e`, `a18b81c`, `fab56ea` |

## 7. Gestión operativa del operador (GANUS Operativo)

| ID | Hallazgo | Dónde verlo | Cómo comprobarlo | Estado | Commits |
| --- | --- | --- | --- | --- | --- |
| GO-01 | Espacio de trabajo móvil: qué hacer, pocas acciones, buzón por criticidad o vencimiento | GANUS Operativo (APK) | Botones por prioridad y lista ordenada por vencimiento | ✅ | `4aa60a5` |
| GO-02 | Identificación por clave (RFID, código), QR y voz; dictado de campos | Ejecutar tarea | Tocar el animal en el tablero (pendientes / registrados / todos), buscarlo por chapeta, decir su chapeta o escanear su etiqueta QR (Inventario → ficha → Etiqueta QR); dictar un valor | ✅ | `1ec433e`, `e79fa8e`, `3031bba`, `5fdd109`, `5dd74a6`, `3988e11`, `9c17ba4`, `5ef3c48` |
| GO-03 | Alertas de campo (cercas, animal lesionado) que llegan a Planificación y se convierten en tareas según reglas | Botón **ALERTA**; Planificación → Reglas | Crear la regla Sanidad Crítica → formulario; reportar la alerta: la tarea llega al buzón del responsable | ✅ | `885b216`, `750e809`, `09f0d8e` |
| GO-04 | Offline y dataset de formularios: datos locales y sincronización al recuperar conexión | Indicador de conexión; Configuración → Servidor | Capturar en modo avión y reconectar: se sincroniza con la hora real de la edición | ✅ | `f0337d4`, `f96650f`, `71d467b` |
| GO-05 | Tareas masivas en el móvil con la población ya definida | GANUS Operativo | El móvil no segmenta: recorre la población con **Guardar y siguiente** | ✅ | `4aa60a5`, `e79fa8e` |
| Excel | Diseño de referencia de GANUS Operativo (imágenes de la hoja): buzón por botones de criticidad, progreso del periodo, botón ALERTA, búsqueda por clave o voz, cobertura de la tarea y **Guardar y siguiente** | GANUS Operativo en un celular | Las pantallas siguen las dos imágenes; el encabezado cabe en 375 px aun sin conexión | ✅ | `e79fa8e`, `6494848` |
| Excel | Funcionar en celulares Android e iOS y tabletas | APK Android | Diseño adaptable a celular y tableta. Se entrega el APK de Android; iOS necesita compilarse en macOS con Xcode | ◐ Android | `7b58bf6` |

## 8. Casos mínimos de prueba (sección 6 del documento)

| Caso | Cómo ejecutarlo en GANUS | Cubierto por |
| --- | --- | --- |
| CP-01 | Organización → Fincas → Nueva finca, sin grupo | OR-01 |
| CP-02 | Nueva finca con grupo; filtrar por ese grupo | OR-01 |
| CP-03 | Inventario → Nuevo activo: código automático y taxonomía | IN-01, IN-02 |
| CP-04 | Activo biológico con sexo, raza, edad y madre | IN-03 |
| CP-05 | Formulario con clave RFID: código automático | FE-04, FE-05 |
| CP-06 | Publicar el formulario: deja de ser editable | FE-01, FE-03 |
| CP-07 | Tarea unitaria: un activo, un recurso, una captura | PL-03 |
| CP-08 | Tarea masiva por filtros con alcance visible antes de publicar | PL-04, PL-05 |
| CP-09 | Tarea masiva por muestra (20 %) | PL-04 |
| CP-10 | **Probar tarea** antes de publicar | PL-06 |
| CP-11 | En el APK, modo avión: identificar, capturar y guardar; al reconectar se sincroniza | GO-04 |
| CP-12 | Alerta de campo que llega a Planificación y se convierte en tarea por regla | GO-03 |
| CP-13 | Seguimiento: filtros, estados, cumplimiento y detalle | SO-01 a SO-03 |
| CP-14 | Trazabilidad: historial de la tarea (quién la creó, validó, publicó y ejecutó) y capturas registradas | PL-07, SO-03 |

## 9. Más allá de los hallazgos

| Mejora | Qué aporta | Commits |
| --- | --- | --- |
| API y base de datos en la nube (Express + PostgreSQL en Neon, publicada en Vercel) | Oficina y celulares comparten tareas, capturas, alertas, activos, formularios, usuarios y catálogos | `4394329`, `f96650f`, `5eb662b`, `71d467b` |
| Sincronización robusta | Las capturas de dos dispositivos sobre la misma tarea se suman; las eliminaciones se propagan; las ediciones sin conexión viajan con su hora real | `b267303`, `5eb662b`, `71d467b` |
| Seguridad | Contraseñas cifradas (PBKDF2 con sal) y clave de dispositivo exigida por la API publicada (comparación en tiempo constante) | `4634682`, `4394329`, `6b317b2` |
| Vinculación por QR | Un equipo conectado muestra un QR con dirección y clave; el celular lo escanea y queda sincronizado sin escribir nada | `6b317b2`, `5ef3c48` |
| Dispositivo nuevo listo para usar | El APK viene apuntando al servidor publicado y el login muestra el estado de sincronización | `18d2981`, `ca3c502` |
| Calendario Día / Semana / Mes | Vista de agenda y repeticiones proyectadas | `8c81b18` |
| Calidad | 53 pruebas del frontend (Vitest), 15 de la API (PostgreSQL en memoria) e integración continua que también genera el APK | `984b196`, `753ca78`, `7536685` |
| Código limpio | 97 archivos heredados se eliminaron (los que nada importaba y el motor de Knowledge simulado); carga por módulo (React.lazy) para un ingreso más rápido; 0 vulnerabilidades en dependencias de producción | `0712ba3`, `faa5286`, `459c42c`, `e035e73` |
| Fechas correctas | Las fechas sin hora se leen como fecha local: antes las alertas aparecían un día antes en Colombia | `5c8ac0e` |
| APK de producción | Configuración de firma release con llave fuera del repositorio | `f598d2f` |

## 10. Dónde quedó cada opción del menú anterior

El menú tiene los siete módulos administrativos que pide el documento, más los tres de la fase 2 (Knowledge, Advisory y Reportes). Las opciones de la versión 2.0 quedaron así:

| Antes (v2.0) | Ahora |
| --- | --- |
| Inicio | Dashboard táctico |
| Planificación · MAKE, Calendario, Órdenes | Planificación |
| Alertas | Planificación (alertas de campo y reglas) |
| Control táctico, Indicadores | Seguimiento Operativo |
| Tareas | Seguimiento Operativo |
| Operativo | GANUS Operativo |
| Lotes | Organización → Segmentación física de la finca |
| Formularios · Field Engine | Formularios |
| Planificación · MAKE Control (botón en Formularios) | **Ir a Planificación** |
| Knowledge, Advisory, Reportes | Reconstruidos con datos reales (fase 2) y de nuevo en el menú |

Los enlaces antiguos (`/calendario`, `/work-orders`, `/tareas`…) redirigen al módulo nuevo.
