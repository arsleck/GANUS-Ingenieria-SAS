/**
 * ==========================================================
 * Datos: Formularios base de GANUS
 * Módulo: Formularios (Field Engine)
 *
 * Las 14 pantallas móviles definidas en "Formularios GANUS".
 * Se entregan publicadas para que Planificación pueda asignarlas
 * desde el primer ingreso. Siguiendo la premisa del documento,
 * no se piden datos que el sistema ya conoce: el animal se ubica
 * por clave de búsqueda (RFID, chapeta, código) y sus datos se
 * precargan; responsable y fecha del registro son automáticos.
 * ==========================================================
 */

const PUBLICADO = "2026-01-02T08:00:00.000Z";

export const catalogosBase = [
  { id: "cat-condicion-corporal", name: "Condición corporal", description: "Escala visual de condición corporal.", values: ["Muy baja", "Baja", "Normal", "Alta"], active: true },
  { id: "cat-sexo", name: "Sexo", description: "Sexo del animal.", values: ["Macho", "Hembra"], active: true },
  { id: "cat-raza", name: "Raza", description: "Razas registradas en la operación.", values: ["Brahman", "Gyr", "Holstein", "Normando", "Cebú", "Murrah", "Mestizo"], active: true },
  { id: "cat-procedencia", name: "Procedencia", description: "Origen del animal.", values: ["Nacimiento en finca", "Compra", "Traslado entre fincas"], active: true },
  { id: "cat-via-aplicacion", name: "Vía de aplicación", description: "Vía de administración de productos veterinarios.", values: ["Oral", "Inyectable", "Subcutánea", "Intramuscular", "Tópico"], active: true },
  { id: "cat-vacuna", name: "Vacuna", description: "Vacunas del plan sanitario.", values: ["Aftosa", "Brucelosis", "Carbón bacteridiano", "Rabia", "Triple bovina"], active: true },
  { id: "cat-fabricante", name: "Fabricante", description: "Laboratorios veterinarios.", values: ["Vecol", "Zoetis", "MSD Salud Animal", "Boehringer Ingelheim", "Otro"], active: true },
  { id: "cat-unidad-dosis", name: "Unidad de dosis", description: "Unidad de medida de la dosis.", values: ["ml", "cc"], active: true },
  { id: "cat-frecuencia", name: "Frecuencia", description: "Frecuencia de un tratamiento.", values: ["Cada 8 horas", "Cada 12 horas", "Cada 24 horas", "Dosis única"], active: true },
  { id: "cat-evento-sanitario", name: "Tipo de evento sanitario", description: "Eventos sanitarios observados en campo.", values: ["Cojera", "Fiebre", "Diarrea", "Mastitis", "Herida", "Otro"], active: true },
  { id: "cat-severidad", name: "Nivel de severidad", description: "Severidad del evento.", values: ["Bajo", "Medio", "Alto"], active: true },
  { id: "cat-metodo-reproductivo", name: "Método reproductivo", description: "Método de servicio.", values: ["Inseminación artificial", "Monta natural"], active: true },
  { id: "cat-veterinario", name: "Veterinario", description: "Profesionales que atienden la operación.", values: ["Ana Torres"], active: true },
  { id: "cat-resultado-prenez", name: "Resultado de preñez", description: "Resultado del diagnóstico.", values: ["Preñada", "No preñada"], active: true },
  { id: "cat-estado-cria", name: "Estado de la cría", description: "Condición de la cría al nacer.", values: ["Vivo", "Muerto"], active: true },
  { id: "cat-causa-muerte", name: "Causa de muerte", description: "Causa de mortalidad.", values: ["Enfermedad", "Accidente", "Depredación", "Desconocida"], active: true },
  { id: "cat-si-no", name: "Sí / No", description: "Respuesta binaria.", values: ["Sí", "No"], active: true },
  { id: "cat-estado-general", name: "Estado general", description: "Estado general del animal.", values: ["Excelente", "Bueno", "Regular", "Malo"], active: true },
  { id: "cat-hidratacion", name: "Hidratación", description: "Estado de hidratación.", values: ["Correcta", "Deficiente"], active: true },
];

let secuencia = 0;

/** Crea un campo con la misma estructura del constructor. */
const campo = (name, key, type, opciones = {}) => ({
  id: `${key}-${(secuencia += 1)}`,
  name,
  key,
  type,
  required: false,
  helpText: "",
  defaultValue: "",
  placeholder: "",
  captureMethods: ["manual"],
  catalogId: "",
  validations: [],
  visible: true,
  prefillFrom: "",
  ...opciones,
});

