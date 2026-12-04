/* ==========================================================
   GANUS CALENDARIO
   Capa de planificación transversal del MVP.

   El calendario no reemplaza los módulos de dominio.
   Centraliza su representación temporal para poder ubicar
   actividades, tareas, eventos, rutinas y órdenes.
========================================================== */

const STORAGE_KEY = "ganus_calendar_events";

const read = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Calendario GANUS no pudo leer sus eventos.", error);
    return [];
  }
};

const write = (events) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  window.dispatchEvent(new Event("calendar-updated"));
  return events;
};

export const obtenerEventosCalendario = () => read();

export const crearEventoCalendario = (evento) => {
  if (!evento?.titulo?.trim()) {
    throw new Error("El título del evento es obligatorio.");
  }

  if (!evento?.fecha) {
    throw new Error("La fecha de programación es obligatoria.");
  }

  const nuevo = {
    id: crypto.randomUUID(),
    tipo: evento.tipo || "evento",
    titulo: evento.titulo.trim(),
    descripcion: evento.descripcion?.trim() || "",
    fecha: evento.fecha,
    horaInicio: evento.horaInicio || "",
    horaFin: evento.horaFin || "",
    prioridad: evento.prioridad || "Media",
    estado: evento.estado || "Programado",
    activoId: evento.activoId || null,
    origen: evento.origen || "calendario",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  write([nuevo, ...read()]);
  return nuevo;
};

export const actualizarEventoCalendario = (id, cambios) => {
  const events = read();
  const actual = events.find((event) => event.id === id);

  if (!actual) {
    throw new Error("El evento de calendario no existe.");
  }

  const actualizado = {
    ...actual,
    ...cambios,
    updatedAt: new Date().toISOString(),
  };

  write(events.map((event) => (event.id === id ? actualizado : event)));
  return actualizado;
};

export const eliminarEventoCalendario = (id) => {
  write(read().filter((event) => event.id !== id));
};
