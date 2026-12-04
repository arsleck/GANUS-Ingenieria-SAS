import alertasIniciales from "../data/alertas";
import { obtenerTareas } from "./tareasService";

const CLAVE_ALERTAS = "ganus_alertas";

export const EVENTO_ALERTAS_ACTUALIZADAS =
  "ganus-alertas-actualizadas";

const notificarActualizacionAlertas = () => {

  window.dispatchEvent(

    new Event(
      EVENTO_ALERTAS_ACTUALIZADAS
    )

  );

};


export const obtenerAlertas = () => {
  const stored = JSON.parse(localStorage.getItem(CLAVE_ALERTAS) || "[]");
  const alertasLocales = Array.isArray(stored) ? stored.filter((alerta) => !alerta.archivada) : [];
  const tareas = obtenerTareas();
  const existingTaskOrigins = new Set(alertasLocales.map((alerta) => String(alerta.origenTareaId || "")).filter(Boolean));
  const alertasTareas = tareas
    .filter((tarea) => ["Pendiente", "En progreso"].includes(tarea.estado))
    .filter((tarea) => !existingTaskOrigins.has(String(tarea.id)))
    .map((tarea) => ({
      id: `TASK-${tarea.id}`,
      origenTareaId: tarea.id,
      activoId: tarea.activoId,
      tipoAlerta: "Tarea Operativa",
      prioridad: tarea.prioridad,
      titulo: tarea.titulo,
      descripcion: tarea.descripcion,
      fechaGeneracion: tarea.fechaCreacion,
      estado: "Pendiente",
      archivada: false,
    }));
  if (!stored.length) {
    localStorage.setItem(CLAVE_ALERTAS, JSON.stringify(alertasIniciales));
  }
  return [...alertasLocales, ...alertasTareas];
};

export const obtenerHistorialAlertas = () => {

  const alertasGuardadas =
    localStorage.getItem(CLAVE_ALERTAS);

  if (!alertasGuardadas) {

    return [];

  }

  return JSON.parse(alertasGuardadas).filter(

    (alerta) => alerta.archivada

  );

};

export const guardarAlertas = (alertas) => {

  localStorage.setItem(
    CLAVE_ALERTAS,
    JSON.stringify(alertas)
  );

  notificarActualizacionAlertas();

};

export const crearAlerta = (nuevaAlerta) => {
  const stored = JSON.parse(localStorage.getItem(CLAVE_ALERTAS) || "[]");
  const alertasPersistidas = Array.isArray(stored) ? stored : [];
  const numericIds = alertasPersistidas.map((alerta) => Number(alerta.id)).filter(Number.isFinite);
  // Con varios dispositivos un consecutivo local se repetiría: la id
  // parte de la hora de creación y sigue siendo creciente.
  const nuevoId = Math.max(numericIds.length ? Math.max(...numericIds) + 1 : 1, Date.now());

  const alertaCreada = {
  ...nuevaAlerta,
  id: nuevoId,
  estado: "Pendiente",
  archivada: false,
  fechaResolucion: null,
  usuarioResolucion: null,
};

  const alertasActualizadas = [
    ...alertasPersistidas,
    alertaCreada,
  ];

  guardarAlertas(alertasActualizadas);

return alertaCreada;
};

export const obtenerAlertasPorActivo = (
  activoId
) => {
  return obtenerAlertas().filter(
    (alerta) =>
      alerta.activoId === activoId
  );
};

export const obtenerAlertasPendientes = () => {
  return obtenerAlertas().filter(
    (alerta) =>
      alerta.estado === "Pendiente"
  );
};

export const atenderAlerta = (alertaId) => {

  const todasLasAlertas = JSON.parse(

    localStorage.getItem(CLAVE_ALERTAS)

  ) || [];

  const alertasActualizadas =
    todasLasAlertas.map((alerta) =>

      String(alerta.id) === String(alertaId)

        ? {

            ...alerta,

            estado: "Atendida",

            archivada: true,

            fechaResolucion:
              new Date()
                .toISOString()
                .split("T")[0],

            usuarioResolucion:
              localStorage.getItem("usuario") ||
              "admin",

          }

        : alerta

    );

  guardarAlertas(alertasActualizadas);

  return alertasActualizadas;

};