/**
 * ---------------------------------------------------------
 * Servicio: precargaService
 *
 * Comportamiento uniforme de las claves de búsqueda entre
 * Formularios, Planificación y Operación móvil (FE-05, FE-06):
 * - Localiza activos por las claves definidas en la plantilla
 *   (RFID, ID GANUS, ID de animal, nombre de activo).
 * - Precarga en el formulario los atributos del activo
 *   identificado, por ejemplo ID animal → nombre del animal.
 * ---------------------------------------------------------
 */

import { obtenerActivos, identificadoresDe, calcularEdad } from "./activosService";

const normalizar = (valor) => String(valor ?? "").trim().toLowerCase();
/** Sin espacios ni guiones: "GT 00012" (dictado) coincide con "GT-00012". */
const compactar = (valor) => normalizar(valor).replace(/[\s-]+/g, "");

/**
 * Cómo resuelve cada clave de búsqueda los valores de un activo.
 * Las claves se definen en constants/fieldEngineConstants (SEARCH_KEYS).
 */
const VALORES_POR_CLAVE = {
  rfid: (activo) => identificadoresDe(activo).filter((item) => item.tipo === "RFID").map((item) => item.valor),
  ganusId: (activo) => [activo.codigo],
  animalId: (activo) => identificadoresDe(activo)
    .filter((item) => ["Chapeta", "Código operativo", "Identificación anterior"].includes(item.tipo))
    .map((item) => item.valor),
  chapeta: (activo) => identificadoresDe(activo).filter((item) => item.tipo === "Chapeta").map((item) => item.valor),
  lora: (activo) => identificadoresDe(activo).filter((item) => item.tipo === "LoRa").map((item) => item.valor),
  assetName: (activo) => [activo.nombre],
};

/** Atributos del activo que pueden precargarse en un campo. */
export const ATRIBUTOS_PRECARGA = [
  { id: "nombre", nombre: "Nombre del activo", valor: (a) => a.nombre },
  { id: "codigo", nombre: "ID GANUS", valor: (a) => a.codigo },
  { id: "rfid", nombre: "RFID", valor: (a) => identificadoresDe(a).find((item) => item.tipo === "RFID")?.valor },
  { id: "chapeta", nombre: "Chapeta", valor: (a) => identificadoresDe(a).find((item) => item.tipo === "Chapeta")?.valor },
  { id: "tipo", nombre: "Tipo / especie", valor: (a) => [a.tipo, a.subtipo].filter(Boolean).join(" · ") },
  { id: "sexo", nombre: "Sexo", valor: (a) => a.sexo },
  { id: "raza", nombre: "Raza", valor: (a) => a.raza },
  { id: "edad", nombre: "Edad", valor: (a) => calcularEdad(a.fechaNacimiento) },
  { id: "peso", nombre: "Último peso (kg)", valor: (a) => a.peso },
  { id: "estadoReproductivo", nombre: "Estado reproductivo", valor: (a) => a.estadoReproductivo },
  { id: "estadoSanitario", nombre: "Estado sanitario", valor: (a) => a.estadoSanitario },
  { id: "finca", nombre: "Finca", valor: (a) => a.finca },
  { id: "ubicacion", nombre: "Ubicación", valor: (a) => a.ubicacion },
];

/** Valores por los que un activo puede encontrarse con las claves dadas. */
export function valoresDeClave(activo, claves = Object.keys(VALORES_POR_CLAVE)) {
  return claves.flatMap((clave) => (VALORES_POR_CLAVE[clave]?.(activo) ?? []).filter(Boolean));
}

/**
 * Busca activos activos por las claves de la plantilla.
 * Devuelve primero las coincidencias exactas y luego las parciales.
 * `universo` permite limitar la búsqueda a la población de una tarea.
 */
export function buscarPorClaves(termino, claves, { universo, limite = 8 } = {}) {
  const valor = normalizar(termino);
  if (!valor) return [];
  const compacto = compactar(termino);
  const activos = (universo ?? obtenerActivos()).filter((activo) => activo.estado !== "Inactivo");
  const clavesUsadas = claves?.length ? claves : Object.keys(VALORES_POR_CLAVE);

  const exactos = [];
  const parciales = [];
  activos.forEach((activo) => {
    const valores = valoresDeClave(activo, clavesUsadas);
    if (valores.some((item) => normalizar(item) === valor || compactar(item) === compacto)) exactos.push(activo);
    else if (valores.some((item) => normalizar(item).includes(valor) || compactar(item).includes(compacto))) parciales.push(activo);
  });
  return [...exactos, ...parciales].slice(0, limite);
}

/** Valores a precargar en el formulario a partir del activo. */
export function precargarValores(template, activo) {
  if (!activo) return {};
  const atributos = Object.fromEntries(ATRIBUTOS_PRECARGA.map((item) => [item.id, item.valor]));
  const valores = {};
  (template?.sections ?? []).forEach((section) => {
    (section.fields ?? []).forEach((field) => {
      const obtener = atributos[field.prefillFrom];
      if (!obtener) return;
      const valor = obtener(activo);
      if (valor !== undefined && valor !== null && valor !== "") valores[field.key] = String(valor);
    });
  });
  return valores;
}

/** Atributos que identifican al activo: en campo no se reescriben. */
const ATRIBUTOS_IDENTIDAD = ["nombre", "codigo", "rfid", "chapeta", "tipo"];

/**
 * Campos del formulario que muestran la identidad del activo ya
 * precargada. Se bloquean en la captura para que el registro
 * siempre coincida con el animal identificado; los cambios de
 * nombre o identificadores se hacen en Inventario.
 */
export function camposDeIdentidad(template, valores = {}) {
  return (template?.sections ?? [])
    .flatMap((section) => section.fields ?? [])
    .filter((field) => ATRIBUTOS_IDENTIDAD.includes(field.prefillFrom) && valores[field.key])
    .map((field) => field.key);
}

/**
 * Fecha y hora del registro: en campo se completan con el momento
 * de la captura (el operador puede ajustarlas si registra tarde).
 */
export function valoresDelMomento(template, ahora = new Date()) {
  const dos = (n) => String(n).padStart(2, "0");
  const dia = `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
  const valores = {};
  (template?.sections ?? []).forEach((section) => {
    (section.fields ?? []).forEach((field) => {
      if (field.prefillFrom) return;
      if (field.type === "date") valores[field.key] = dia;
      if (field.type === "datetime") valores[field.key] = `${dia}T${dos(ahora.getHours())}:${dos(ahora.getMinutes())}`;
    });
  });
  return valores;
}
