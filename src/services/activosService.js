/**
 * ---------------------------------------------------------
 * Servicio: activosService
 * Módulo: GANUS Inventario
 *
 * Responsabilidad:
 * Gestionar la persistencia local de activos.
 *
 * Reglas:
 * - IN-01: el código GAN-0000 es interno y secuencial; nunca
 *   se toma del formulario ni se modifica al editar.
 * - IN-04: un activo puede tener varios identificadores
 *   (RFID, chapeta, código operativo, etc.). Ningún valor de
 *   identificador puede repetirse entre activos activos y
 *   cualquiera de ellos sirve para localizar el activo.
 * ---------------------------------------------------------
 */

import { activosIniciales } from "../data/activos";

const STORAGE_KEY = "ganus_activos";
const VERSION_KEY = "ganus_activos_version";
const DATA_VERSION = "3";

// Identificadores de los activos de demostración de versiones anteriores.
const SEMILLA_ANTERIOR = new Set(["ACT-001", "ACT-002", "ACT-003", "ACT-004"]);

export const TIPOS_IDENTIFICADOR = [
  "RFID",
  "Chapeta",
  "Código operativo",
  "Identificación anterior",
  "LoRa",
  "Serial",
  "Documento",
];

const notificar = () => window.dispatchEvent(new Event("activos-updated"));

const semillaPorId = new Map(activosIniciales.map((item) => [item.id, item]));

/**
 * Completa en los animales del dataset la fecha de nacimiento que la
 * semilla anterior no traía, sin tocar las fechas ya registradas.
 * Se aplica también a lo que llega del servidor: un dispositivo nuevo
 * que adopta una copia antigua la completa y la reenvía corregida.
 */
function completarDesdeSemilla(activo) {
  const semilla = semillaPorId.get(activo.id);
  if (!semilla?.fechaNacimiento || activo.fechaNacimiento) return activo;
  return { ...activo, fechaNacimiento: semilla.fechaNacimiento };
}

export function obtenerActivos() {
  const datos = localStorage.getItem(STORAGE_KEY);

  if (!datos || localStorage.getItem(VERSION_KEY) !== DATA_VERSION) {
    // Conserva los activos creados por el usuario y reemplaza la
    // semilla anterior por el dataset de pruebas vigente.
    const previos = datos ? JSON.parse(datos).filter((item) => !SEMILLA_ANTERIOR.has(item.id)).map(completarDesdeSemilla) : [];
    const iniciales = activosIniciales.filter((item) => !previos.some((prev) => prev.id === item.id));
    const combinados = [...iniciales, ...previos];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(combinados));
    localStorage.setItem(VERSION_KEY, DATA_VERSION);
    return combinados;
  }

  const activos = JSON.parse(datos);
  const completos = activos.map(completarDesdeSemilla);
  if (completos.some((activo, indice) => activo !== activos[indice])) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completos));
  }
  return completos;
}

export function guardarActivos(activos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(activos));
  notificar();
}

/** Todos los identificadores del activo, empezando por el principal. */
export function identificadoresDe(activo) {
  const principal = activo?.identificador
    ? [{ tipo: activo.tipoIdentificador || "Identificador", valor: String(activo.identificador), principal: true }]
    : [];
  const extra = (activo?.identificadores ?? [])
    .filter((item) => String(item.valor ?? "").trim())
    .map((item) => ({ tipo: item.tipo, valor: String(item.valor).trim(), principal: false }));
  return [...principal, ...extra];
}

const normalizar = (valor) => String(valor ?? "").trim().toLowerCase();

function validarIdentificadores(activo, activos, idActual = null) {
  const valores = identificadoresDe(activo).map((item) => normalizar(item.valor));
  if (!valores.length) throw new Error("El activo debe tener al menos un identificador.");
  if (new Set(valores).size !== valores.length) throw new Error("El activo tiene identificadores repetidos.");

  const enUso = activos.find((otro) =>
    otro.id !== idActual
    && otro.estado !== "Inactivo"
    && identificadoresDe(otro).some((item) => valores.includes(normalizar(item.valor)))
  );
  if (enUso) throw new Error(`Uno de los identificadores ya está asignado a ${enUso.nombre} (${enUso.codigo}).`);
}

function siguienteCodigo(activos) {
  const numeros = activos
    .map((item) => Number(String(item.codigo || "").match(/^GAN-(\d+)$/)?.[1]))
    .filter(Number.isFinite);
  const consecutivo = (numeros.length ? Math.max(...numeros) : 0) + 1;
  return `GAN-${String(consecutivo).padStart(4, "0")}`;
}

