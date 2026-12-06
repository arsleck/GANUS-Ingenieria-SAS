/**
 * ---------------------------------------------------------
 * Servicio: importacionActivosService
 * Módulo: GANUS Inventario
 *
 * Carga masiva de activos desde Excel o CSV (IN-06).
 * Flujo: leer archivo → estandarizar/mapear columnas a los
 * campos GANUS → validar cada fila → importar las válidas.
 * El código GANUS se asigna automáticamente y la finca se
 * toma del contexto del usuario.
 * ---------------------------------------------------------
 */

import { readSheet } from "read-excel-file/browser";

import { crearActivo, obtenerActivos, identificadoresDe } from "./activosService";
import { esClasificacionValida, obtenerTaxonomia } from "./taxonomiaService";
import { obtenerLotesPorFinca, rutaSegmento } from "./loteService";

/** Campos GANUS que admite la plantilla y sus sinónimos de columna. */
export const CAMPOS_IMPORTACION = [
  { campo: "nombre", etiqueta: "Nombre", requerido: true, sinonimos: ["nombre", "nombre activo", "animal", "descripcion"] },
  { campo: "dominio", etiqueta: "Dominio", requerido: true, sinonimos: ["dominio"] },
  { campo: "categoria", etiqueta: "Categoría", requerido: true, sinonimos: ["categoria"] },
  { campo: "tipo", etiqueta: "Tipo", requerido: true, sinonimos: ["tipo", "especie"] },
  { campo: "subtipo", etiqueta: "Subtipo", sinonimos: ["subtipo", "clase"] },
  { campo: "rfid", etiqueta: "RFID", sinonimos: ["rfid", "tag", "chip"] },
  { campo: "chapeta", etiqueta: "Chapeta", sinonimos: ["chapeta", "track", "arete", "numero chapeta"] },
  { campo: "codigoOperativo", etiqueta: "Código operativo", sinonimos: ["codigo", "codigo operativo", "operativo", "id animal", "id"] },
  { campo: "sexo", etiqueta: "Sexo", sinonimos: ["sexo", "genero"] },
  { campo: "raza", etiqueta: "Raza", sinonimos: ["raza"] },
  { campo: "fechaNacimiento", etiqueta: "Fecha de nacimiento", sinonimos: ["fecha nacimiento", "nacimiento", "fecha de nacimiento"] },
  { campo: "peso", etiqueta: "Peso (kg)", sinonimos: ["peso", "peso kg"] },
  { campo: "estadoReproductivo", etiqueta: "Estado reproductivo", sinonimos: ["estado reproductivo", "reproductivo"] },
  { campo: "ubicacion", etiqueta: "Ubicación (segmento)", sinonimos: ["ubicacion", "potrero", "lote", "corral"] },
];

const normalizar = (valor) =>
  String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[_\-.]+/g, " ")
    .trim()
    .toLowerCase();

const capitalizar = (valor) => {
  const texto = String(valor ?? "").trim().toLowerCase();
  return texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : "";
};

/** Lee CSV separado por coma o punto y coma, respetando comillas. */
function leerCsv(texto) {
  const separador = (texto.split("\n")[0].match(/;/g) || []).length > (texto.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  const filas = [];
  let fila = [];
  let celda = "";
  let comillas = false;
  for (let i = 0; i < texto.length; i += 1) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { celda += '"'; i += 1; }
      else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === separador) { fila.push(celda); celda = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i += 1;
      fila.push(celda); filas.push(fila); fila = []; celda = "";
    } else celda += c;
  }
  if (celda || fila.length) { fila.push(celda); filas.push(fila); }
  return filas.filter((item) => item.some((valor) => String(valor).trim()));
}

/** Devuelve { columnas, filas } con la primera fila como encabezado. */
export async function leerArchivoActivos(archivo) {
  const esCsv = /\.csv$/i.test(archivo.name);
  const datos = esCsv ? leerCsv(await archivo.text()) : await readSheet(archivo);
  if (!datos.length) throw new Error("El archivo no contiene datos.");
  const [encabezado, ...filas] = datos;
  const columnas = encabezado.map((valor, indice) => String(valor ?? "").trim() || `Columna ${indice + 1}`);
  return { columnas, filas: filas.filter((fila) => fila.some((valor) => valor !== null && String(valor).trim())) };
}

/** Propone el mapeo columna → campo GANUS comparando nombres y sinónimos. */
export function sugerirMapeo(columnas) {
  const usadas = new Set();
  return Object.fromEntries(CAMPOS_IMPORTACION.map(({ campo, sinonimos }) => {
    const indice = columnas.findIndex((columna, i) => !usadas.has(i) && sinonimos.includes(normalizar(columna)));
    if (indice >= 0) usadas.add(indice);
    return [campo, indice >= 0 ? String(indice) : ""];
  }));
}