const animal = (name = "Animal", key = "animal") =>
  campo(name, key, "short-text", { required: true, prefillFrom: "nombre", captureMethods: ["rfid", "voice", "manual"], helpText: "Se completa al identificar el animal por RFID, chapeta o código." });
const fecha = (name = "Fecha", key = "fecha") => campo(name, key, "date", { required: true });
const lista = (name, key, catalogId, opciones = {}) => campo(name, key, "list", { catalogId, ...opciones });
const numero = (name, key, opciones = {}) => campo(name, key, "decimal", opciones);
const texto = (name, key, opciones = {}) => campo(name, key, "short-text", opciones);
const foto = () => campo("Fotografía", "fotografia", "image", { captureMethods: ["camera"] });
const observaciones = () => campo("Observaciones", "observaciones", "long-text", { captureMethods: ["manual", "voice"] });

const plantilla = (n, name, description, processId, activityTypeId, fields, searchKeys = ["rfid", "animalId", "ganusId"]) => ({
  id: `FE-TPL-${String(n).padStart(2, "0")}`,
  code: `FE-${String(n).padStart(4, "0")}`,
  versionGroupId: `FE-GRP-${String(n).padStart(2, "0")}`,
  name,
  description,
  processId,
  activityTypeId,
  assetTypeId: "",
  farmId: "",
  state: "published",
  version: 1,
  createdAt: PUBLICADO,
  updatedAt: PUBLICADO,
  publishedAt: PUBLICADO,
  sections: [{ id: `FE-SEC-${n}`, name: "Registro", description: "", fields }],
  contextKeys: ["responsible", "eventDate", "recordCode"],
  searchKeys,
  history: [{ id: `FE-HIS-${n}`, action: "published", version: 1, date: PUBLICADO }],
});

