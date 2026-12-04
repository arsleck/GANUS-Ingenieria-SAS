import { obtenerFincas } from "./organizationService";

const STORAGE_KEY = "ganus_lotes";

const initialLots = [
  { id: "LOT-001", finca: "Finca El Paraíso", nombre: "Lote Norte", tipo: "Pastoreo", estado: "Activo", capacidad: 40, notas: "Área principal de pastoreo." },
  { id: "LOT-002", finca: "Finca El Paraíso", nombre: "Lote Central", tipo: "Pastoreo", estado: "Activo", capacidad: 30, notas: "Con acceso a zona de pesaje." },
  { id: "LOT-003", finca: "Finca Santa María", nombre: "Potrero A", tipo: "Pastoreo", estado: "Activo", capacidad: 25, notas: "Segmentación operativa." },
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

  const lote = normalize({
    id: `LOT-${String(Date.now()).slice(-6)}`,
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