export function crearActivo(activo) {
  const activos = obtenerActivos();
  validarIdentificadores(activo, activos);
  validarGenealogia(activo, activos);

  // eslint-disable-next-line no-unused-vars
  const { codigo, id, ...datos } = activo;
  const nuevoActivo = {
    ...datos,
    id: `ACT-${crypto.randomUUID()}`,
    codigo: siguienteCodigo(activos),
    fechaCreacion: new Date().toISOString(),
  };

  guardarActivos([...activos, nuevoActivo]);
  return nuevoActivo;
}

export function actualizarActivo(id, datosActualizados) {
  const activos = obtenerActivos();
  const actual = activos.find((activo) => activo.id === id);
  if (!actual) throw new Error("Activo no encontrado.");

  // El código y la fecha de creación son estructurales.
  // eslint-disable-next-line no-unused-vars
  const { codigo, fechaCreacion, ...cambios } = datosActualizados;
  const siguiente = { ...actual, ...cambios, id, fechaActualizacion: new Date().toISOString() };
  validarIdentificadores(siguiente, activos, id);
  validarGenealogia(siguiente, activos);

  const nuevosActivos = activos.map((activo) => (activo.id === id ? siguiente : activo));
  guardarActivos(nuevosActivos);
  return nuevosActivos;
}

export function desactivarActivo(id) {
  const activos = obtenerActivos();
  const nuevosActivos = activos.map((activo) =>
    activo.id === id
      ? { ...activo, estado: "Inactivo", fechaActualizacion: new Date().toISOString() }
      : activo
  );
  guardarActivos(nuevosActivos);
  return nuevosActivos;
}

/**
 * Localiza un activo por cualquiera de sus claves: código GANUS,
 * RFID, chapeta, código operativo, otros identificadores o nombre.
 * Primero busca coincidencia exacta y luego parcial.
 */
export function buscarActivoPorClave(clave, activos = obtenerActivos()) {
  const valor = normalizar(clave);
  if (!valor) return null;
  const claves = (activo) => [activo.codigo, activo.nombre, ...identificadoresDe(activo).map((item) => item.valor)].map(normalizar);
  return activos.find((activo) => claves(activo).includes(valor))
    ?? activos.find((activo) => claves(activo).some((item) => item.includes(valor)))
    ?? null;
}

export function buscarActivos(termino) {
  const activos = obtenerActivos();
  const busqueda = normalizar(termino);
  if (!busqueda) return activos;

  return activos.filter((activo) =>
    [activo.nombre, activo.codigo, activo.categoria, activo.tipo, activo.subtipo, ...identificadoresDe(activo).map((item) => item.valor)]
      .some((item) => normalizar(item).includes(busqueda))
  );
}

/**
 * Edad legible a partir de la fecha de nacimiento (IN-03),
 * por ejemplo "2 años 3 meses" o "45 días".
 */
export function calcularEdad(fechaNacimiento, referencia = new Date()) {
  if (!fechaNacimiento) return "";
  const nacimiento = new Date(`${fechaNacimiento}T00:00:00`);
  if (Number.isNaN(nacimiento.getTime()) || nacimiento > referencia) return "";
  let meses = (referencia.getFullYear() - nacimiento.getFullYear()) * 12 + (referencia.getMonth() - nacimiento.getMonth());
  if (referencia.getDate() < nacimiento.getDate()) meses -= 1;
  if (meses < 1) {
    const dias = Math.floor((referencia - nacimiento) / 86400000);
    return `${dias} ${dias === 1 ? "día" : "días"}`;
  }
  const anios = Math.floor(meses / 12);
  const resto = meses % 12;
  const partes = [];
  if (anios) partes.push(`${anios} ${anios === 1 ? "año" : "años"}`);
  if (resto) partes.push(`${resto} ${resto === 1 ? "mes" : "meses"}`);
  return partes.join(" ");
}

/** Crías registradas de un activo biológico (relación Padre/Hijo). */
export function obtenerCrias(id, activos = obtenerActivos()) {
  return activos.filter((activo) => activo.padreId === id || activo.madreId === id);
}

/** Valida la genealogía de un activo biológico. */
export function validarGenealogia(activo, activos = obtenerActivos()) {
  const buscar = (id) => activos.find((item) => item.id === id);
  if (activo.padreId) {
    if (activo.padreId === activo.id) throw new Error("Un animal no puede ser su propio padre.");
    if (buscar(activo.padreId)?.sexo !== "Macho") throw new Error("El padre seleccionado debe ser macho.");
  }
  if (activo.madreId) {
    if (activo.madreId === activo.id) throw new Error("Un animal no puede ser su propia madre.");
    if (buscar(activo.madreId)?.sexo !== "Hembra") throw new Error("La madre seleccionada debe ser hembra.");
  }
  if (activo.fechaNacimiento && new Date(`${activo.fechaNacimiento}T00:00:00`) > new Date()) {
    throw new Error("La fecha de nacimiento no puede ser futura.");
  }
}
