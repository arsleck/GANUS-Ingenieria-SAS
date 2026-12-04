const STORAGE_KEY = "ganus_knowledge_governance";

const initialState = {
  items: [],
  versions: [],
};

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || JSON.stringify(initialState));
  } catch {
    return { ...initialState };
  }
};

const write = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("knowledge-governance-updated"));
  return state;
};

export const obtenerGobiernoKnowledge = () => read();

export const registrarConocimientoInferido = (item) => {
  const state = read();
  const record = {
    id: crypto.randomUUID(),
    ...item,
    clasificacion: item.clasificacion || "Observación",
    estado: "Pendiente de revisión",
    createdAt: new Date().toISOString(),
  };
  state.items.unshift(record);
  write(state);
  return record;
};

export const revisarConocimiento = (id, decision, usuario = "Administrador") => {
  const state = read();
  const item = state.items.find((entry) => entry.id === id);
  if (!item) throw new Error("El elemento de conocimiento no existe.");

  item.estado = decision === "aprobar" ? "Aprobado" : "Rechazado";
  item.revisadoPor = usuario;
  item.revisadoAt = new Date().toISOString();

  if (decision === "aprobar") {
    const version = {
      id: crypto.randomUUID(),
      version: state.versions.length + 1,
      conocimientoId: item.id,
      tipo: item.clasificacion,
      titulo: item.titulo,
      contenido: item.contenido,
      publicadoAt: new Date().toISOString(),
      publicadoPor: usuario,
    };
    state.versions.unshift(version);
  }

  write(state);
  return item;
};

export const publicarSnapshotKnowledge = (titulo, usuario = "Administrador") => {
  const state = read();
  const version = {
    id: crypto.randomUUID(),
    version: state.versions.length + 1,
    conocimientoId: "SNAPSHOT",
    tipo: "Conocimiento Oficial",
    titulo,
    contenido: `Snapshot oficial publicado por ${usuario}.`,
    publicadoAt: new Date().toISOString(),
    publicadoPor: usuario,
  };
  state.versions.unshift(version);
  write(state);
  return version;
};