export const plantillasBase = [
  plantilla(1, "Registro de peso", "Pesaje del animal en báscula.", "PRC-NUT", "ACT-PES", [
    animal(), texto("RFID", "rfid", { prefillFrom: "rfid" }), fecha(), campo("Hora", "hora", "datetime"),
    numero("Peso actual (kg)", "peso_actual", { required: true, captureMethods: ["scale", "manual", "voice"] }),
    lista("Condición corporal", "condicion_corporal", "cat-condicion-corporal"), observaciones(),
  ]),
  plantilla(2, "Registro de animal", "Alta de un animal nuevo en el inventario.", "PRC-INV", "ACT-COM", [
    texto("RFID", "rfid", { required: true, captureMethods: ["rfid", "manual"] }), texto("T1 asociado", "t1_asociado"),
    texto("Chapeta", "chapeta"), texto("Nombre", "nombre", { required: true }), lista("Sexo", "sexo", "cat-sexo", { required: true }),
    lista("Raza", "raza", "cat-raza"), fecha("Fecha de nacimiento", "fecha_nacimiento"), lista("Procedencia", "procedencia", "cat-procedencia"),
    numero("Peso inicial (kg)", "peso_inicial"), foto(), observaciones(),
  ], ["rfid"]),
  plantilla(3, "Desparasitación", "Aplicación de antiparasitario.", "PRC-SAN", "ACT-DES", [
    animal(), texto("Producto", "producto", { required: true }), texto("Lote del producto", "lote_producto"), fecha(),
    numero("Dosis", "dosis", { required: true }), lista("Vía de aplicación", "via_aplicacion", "cat-via-aplicacion"), observaciones(),
  ]),
  plantilla(4, "Vacunación", "Aplicación de vacuna del plan sanitario.", "PRC-SAN", "ACT-VAC", [
    animal(), lista("Vacuna", "vacuna", "cat-vacuna", { required: true }), lista("Fabricante", "fabricante", "cat-fabricante"),
    texto("Lote de vacuna", "lote_vacuna"), fecha("Fecha de aplicación", "fecha"), numero("Dosis", "dosis", { required: true }),
    lista("Unidad", "unidad", "cat-unidad-dosis"), lista("Vía de aplicación", "via_aplicacion", "cat-via-aplicacion"),
    fecha("Próxima dosis", "proxima_dosis"), observaciones(),
  ]),
  plantilla(5, "Tratamiento médico", "Registro de un tratamiento veterinario.", "PRC-SAN", "ACT-TRA", [
    animal(), texto("Diagnóstico", "diagnostico", { required: true }), texto("Medicamento", "medicamento", { required: true }),
    numero("Dosis", "dosis"), lista("Frecuencia", "frecuencia", "cat-frecuencia"), campo("Duración (días)", "duracion_dias", "number"),
    fecha("Fecha de inicio", "fecha_inicio"), fecha("Fecha de fin", "fecha_fin"), observaciones(),
  ]),
  plantilla(6, "Evento sanitario", "Novedad sanitaria observada en campo.", "PRC-SAN", "ACT-TRA", [
    animal(), fecha(), lista("Tipo de evento", "tipo_evento", "cat-evento-sanitario", { required: true }),
    lista("Nivel de severidad", "severidad", "cat-severidad", { required: true }), campo("Descripción", "descripcion", "long-text", { captureMethods: ["manual", "voice"] }),
    foto(), lista("Veterinario", "veterinario", "cat-veterinario"),
  ]),
  plantilla(7, "Inseminación", "Servicio reproductivo de una hembra.", "PRC-REP", "ACT-INS", [
    animal("Hembra", "hembra"), fecha(), lista("Método", "metodo", "cat-metodo-reproductivo", { required: true }),
    texto("Macho", "macho"), texto("Centro genético", "centro_genetico"), texto("Código de pajilla", "codigo_pajilla"),
    texto("Raza del macho", "raza_macho"), texto("Lote de semen", "lote_semen"), lista("Veterinario", "veterinario", "cat-veterinario"), observaciones(),
  ]),
  plantilla(8, "Diagnóstico de preñez", "Resultado de la palpación o ecografía.", "PRC-REP", "ACT-PRE", [
    animal(), fecha(), lista("Resultado", "resultado", "cat-resultado-prenez", { required: true }),
    campo("Edad gestacional (días)", "edad_gestacional", "number"), lista("Veterinario", "veterinario", "cat-veterinario"), foto(), observaciones(),
  ]),
  plantilla(9, "Compra de animales", "Ingreso de animales por compra.", "PRC-INV", "ACT-COM", [
    texto("Proveedor", "proveedor", { required: true }), fecha("Fecha de compra", "fecha"), texto("Número de factura", "numero_factura"),
    campo("Cantidad", "cantidad", "number", { required: true }), numero("Valor total", "valor_total"), observaciones(),
  ], ["assetName"]),
  plantilla(10, "Parto", "Registro del parto y la cría.", "PRC-REP", "ACT-PAR", [
    animal("Madre", "madre"), fecha("Fecha de parto", "fecha"), campo("Hora", "hora", "datetime"),
    lista("Sexo de la cría", "sexo_cria", "cat-sexo", { required: true }), numero("Peso al nacer (kg)", "peso_nacimiento"),
    lista("Estado de la cría", "estado_cria", "cat-estado-cria", { required: true }), texto("Complicaciones", "complicaciones"), foto(), observaciones(),
  ]),
  plantilla(11, "Mortalidad", "Baja de un animal por muerte.", "PRC-INV", "ACT-COM", [
    animal(), fecha(), campo("Hora", "hora", "datetime"), lista("Causa", "causa", "cat-causa-muerte", { required: true }),
    lista("Necropsia", "necropsia", "cat-si-no"), campo("Descripción", "descripcion", "long-text"), foto(), observaciones(),
  ]),
  plantilla(12, "Venta de animales", "Salida de animales por venta.", "PRC-INV", "ACT-COM", [
    texto("Comprador", "comprador", { required: true }), fecha("Fecha de venta", "fecha"), animal("Animal", "animal"),
    numero("Peso de venta (kg)", "peso_venta"), numero("Precio por kg", "precio_kg"), numero("Valor total", "valor_total"),
    campo("Documento soporte", "documento_soporte", "document", { captureMethods: ["file", "camera"] }),
  ]),
  plantilla(13, "Inspección de bienestar animal", "Revisión de bienestar del animal.", "PRC-BIE", "ACT-INP", [
    animal(), lista("Condición corporal", "condicion_corporal", "cat-condicion-corporal", { required: true }),
    lista("Estado general", "estado_general", "cat-estado-general", { required: true }), lista("Hidratación", "hidratacion", "cat-hidratacion"),
    foto(), observaciones(),
  ]),
  plantilla(14, "Configuración de ciclo de ceba", "Parámetros de un lote en ceba.", "PRC-NUT", "ACT-PES", [
    texto("Lote", "lote", { required: true }), fecha("Fecha de inicio", "fecha_inicio"), campo("Animales", "animales", "number"),
    numero("Peso objetivo (kg)", "peso_objetivo", { required: true }), numero("Ganancia esperada (kg/día)", "ganancia_esperada"),
    campo("Duración objetivo (días)", "duracion_objetivo", "number"), texto("Potreros asociados", "potreros"), observaciones(),
  ], ["assetName", "farmCode"]),
];

/** Formularios vinculados a cada proceso base (OR-06). */
export const formulariosPorProceso = plantillasBase.reduce((mapa, item) => {
  (mapa[item.processId] ||= []).push(item.id);
  return mapa;
}, {});
