/**
 * ---------------------------------------------------------
 * Servicio: seguimientoService
 * Módulo: GANUS Seguimiento Operativo
 *
 * Consulta del avance y estado de las tareas publicadas para
 * campo (SO-01..SO-03). No modifica tareas: solo las mide.
 * ---------------------------------------------------------
 */

import { ESTADOS, PRIORIDADES, fechaLocal, inicioDeSemana } from "./planificacionService";
import { obtenerProcesos } from "./organizationService";

/** Tareas que ya salieron de Planificación (no borradores ni canceladas). */
export const tareasEnSeguimiento = (tareas) =>
  tareas.filter((tarea) => ![ESTADOS.BORRADOR, ESTADOS.VALIDADA, ESTADOS.CANCELADA].includes(tarea.estado));

export const VENCIMIENTOS = {
  VENCIDAS: "Vencidas",
  POR_VENCER: "Vencen en 3 días",
  EN_PLAZO: "En plazo",
};

const porVencer = (tarea) => {
  const limite = new Date();
  limite.setDate(limite.getDate() + 3);
  return !tarea.vencida && tarea.estado !== ESTADOS.COMPLETADA && new Date(tarea.fechaFin) <= limite;
};

/** Aplica los filtros de estado, tipo, vencimiento, recurso, prioridad y proceso. */
export function filtrarTareas(tareas, filtros) {
  return tareas.filter((tarea) =>
    (!filtros.estado || (filtros.estado === "Vencida" ? tarea.vencida : tarea.estado === filtros.estado))
    && (!filtros.tipo || tarea.tipo === filtros.tipo)
    && (!filtros.recursoId || tarea.recursoId === filtros.recursoId)
    && (!filtros.prioridad || tarea.prioridad === filtros.prioridad)
    && (!filtros.procesoId || tarea.procesoId === filtros.procesoId)
    && (!filtros.actividadId || tarea.actividadId === filtros.actividadId)
    && (!filtros.segmentoId || tarea.segmentoId === filtros.segmentoId)
    && (!filtros.vencimiento
      || (filtros.vencimiento === VENCIMIENTOS.VENCIDAS && tarea.vencida)
      || (filtros.vencimiento === VENCIMIENTOS.POR_VENCER && porVencer(tarea))
      || (filtros.vencimiento === VENCIMIENTOS.EN_PLAZO && !tarea.vencida && !porVencer(tarea))));
}

/**
 * Tarjeta de seguimiento (SO-01) e indicador de cumplimiento
 * (SO-02): tareas ejecutadas / total de tareas.
 */
export function indicadoresSeguimiento(tareas) {
  const total = tareas.length;
  const completadas = tareas.filter((tarea) => tarea.estado === ESTADOS.COMPLETADA).length;
  const capturas = tareas.reduce((suma, tarea) => suma + tarea.avance.ejecutados, 0);
  const activosPlaneados = tareas.reduce((suma, tarea) => suma + tarea.avance.total, 0);
  return {
    total,
    vencidas: tareas.filter((tarea) => tarea.vencida).length,
    enCurso: tareas.filter((tarea) => tarea.estado === ESTADOS.EN_EJECUCION).length,
    pendientes: tareas.filter((tarea) => [ESTADOS.PROGRAMADA, ESTADOS.DISPONIBLE].includes(tarea.estado)).length,
    criticas: tareas.filter((tarea) => tarea.prioridad === "Crítica" && tarea.estado !== ESTADOS.COMPLETADA).length,
    completadas,
    cumplimiento: total ? Math.round((completadas / total) * 100) : 0,
    cobertura: activosPlaneados ? Math.round((capturas / activosPlaneados) * 100) : 0,
    capturas,
    activosPlaneados,
  };
}

/** Conteos para las gráficas por estado, prioridad y proceso. */
export function distribuciones(tareas) {
  const contar = (llaves, obtener) => llaves.map((llave) => tareas.filter((tarea) => obtener(tarea) === llave).length);
  const estados = [ESTADOS.PROGRAMADA, ESTADOS.DISPONIBLE, ESTADOS.EN_EJECUCION, ESTADOS.COMPLETADA];
  const procesos = obtenerProcesos();
  const idsProceso = [...new Set(tareas.map((tarea) => tarea.procesoId || ""))];
  return {
    estados: { etiquetas: [...estados, "Vencidas"], valores: [...contar(estados, (t) => (t.vencida ? null : t.estado)), tareas.filter((t) => t.vencida).length] },
    prioridades: { etiquetas: PRIORIDADES, valores: contar(PRIORIDADES, (t) => t.prioridad) },
    procesos: {
      etiquetas: idsProceso.map((id) => procesos.find((p) => p.id === id)?.name ?? "Sin proceso"),
      valores: contar(idsProceso, (t) => t.procesoId || ""),
    },
  };
}

/** Cumplimiento por responsable. */
export function cumplimientoPorRecurso(tareas) {
  const grupos = new Map();
  tareas.forEach((tarea) => {
    const clave = tarea.recursoId || "sin-recurso";
    if (!grupos.has(clave)) grupos.set(clave, { recurso: tarea.recursoNombre || "Sin recurso", tareas: [] });
    grupos.get(clave).tareas.push(tarea);
  });
  return [...grupos.values()]
    .map(({ recurso, tareas: propias }) => ({ recurso, ...indicadoresSeguimiento(propias) }))
    .sort((a, b) => b.cumplimiento - a.cumplimiento);
}

const fechaCompletada = (tarea) =>
  [...(tarea.historial ?? [])].reverse().find((entrada) => entrada.accion === "Completada")?.fecha ?? null;

/**
 * Tendencia de cumplimiento por semana: de las tareas que vencían
 * cada semana (ya cumplido su plazo), qué porcentaje se completó y
 * cuántas a tiempo.
 * Las semanas sin vencimientos quedan vacías en la gráfica.
 */
export function tendenciaCumplimiento(tareas, semanas = 8) {
  const lunes = inicioDeSemana();
  const ahora = fechaLocal();
  return Array.from({ length: semanas }, (_, i) => {
    const inicio = new Date(lunes);
    inicio.setDate(inicio.getDate() - (semanas - 1 - i) * 7);
    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + 7);
    const [desde, hasta] = [fechaLocal(inicio).slice(0, 10), fechaLocal(fin).slice(0, 10)];
    // Solo cuentan las que ya vencieron: en la semana en curso, las que
    // vencen más adelante todavía están a tiempo de cumplirse.
    const vencian = tareas.filter((tarea) => tarea.fechaFin.slice(0, 10) >= desde && tarea.fechaFin.slice(0, 10) < hasta && tarea.fechaFin <= ahora);
    const completadas = vencian.filter((tarea) => tarea.estado === ESTADOS.COMPLETADA);
    const aTiempo = completadas.filter((tarea) => {
      const fecha = fechaCompletada(tarea);
      return !fecha || fechaLocal(fecha) <= tarea.fechaFin;
    });
    const porcentaje = (parte) => (vencian.length ? Math.round((parte.length / vencian.length) * 100) : null);
    return {
      etiqueta: `${inicio.getDate()}/${inicio.getMonth() + 1}`,
      total: vencian.length,
      completadas: completadas.length,
      cumplimiento: porcentaje(completadas),
      aTiempo: porcentaje(aTiempo),
      actual: i === semanas - 1,
    };
  });
}