const fechaIso = (valor) => {
  if (!valor) return "";
  if (valor instanceof Date) return valor.toISOString().slice(0, 10);
  const texto = String(valor).trim();
  const dmy = texto.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`;
  return /^\d{4}-\d{2}-\d{2}/.test(texto) ? texto.slice(0, 10) : "";
};

/**
 * Ajusta la clasificación del archivo a los nombres exactos de la
 * taxonomía sin importar mayúsculas ni tildes ("BOVINO" → "Bovino").
 */
function resolverClasificacion(valores) {
  const taxonomia = obtenerTaxonomia();
  const elegir = (opciones, valor) => opciones.find((item) => normalizar(item) === normalizar(valor)) ?? valor;
  const dominio = elegir(Object.keys(taxonomia), valores.dominio);
  const categoria = elegir(Object.keys(taxonomia[dominio] ?? {}), valores.categoria);
  const tipo = elegir(Object.keys(taxonomia[dominio]?.[categoria] ?? {}), valores.tipo);
  const subtipo = elegir(taxonomia[dominio]?.[categoria]?.[tipo] ?? [], valores.subtipo);
  return { dominio, categoria, tipo, subtipo };
}

/**
 * Convierte las filas en activos según el mapeo y los valores por
 * defecto, y valida cada una sin guardar nada.
 */
export function prepararImportacion({ filas, mapeo, valoresPorDefecto = {}, finca }) {
  const existentes = obtenerActivos();
  const enUso = new Set(existentes.filter((item) => item.estado !== "Inactivo").flatMap((item) => identificadoresDe(item).map((id) => normalizar(id.valor))));
  const segmentos = obtenerLotesPorFinca(finca).filter((lote) => lote.estado === "Activo");
  const enArchivo = new Set();

  return filas.map((fila, indice) => {
    const valor = (campo) => {
      const columna = mapeo[campo];
      const dato = columna !== "" && columna !== undefined ? fila[Number(columna)] : "";
      return String(dato ?? "").trim() || valoresPorDefecto[campo] || "";
    };

    const errores = [];
    const identificadores = [
      { tipo: "RFID", valor: valor("rfid") },
      { tipo: "Chapeta", valor: valor("chapeta") },
      { tipo: "Código operativo", valor: valor("codigoOperativo") },
    ].filter((item) => item.valor);

    if (!valor("nombre")) errores.push("Falta el nombre");
    if (!identificadores.length) errores.push("Falta un identificador (RFID, chapeta o código)");

    const clasificacion = resolverClasificacion({ dominio: valor("dominio"), categoria: valor("categoria"), tipo: valor("tipo"), subtipo: valor("subtipo") });
    if (!clasificacion.dominio || !clasificacion.categoria || !clasificacion.tipo) errores.push("Clasificación incompleta");
    else if (!esClasificacionValida(clasificacion)) errores.push("Clasificación fuera de la taxonomía");

    identificadores.forEach((item) => {
      const clave = normalizar(item.valor);
      if (enUso.has(clave)) errores.push(`${item.tipo} ${item.valor} ya existe en el inventario`);
      else if (enArchivo.has(clave)) errores.push(`${item.tipo} ${item.valor} está repetido en el archivo`);
      enArchivo.add(clave);
    });

    const nombreSegmento = normalizar(valor("ubicacion"));
    const segmento = nombreSegmento ? segmentos.find((lote) => normalizar(lote.nombre) === nombreSegmento) : null;
    if (nombreSegmento && !segmento) errores.push(`Ubicación "${valor("ubicacion")}" no existe en la finca`);

    const sexo = capitalizar(valor("sexo"));
    if (sexo && !["Macho", "Hembra"].includes(sexo)) errores.push("Sexo debe ser Macho o Hembra");

    const [principal, ...extra] = identificadores;
    const activo = {
      nombre: valor("nombre"),
      ...clasificacion,
      tipoIdentificador: principal?.tipo ?? "",
      identificador: principal?.valor ?? "",
      identificadores: extra.map((item) => ({ id: crypto.randomUUID(), ...item })),
      finca,
      ubicacionId: segmento?.id ?? "",
      ubicacion: segmento ? rutaSegmento(segmento) : finca,
      estado: "Activo",
      ...(clasificacion.dominio === "Biológico" ? {
        sexo,
        raza: capitalizar(valor("raza")),
        fechaNacimiento: fechaIso(mapeo.fechaNacimiento ? fila[Number(mapeo.fechaNacimiento)] : valor("fechaNacimiento")),
        peso: valor("peso") ? Number(String(valor("peso")).replace(",", ".")) || "" : "",
        estadoReproductivo: capitalizar(valor("estadoReproductivo")),
        estadoSanitario: "Sano",
      } : {}),
    };

    return { fila: indice + 2, activo, errores };
  });
}

/** Importa las filas válidas y devuelve el resumen. */
export function importarActivos(preparadas) {
  const resultado = { importados: [], omitidos: [] };
  preparadas.forEach((item) => {
    if (item.errores.length) {
      resultado.omitidos.push(item);
      return;
    }
    try {
      resultado.importados.push(crearActivo(item.activo));
    } catch (error) {
      resultado.omitidos.push({ ...item, errores: [error.message] });
    }
  });
  return resultado;
}

/** Plantilla CSV con los encabezados reconocidos automáticamente. */
export function plantillaCsv() {
  const encabezado = ["Nombre", "Dominio", "Categoria", "Tipo", "Subtipo", "RFID", "Chapeta", "Codigo operativo", "Sexo", "Raza", "Fecha nacimiento", "Peso", "Estado reproductivo", "Ubicacion"];
  const ejemplo = ["Vaca 101", "Biológico", "Animal", "Bovino", "Vaca", "985000000101", "GT-00101", "BOV-101", "Hembra", "Brahman", "2023-05-14", "420", "Abierta", "Potrero Norte"];
  return `${encabezado.join(";")}\n${ejemplo.join(";")}\n`;
}
