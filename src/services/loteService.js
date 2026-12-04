import { obtenerFincas } from "./organizationService";

/**
 * Segmentación física de la finca (OR-03).
 *
 * Cada segmento pertenece a una finca, tiene un tipo tomado de un
 * catálogo parametrizable (Lote, Parcela, Potrero, Corral u otros) y
 * puede depender de otro segmento de la misma finca, por ejemplo un
 * Corral dentro de un Lote. Estos segmentos son las ubicaciones que
 * se asignan a los activos en Inventario.
 */
const STORAGE_KEY = "ganus_lotes";
const TYPES_KEY = "ganus_tipos_segmento";
const DEFAULT_TYPES = ["Lote", "Parcela", "Potrero", "Corral"];

export const obtenerTiposSegmento = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(TYPES_KEY) || "null");
    return Array.isArray(stored) && stored.length ? stored : [...DEFAULT_TYPES];
  } catch {
    return [...DEFAULT_TYPES];
  }
};

export const agregarTipoSegmento = (nombre) => {
  const tipo = String(nombre || "").trim();
  if (!tipo) throw new Error("Ingrese el nombre del tipo de segmento.");
  const tipos = obtenerTiposSegmento();
  if (tipos.some((item) => item.toLowerCase() === tipo.toLowerCase())) throw new Error("Ese tipo de segmento ya existe.");
  const next = [...tipos, tipo];
  localStorage.setItem(TYPES_KEY, JSON.stringify(next));
  return next;
};

const nextCode = (lots) => {
  const numbers = lots.map((lot) => Number(String(lot.id).match(/(\d+)$/)?.[1])).filter(Number.isFinite);
  return `SEG-${String((numbers.length ? Math.max(...numbers) : 0) + 1).padStart(4, "0")}`;
};

// Potreros y corral de Finca El Paraíso tomados del dataset de pruebas.
const initialLots = [
  { id: "SEG-0001", finca: "Finca El Paraíso", nombre: "Potrero Norte", tipo: "Potrero", estado: "Activo", capacidad: 20, notas: "Hato bovino." },
  { id: "SEG-0002", finca: "Finca El Paraíso", nombre: "Potrero Sur", tipo: "Potrero", estado: "Activo", capacidad: 20, notas: "Hato bufalino." },
  { id: "SEG-0003", finca: "Finca El Paraíso", nombre: "Potrero Maternidad", tipo: "Potrero", estado: "Activo", capacidad: 10, notas: "Hembras próximas a parto." },
  { id: "SEG-0004", finca: "Finca El Paraíso", nombre: "Corral Principal", tipo: "Corral", estado: "Activo", capacidad: 30, notas: "Con acceso a zona de pesaje." },
  { id: "SEG-0005", finca: "Finca Santa María", nombre: "Lote Norte", tipo: "Lote", estado: "Activo", capacidad: 40, notas: "" },
  { id: "SEG-0006", finca: "Finca Santa María", nombre: "Potrero 1", tipo: "Potrero", padreId: "SEG-0005", estado: "Activo", capacidad: 20, notas: "" },
  { id: "SEG-0007", finca: "Finca La Esperanza", nombre: "Lote Ceba", tipo: "Lote", estado: "Activo", capacidad: 60, notas: "" },
];

const findFarm = (farmName) =>
  obtenerFincas().find((item) => item.nombre === farmName) || null;

const normalize = (lot) => {
  const farm = findFarm(lot.finca);
  return {
    ...lot,
    finca: lot.finca || "",
    nombre: lot.nombre || "",
    tipo: lot.tipo === "Pastoreo" ? "Potrero" : (lot.tipo || "Lote"),
    estado: lot.estado || "Activo",
    capacidad: Math.max(0, Number(lot.capacidad) || 0),
    farmId: lot.farmId || farm?.id || "",
    padreId: lot.padreId || "",
  };
};

const read = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const normalized = initialLots.map(normalize);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      return normalized;
    }
    const parsed = JSON.parse(stored);
    const normalized = Array.isArray(parsed) ? parsed.map(normalize) : initialLots.map(normalize);
    return normalized;
  } catch {
    return initialLots.map(normalize);
  }
};

const write = (data) => {
  const normalized = data.map(normalize);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new Event("lotes-updated"));
  return normalized;
};

export const obtenerLotes = () => read();

function validarPadre(lots, padreId, finca, id = null) {
  if (!padreId) return;
  if (padreId === id) throw new Error("Un segmento no puede depender de sí mismo.");
  const padre = lots.find((lot) => lot.id === padreId);
  if (!padre) throw new Error("El segmento padre no existe.");
  if (padre.finca !== finca) throw new Error("El segmento padre debe pertenecer a la misma finca.");
  let actual = padre;
  while (actual?.padreId) {
    if (actual.padreId === id) throw new Error("La jerarquía de segmentos no puede ser circular.");
    actual = lots.find((lot) => lot.id === actual.padreId);
  }
}

/** Ruta legible del segmento, por ejemplo "Lote Norte / Potrero 1". */
export const rutaSegmento = (lote, lots = read()) => {
  const partes = [];
  let actual = lote;
  while (actual) {
    partes.unshift(actual.nombre);
    actual = actual.padreId ? lots.find((lot) => lot.id === actual.padreId) : null;
  }
  return partes.join(" / ");
};

export const crearLote = (payload) => {
  const lots = read();
  const finca = String(payload?.finca || "").trim();
  const nombre = String(payload?.nombre || "").trim();
  const capacidad = Number(payload?.capacidad || 0);

  if (!finca || !nombre) throw new Error("La finca y el nombre del segmento son obligatorios.");
  if (!Number.isFinite(capacidad) || capacidad < 0) throw new Error("La capacidad del segmento no es válida.");

  const duplicated = lots.some(
    (lot) => lot.estado === "Activo"
      && lot.finca === finca
      && lot.nombre.trim().toLowerCase() === nombre.toLowerCase()
  );

  if (duplicated) throw new Error("Ya existe un segmento activo con ese nombre en la finca seleccionada.");

  validarPadre(lots, payload?.padreId, finca);

  const lote = normalize({
    id: nextCode(lots),
    estado: "Activo",
    ...payload,
    finca,
    nombre,
    capacidad,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  write([lote, ...lots]);
  return lote;
};

export const actualizarLote = (id, payload) => {
  const lots = read();
  const current = lots.find((lot) => lot.id === id);
  if (!current) throw new Error("El segmento seleccionado no existe.");

  const next = normalize({
    ...current,
    ...payload,
    id,
    updatedAt: new Date().toISOString(),
  });

  const duplicated = lots.some(
    (lot) => lot.id !== id
      && lot.estado === "Activo"
      && lot.finca === next.finca
      && lot.nombre.trim().toLowerCase() === next.nombre.trim().toLowerCase()
  );

  if (duplicated) throw new Error("Ya existe otro segmento activo con ese nombre en la finca seleccionada.");

  validarPadre(lots, next.padreId, next.finca, id);

  const updated = lots.map((lot) => (lot.id === id ? next : lot));
  write(updated);
  return next;
};

export const desactivarLote = (id) => actualizarLote(id, {
  estado: "Inactivo",
  updatedAt: new Date().toISOString(),
});

export const obtenerLotesPorFinca = (finca) =>
  read().filter((lot) => !finca || lot.finca === finca);
