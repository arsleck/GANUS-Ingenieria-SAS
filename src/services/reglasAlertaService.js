/**
 * ---------------------------------------------------------
 * Servicio: reglasAlertaService
 * Módulo: GANUS Planificación
 *
 * Reglas para que una alerta de campo se convierta en tarea
 * inmediata según criterios (tipo y prioridad), sin esperar a
 * que el planificador la gestione a mano.
 *
 * Cuando llega una alerta que cumple una regla activa, se crea
 * una tarea unitaria sobre el activo de la alerta, con el
 * formulario y el recurso de la regla, y se publica para campo.
 * La alerta queda "Gestionada" y enlazada a la tarea.
 * ---------------------------------------------------------
 */

import { guardarAlertas } from "./alertasService";
import {
  fechaLocal,
  guardarTareaPlanificada,
  publicarParaCampo,
  tareaNueva,
  validarTarea,
  validarYMarcar,
} from "./planificacionService";
import { obtenerActivos } from "./activosService";

const CLAVE = "ganus_reglas_alerta";
export const EVENTO_REGLAS = "ganus-reglas-alerta-updated";

export const TIPOS_ALERTA = [
  { id: "SANIDAD", nombre: "Sanidad" },
  { id: "SEGURIDAD", nombre: "Seguridad" },
  { id: "INFRAESTRUCTURA", nombre: "Infraestructura" },
  { id: "ALIMENTACION", nombre: "Alimentación" },
  { id: "BIENESTAR", nombre: "Bienestar" },
  { id: "EMERGENCIA", nombre: "Emergencia" },
  { id: "OTRO", nombre: "Otro" },
];

export const nombreTipoAlerta = (id) => TIPOS_ALERTA.find((tipo) => tipo.id === id)?.nombre ?? id;

export const reglaNueva = () => ({
  nombre: "",
  activa: true,
  tiposAlerta: [],
  prioridades: ["Crítica"],
  formularioId: "",
  recursoId: "",
  plazoHoras: 24,
});

export function obtenerReglas() {
  try {
    const reglas = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(reglas) ? reglas : [];
  } catch {
    return [];
  }
}

const escribir = (reglas) => {
  localStorage.setItem(CLAVE, JSON.stringify(reglas));
  window.dispatchEvent(new Event(EVENTO_REGLAS));
};

export function guardarRegla(datos, id = null) {
  if (!String(datos.nombre ?? "").trim()) throw new Error("Dé un nombre a la regla.");
  if (!datos.prioridades?.length) throw new Error("Elija al menos una prioridad.");
  if (!datos.formularioId) throw new Error("Elija el formulario que se ejecutará.");
  if (!datos.recursoId) throw new Error("Elija el recurso responsable.");
  if (!(Number(datos.plazoHoras) > 0)) throw new Error("El plazo debe ser mayor a cero horas.");

  const regla = {
    nombre: String(datos.nombre).trim(),
    activa: datos.activa !== false,
    tiposAlerta: [...(datos.tiposAlerta ?? [])],
    prioridades: [...datos.prioridades],
    formularioId: datos.formularioId,
    recursoId: datos.recursoId,
    plazoHoras: Number(datos.plazoHoras),
  };
  const reglas = obtenerReglas();
  if (id) {
    escribir(reglas.map((item) => (item.id === id ? { ...item, ...regla } : item)));
    return { id, ...regla };
  }
  const nueva = { id: crypto.randomUUID(), aplicaciones: 0, creada: new Date().toISOString(), ...regla };
  escribir([...reglas, nueva]);
  return nueva;
}

export function alternarRegla(id) {
  escribir(obtenerReglas().map((regla) => (regla.id === id ? { ...regla, activa: !regla.activa } : regla)));
}

export function eliminarRegla(id) {
  escribir(obtenerReglas().filter((regla) => regla.id !== id));
}

/** Primera regla activa que cumple la alerta, o null. */
export function reglaParaAlerta(alerta, reglas = obtenerReglas()) {
  return reglas.find((regla) =>
    regla.activa
    && regla.prioridades.includes(alerta.prioridad)
    && (!regla.tiposAlerta.length || regla.tiposAlerta.includes(alerta.tipoAlerta))) ?? null;
}

/**
 * Aplica las reglas a una alerta recién creada. Devuelve
 * { tarea, regla } si se generó la tarea, { motivo } si una regla
 * aplicaba pero no se pudo crear, o null si ninguna aplica.
 */
export function procesarAlertaNueva(alerta) {
  const regla = reglaParaAlerta(alerta);
  if (!regla) return null;
  if (!alerta.activoId) return { regla, motivo: "La alerta no identifica un activo; queda pendiente en Planificación." };

  const activo = obtenerActivos().find((item) => item.id === alerta.activoId);
  const inicio = new Date();
  const fin = new Date(inicio.getTime() + regla.plazoHoras * 60 * 60 * 1000);
  const datos = tareaNueva(alerta.finca || activo?.finca || "", {
    tipo: "Unitaria",
    nombre: `${regla.nombre}: ${activo?.nombre ?? alerta.titulo}`,
    descripcion: `Tarea generada automáticamente por la regla "${regla.nombre}". Alerta reportada: ${alerta.descripcion ?? alerta.titulo}`,
    formularioId: regla.formularioId,
    recursoId: regla.recursoId,
    prioridad: alerta.prioridad,
    activoId: alerta.activoId,
    fechaInicio: fechaLocal(inicio),
    fechaFin: fechaLocal(fin),
    origenAlertaId: alerta.id,
  });

  const errores = validarTarea(datos);
  if (errores.length) return { regla, motivo: `No se pudo crear la tarea automática: ${errores[0]}` };

  const borrador = guardarTareaPlanificada(datos);
  validarYMarcar(borrador.id);
  const tarea = publicarParaCampo(borrador.id);

  // Se lee el almacenamiento completo para no perder alertas archivadas.
  const almacenadas = JSON.parse(localStorage.getItem("ganus_alertas") || "[]");
  guardarAlertas(almacenadas.map((item) => (String(item.id) === String(alerta.id)
    ? { ...item, estado: "Gestionada", tareaGeneradaId: tarea.id, reglaId: regla.id, ultimaGestionAt: new Date().toISOString() }
    : item)));
  escribir(obtenerReglas().map((item) => (item.id === regla.id ? { ...item, aplicaciones: (item.aplicaciones ?? 0) + 1 } : item)));

  return { regla, tarea };
}
