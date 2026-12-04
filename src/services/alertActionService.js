import { crearTarea } from "./tareasService";
import { atenderAlerta, crearAlerta, guardarAlertas, obtenerAlertas } from "./alertasService";

export const crearTareaDesdeAlerta = (alerta, responsable = null) => {
  if (!alerta) throw new Error("La alerta seleccionada no existe.");
  const tarea = crearTarea({
    titulo: `Atender alerta: ${alerta.titulo}`,
    descripcion: alerta.descripcion || "Tarea generada desde una alerta de campo.",
    activoId: alerta.activoId || "",
    fechaProgramada: new Date().toISOString().slice(0, 10),
    fechaVencimiento: new Date().toISOString().slice(0, 10),
    prioridad: alerta.prioridad || "Alta",
    estado: "Pendiente",
    origenAlerta: alerta.id,
    responsableId: responsable?.id || alerta.responsableId || "",
    responsableNombre: responsable?.nombre || alerta.responsableNombre || "",
    responsableRol: responsable?.rol || alerta.responsableRol || "",
  });

  const raw = JSON.parse(localStorage.getItem("ganus_alertas") || "[]");
  const updated = raw.map((item) =>
    String(item.id) === String(alerta.id)
      ? {
          ...item,
          estado: "Gestionada",
          archivada: false,
          tareaGeneradaId: tarea.id,
          responsableId: tarea.responsableId,
          ultimaGestionAt: new Date().toISOString(),
          responsableNombre: tarea.responsableNombre,
          responsableRol: tarea.responsableRol,
        }
      : item
  );
  guardarAlertas(updated);
  return tarea;
};

export const generarAlertaDeCampo = (payload) =>
  crearAlerta({
    tipoAlerta: "Novedad de campo",
    ...payload,
  });

export const cerrarAlertaDespuesDeGestion = (alertaId) => atenderAlerta(alertaId);

export const registrarObservacionAlerta = (alerta, observacion) => {
  const raw = JSON.parse(localStorage.getItem("ganus_alertas") || "[]");
  const updated = raw.map((item) => String(item.id) === String(alerta.id) ? { ...item, observacionSupervisor: observacion, estado: "Gestionada", ultimaGestionAt: new Date().toISOString() } : item);
  guardarAlertas(updated);
  return updated.find((item) => String(item.id) === String(alerta.id));
};
