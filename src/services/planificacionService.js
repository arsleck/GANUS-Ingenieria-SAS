/**
 * ---------------------------------------------------------
 * Servicio: planificacionService
 * Módulo: GANUS Planificación
 *
 * Tarea GANUS: unidad de trabajo operativo que relaciona un
 * formulario publicado con uno o varios activos, un recurso
 * responsable, un periodo de ejecución, una prioridad y un
 * contexto de negocio.
 *
 * - Unitaria: un formulario → un activo → un recurso.
 * - Masiva: el mismo formulario sobre una población segmentada
 *   en Planificación ANTES de llegar al dispositivo móvil.
 *
 * Flujo: universo de activos → condiciones → segmentación →
 * población objetivo → vista previa → validación → asignación
 * al recurso → paquete de trabajo → dispositivo móvil.
 * ---------------------------------------------------------
 */

import { obtenerActivos } from "./activosService";
import { getPublishedFieldEngineTemplates, getPublishedTemplateById } from "./fieldEngineService";
import { obtenerLotes, rutaSegmento } from "./loteService";
import { obtenerUsuarios } from "./organizationService";
import { obtenerSesion } from "./sessionService";

const CLAVE = "ganus_planificacion_tareas";
export const EVENTO_PLANIFICACION = "planificacion-updated";

export const TIPOS_TAREA = ["Unitaria", "Masiva"];
export const PRIORIDADES = ["Crítica", "Alta", "Media", "Baja"];

export const ESTADOS = {
  BORRADOR: "Borrador",
  VALIDADA: "Validada",
  PROGRAMADA: "Programada",
  DISPONIBLE: "Disponible para campo",
  EN_EJECUCION: "En ejecución",
  COMPLETADA: "Completada",
  CANCELADA: "Cancelada",
};

/** Estados en los que la tarea ya está en manos del recurso. */
export const ESTADOS_CAMPO = [ESTADOS.DISPONIBLE, ESTADOS.EN_EJECUCION];
const ESTADOS_CERRADOS = [ESTADOS.COMPLETADA, ESTADOS.CANCELADA];

/** Modos de selección de la población de una tarea masiva. */
export const MODOS_SELECCION = {
  TODOS: "todos",
  PORCENTAJE: "porcentaje",
  FILTROS: "filtros",
};

/** Fecha y hora local en formato de input datetime-local (AAAA-MM-DDTHH:mm). */
export const fechaLocal = (fecha = new Date()) => {
  const d = new Date(fecha);
  const dos = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}`;
};

const hoyIso = () => fechaLocal().slice(0, 10);

/** Lunes de la semana de la fecha dada. */
export function inicioDeSemana(fecha = new Date()) {
  const lunes = new Date(fecha);
  lunes.setHours(0, 0, 0, 0);
  lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7));
  return lunes;
}

/** Tarea vacía con fechas por defecto: hoy 08:00 a 18:00. */
export function tareaNueva(finca, cambios = {}) {
  const inicio = new Date();
  inicio.setHours(8, 0, 0, 0);
  const fin = new Date(inicio);
  fin.setHours(18);
  return {
    tipo: "Unitaria",
    nombre: "",
    formularioId: "",
    recursoId: "",
    descripcion: "",
    fechaInicio: fechaLocal(inicio),
    fechaFin: fechaLocal(fin),
    prioridad: "Media",
    procesoId: "",
    actividadId: "",
    segmentoId: "",
    activoId: "",
    condiciones: { modo: MODOS_SELECCION.TODOS, porcentaje: 20, filtros: [] },
    periodicidad: { activa: false, cadaDias: 30, repeticiones: "" },
    finca,
    origenAlertaId: null,
    ...cambios,
  };
}


/* ---------------------------------------------------------
 * Segmentación
 * --------------------------------------------------------- */

const edadEnMeses = (fechaNacimiento) => {
  if (!fechaNacimiento) return null;
  const nacimiento = new Date(`${String(fechaNacimiento).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(nacimiento.getTime())) return null;
  const hoy = new Date();
  const meses = (hoy.getFullYear() - nacimiento.getFullYear()) * 12 + (hoy.getMonth() - nacimiento.getMonth());
  // Meses cumplidos: si aún no llega el día del mes, falta uno.
  return hoy.getDate() < nacimiento.getDate() ? meses - 1 : meses;
};

/**
 * Campos sobre los que se construyen las condiciones de una tarea
 * masiva: claves de búsqueda y datos asociados al activo.
 */
export const CAMPOS_SEGMENTACION = [
  { id: "tipo", nombre: "Especie / tipo", tipo: "lista", valor: (a) => a.tipo },
  { id: "subtipo", nombre: "Subtipo", tipo: "lista", valor: (a) => a.subtipo },
  { id: "ubicacionId", nombre: "Segmento (potrero / lote)", tipo: "lista", valor: (a) => a.ubicacionId },
  { id: "sexo", nombre: "Sexo", tipo: "lista", valor: (a) => a.sexo },
  { id: "raza", nombre: "Raza", tipo: "lista", valor: (a) => a.raza },
  { id: "estadoReproductivo", nombre: "Estado reproductivo", tipo: "lista", valor: (a) => a.estadoReproductivo },
  { id: "estadoSanitario", nombre: "Estado sanitario", tipo: "lista", valor: (a) => a.estadoSanitario },
  { id: "edadMeses", nombre: "Edad (meses)", tipo: "rango", valor: (a) => edadEnMeses(a.fechaNacimiento) },
  { id: "peso", nombre: "Peso (kg)", tipo: "rango", valor: (a) => (a.peso === "" || a.peso == null ? null : Number(a.peso)) },
];

const campoPorId = Object.fromEntries(CAMPOS_SEGMENTACION.map((campo) => [campo.id, campo]));

/** Un formulario que se identifica por RFID, ID de animal o chapeta trabaja sobre animales. */
const esFormularioDeAnimales = (formulario) =>
  (formulario?.searchKeys ?? []).some((clave) => ["rfid", "animalId", "chapeta"].includes(clave));

/** Universo de activos: activos vigentes de la finca que corresponden al formulario. */
export function universoDeActivos(formulario, finca) {
  return obtenerActivos().filter((activo) =>
    activo.estado !== "Inactivo"
    && (!finca || activo.finca === finca)
    && (!esFormularioDeAnimales(formulario) || activo.dominio === "Biológico"));
}

/** Valores disponibles de un campo de segmentación dentro del universo. */
export function opcionesDeCampo(campoId, universo) {
  const campo = campoPorId[campoId];
  if (!campo) return [];
  const valores = [...new Set(universo.map(campo.valor).filter((valor) => valor !== undefined && valor !== null && valor !== ""))];
  if (campoId === "ubicacionId") {
    const lotes = obtenerLotes();
    return valores
      .map((id) => ({ valor: id, etiqueta: rutaSegmento(lotes.find((lote) => lote.id === id) ?? { nombre: id }, lotes) }))
      .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta));
  }
  return valores.sort().map((valor) => ({ valor, etiqueta: String(valor) }));
}

const cumpleFiltro = (activo, filtro) => {
  const campo = campoPorId[filtro.campo];
  if (!campo) return true;
  const valor = campo.valor(activo);
  if (campo.tipo === "rango") {
    if (valor === null || Number.isNaN(valor)) return false;
    if (filtro.min !== "" && filtro.min !== undefined && valor < Number(filtro.min)) return false;
    if (filtro.max !== "" && filtro.max !== undefined && valor > Number(filtro.max)) return false;
    return true;
  }
  return !filtro.valor || String(valor) === String(filtro.valor);
};

/** Toma una muestra repartida uniformemente sobre la población ordenada. */
const tomarMuestra = (activos, porcentaje) => {
  const cantidad = Math.ceil((activos.length * Math.min(Math.max(Number(porcentaje) || 0, 0), 100)) / 100);
  if (cantidad >= activos.length) return activos;
  if (cantidad <= 0) return [];
  const paso = activos.length / cantidad;
  return Array.from({ length: cantidad }, (_, indice) => activos[Math.floor(indice * paso)]);
};

/** Describe los filtros aplicados para la vista previa. */
export function describirFiltros(filtros = []) {
  const lotes = obtenerLotes();
  return filtros
    .filter((filtro) => filtro.valor || filtro.min || filtro.max)
    .map((filtro) => {
      const campo = campoPorId[filtro.campo];
      if (!campo) return null;
      if (campo.tipo === "rango") {
        const rango = [filtro.min || "…", filtro.max || "…"].join("–");
        return `${campo.nombre}: ${rango}`;
      }
      const valor = filtro.campo === "ubicacionId"
        ? rutaSegmento(lotes.find((lote) => lote.id === filtro.valor) ?? { nombre: filtro.valor }, lotes)
        : filtro.valor;
      return `${campo.nombre}: ${valor}`;
    })
    .filter(Boolean);
}

/**
 * Calcula el alcance de una tarea: población encontrada, muestra y
 * población final. Para una tarea unitaria el alcance es su activo.
 */
export function calcularAlcance({ tipo, formularioId, activoId, finca, condiciones = {} }) {
  const formulario = getPublishedTemplateById(formularioId);
  const universo = universoDeActivos(formulario, finca);

  if (tipo === "Unitaria") {
    const activo = universo.find((item) => item.id === activoId);
    return { universo: universo.length, encontrados: activo ? 1 : 0, poblacion: activo ? [activo] : [], segmentos: activo?.ubicacionId ? 1 : 0, filtros: [] };
  }

  const modo = condiciones.modo ?? MODOS_SELECCION.TODOS;
  const filtros = modo === MODOS_SELECCION.TODOS ? [] : condiciones.filtros ?? [];
  const encontrados = universo
    .filter((activo) => filtros.every((filtro) => cumpleFiltro(activo, filtro)))
    .sort((a, b) => String(a.codigo).localeCompare(String(b.codigo)));
  const poblacion = modo === MODOS_SELECCION.PORCENTAJE ? tomarMuestra(encontrados, condiciones.porcentaje) : encontrados;

  return {
    universo: universo.length,
    encontrados: encontrados.length,
    poblacion,
    segmentos: new Set(poblacion.map((activo) => activo.ubicacionId).filter(Boolean)).size,
    filtros: describirFiltros(filtros),
  };
}

/* ---------------------------------------------------------
 * Persistencia
 * --------------------------------------------------------- */

const leer = () => {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(datos) ? datos : null;
  } catch {
    return null;
  }
};

const escribir = (tareas) => {
  localStorage.setItem(CLAVE, JSON.stringify(tareas));
  window.dispatchEvent(new Event(EVENTO_PLANIFICACION));
  return tareas;
};

const siguienteCodigo = (tareas) => {
  const mayor = tareas.reduce((max, tarea) => Math.max(max, Number(String(tarea.codigo).match(/(\d+)$/)?.[1] ?? 0)), 0);
  return `TAR-${String(mayor + 1).padStart(4, "0")}`;
};

const entradaHistorial = (accion, detalle = "") => ({
  fecha: new Date().toISOString(),
  accion,
  detalle,
  usuario: obtenerSesion()?.nombre ?? "Sistema",
});

/** Recurso asignable: usuarios activos de la organización. */
export function obtenerRecursos() {
  return obtenerUsuarios()
    .filter((usuario) => usuario.estado !== "Inactivo")
    .map((usuario) => ({ id: usuario.id, nombre: usuario.nombre || usuario.usuario, rol: usuario.rol, finca: usuario.finca }));
}

/**
 * Pasa a "Disponible para campo" las tareas programadas cuya fecha
 * inicial ya llegó y genera las ocurrencias de las tareas periódicas.
 */
const actualizarPorFecha = (tareas) => {
  const hoy = hoyIso();
  let cambios = false;

  tareas.forEach((tarea) => {
    if (tarea.estado === ESTADOS.PROGRAMADA && tarea.fechaInicio.slice(0, 10) <= hoy) {
      tarea.estado = ESTADOS.DISPONIBLE;
      tarea.historial.push(entradaHistorial("Disponible para campo", "La fecha inicial se cumplió."));
      cambios = true;
    }
  });

  // Periodicidad: cada ocurrencia vuelve a evaluar las condiciones,
  // porque la población pudo cambiar desde la anterior.
  const horizonte = new Date();
  horizonte.setDate(horizonte.getDate() + 14);
  const series = tareas.filter((tarea) => tarea.periodicidad?.activa && !tarea.serieId && !ESTADOS_CERRADOS.includes(tarea.estado) && tarea.estado !== ESTADOS.BORRADOR && tarea.estado !== ESTADOS.VALIDADA);
  series.forEach((origen) => {
    const maximo = Number(origen.periodicidad.repeticiones) || 0;
    const dias = Math.max(Number(origen.periodicidad.cadaDias) || 0, 1);
    const duracion = new Date(origen.fechaFin) - new Date(origen.fechaInicio);
    let ocurrencias = [origen, ...tareas.filter((tarea) => tarea.serieId === origen.id)]
      .sort((x, y) => x.fechaInicio.localeCompare(y.fechaInicio));

    while (!maximo || ocurrencias.length < maximo) {
      const inicio = new Date(ocurrencias.at(-1).fechaInicio);
      inicio.setDate(inicio.getDate() + dias);
      if (inicio > horizonte) break;

      const nueva = {
        ...structuredClone(origen),
        id: crypto.randomUUID(),
        codigo: siguienteCodigo(tareas),
        serieId: origen.id,
        ocurrencia: ocurrencias.length + 1,
        fechaInicio: fechaLocal(inicio),
        fechaFin: fechaLocal(inicio.getTime() + duracion),
        poblacion: calcularAlcance(origen).poblacion.map((activo) => activo.id),
        ejecuciones: {},
        estado: ESTADOS.PROGRAMADA,
        historial: [entradaHistorial("Ocurrencia generada", `Repetición ${ocurrencias.length + 1} de ${origen.codigo}.`)],
      };
      tareas.push(nueva);
      ocurrencias = [...ocurrencias, nueva];
      cambios = true;
    }
  });

  return cambios;
};

export function obtenerTareasPlanificadas() {
  const tareas = leer() ?? [];
  if (actualizarPorFecha(tareas)) escribir(tareas);
  return tareas.map(enriquecer);
}

/**
 * Repeticiones futuras de las tareas periódicas hasta la fecha dada.
 * Solo se generan como tareas reales las de los próximos días; estas
 * proyecciones permiten ver la serie completa en el calendario
 * mensual sin crear registros. Cada una apunta a la tarea origen.
 */
export function proyectarOcurrencias(tareas, hasta) {
  const limite = fechaLocal(hasta).slice(0, 10);
  const proyectadas = [];
  tareas
    .filter((tarea) => tarea.periodicidad?.activa && !tarea.serieId && !ESTADOS_CERRADOS.includes(tarea.estado))
    .forEach((origen) => {
      const maximo = Number(origen.periodicidad.repeticiones) || 0;
      const dias = Math.max(Number(origen.periodicidad.cadaDias) || 0, 1);
      const duracion = new Date(origen.fechaFin) - new Date(origen.fechaInicio);
      const serie = tareas.filter((tarea) => tarea.id === origen.id || tarea.serieId === origen.id);
      const ultima = serie.reduce((max, tarea) => (tarea.fechaInicio > max.fechaInicio ? tarea : max), origen);
      let cantidad = serie.length;
      const inicio = new Date(ultima.fechaInicio);
      // Tope de seguridad para series sin número de repeticiones.
      for (let vuelta = 0; vuelta < 400 && (!maximo || cantidad < maximo); vuelta += 1) {
        inicio.setDate(inicio.getDate() + dias);
        if (fechaLocal(inicio).slice(0, 10) > limite) break;
        cantidad += 1;
        proyectadas.push({
          ...origen,
          id: `${origen.id}-p${cantidad}`,
          origenId: origen.id,
          proyectada: true,
          ocurrencia: cantidad,
          estado: ESTADOS.PROGRAMADA,
          vencida: false,
          fechaInicio: fechaLocal(inicio),
          fechaFin: fechaLocal(inicio.getTime() + duracion),
          avance: { total: origen.avance?.total ?? 0, ejecutados: 0, porcentaje: 0 },
        });
      }
    });
  return proyectadas;
}

export const obtenerTareaPlanificada = (id) => obtenerTareasPlanificadas().find((tarea) => tarea.id === id) ?? null;

/** Datos calculados para mostrar: avance, vencimiento y nombres. */
function enriquecer(tarea) {
  const total = tarea.poblacion?.length ?? 0;
  const ejecutados = Object.keys(tarea.ejecuciones ?? {}).length;
  const vencida = !ESTADOS_CERRADOS.includes(tarea.estado) && tarea.estado !== ESTADOS.BORRADOR && new Date(tarea.fechaFin) < new Date();
  return {
    ...tarea,
    avance: { total, ejecutados, porcentaje: total ? Math.round((ejecutados / total) * 100) : 0 },
    vencida,
  };
}

/** Errores que impiden validar la tarea; vacío si está lista. */
/** "2026-12-05T08:00", como la entrega el campo de fecha y hora. */
const esFechaHora = (valor) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(String(valor)) && !Number.isNaN(new Date(valor).getTime());

export function validarTarea(tarea) {
  const errores = [];
  if (!tarea.formularioId || !getPublishedTemplateById(tarea.formularioId)) errores.push("Seleccione un formulario publicado.");
  if (!tarea.recursoId) errores.push("Asigne un recurso: la tarea no llega a campo sin responsable.");
  if (!String(tarea.descripcion ?? "").trim()) errores.push("Describa qué debe realizar el recurso.");
  if (!tarea.fechaInicio || !tarea.fechaFin) errores.push("Defina la fecha inicial y la fecha final.");
  else if (!esFechaHora(tarea.fechaInicio) || !esFechaHora(tarea.fechaFin)) errores.push("Las fechas deben tener el formato fecha y hora (AAAA-MM-DDTHH:MM).");
  else if (new Date(tarea.fechaFin) < new Date(tarea.fechaInicio)) errores.push("La fecha final no puede ser anterior a la inicial.");
  if (!PRIORIDADES.includes(tarea.prioridad)) errores.push("Seleccione la prioridad.");
  if (tarea.tipo === "Unitaria" && !tarea.activoId) errores.push("Identifique el activo objetivo de la tarea unitaria.");
  if (tarea.tipo === "Masiva") {
    if (tarea.condiciones?.modo === MODOS_SELECCION.PORCENTAJE && !(Number(tarea.condiciones.porcentaje) > 0)) errores.push("Indique el porcentaje de la muestra.");
    if (!calcularAlcance(tarea).poblacion.length) errores.push("Las condiciones no seleccionan ningún activo.");
  }
  return errores;
}

/**
 * Guarda la tarea como borrador. La clave de búsqueda siempre se
 * toma del formulario: no puede modificarse desde la tarea.
 */
export function guardarTareaPlanificada(datos, id = null) {
  const tareas = leer() ?? [];
  const formulario = getPublishedTemplateById(datos.formularioId);
  const recurso = obtenerRecursos().find((item) => item.id === datos.recursoId);
  const alcance = datos.formularioId ? calcularAlcance(datos) : { poblacion: [] };
  const base = {
    nombre: String(datos.nombre || formulario?.name || "Tarea").trim(),
    tipo: TIPOS_TAREA.includes(datos.tipo) ? datos.tipo : "Unitaria",
    formularioId: datos.formularioId ?? "",
    formularioNombre: formulario?.name ?? "",
    formularioVersion: formulario?.version ?? 1,
    clavesBusqueda: formulario?.searchKeys ?? [],
    recursoId: datos.recursoId ?? "",
    recursoNombre: recurso?.nombre ?? "",
    procesoId: datos.procesoId ?? "",
    actividadId: datos.actividadId ?? "",
    segmentoId: datos.segmentoId ?? "",
    finca: datos.finca ?? "",
    descripcion: String(datos.descripcion ?? "").trim(),
    fechaInicio: datos.fechaInicio ?? "",
    fechaFin: datos.fechaFin ?? "",
    prioridad: datos.prioridad ?? "Media",
    activoId: datos.tipo === "Unitaria" ? datos.activoId ?? "" : "",
    condiciones: datos.tipo === "Masiva" ? structuredClone(datos.condiciones ?? { modo: MODOS_SELECCION.TODOS, filtros: [] }) : null,
    periodicidad: datos.tipo === "Masiva" && datos.periodicidad?.activa ? { ...datos.periodicidad } : { activa: false },
    poblacion: alcance.poblacion.map((activo) => activo.id),
    origenAlertaId: datos.origenAlertaId ?? null,
  };

  if (id) {
    const tarea = tareas.find((item) => item.id === id);
    if (!tarea) throw new Error("La tarea no existe.");
    if (![ESTADOS.BORRADOR, ESTADOS.VALIDADA].includes(tarea.estado)) throw new Error("Solo se editan tareas en borrador o validadas.");
    Object.assign(tarea, base, { estado: ESTADOS.BORRADOR });
    tarea.historial.push(entradaHistorial("Editada", "La tarea vuelve a borrador para validarse de nuevo."));
    escribir(tareas);
    return enriquecer(tarea);
  }

  const nueva = {
    id: crypto.randomUUID(),
    codigo: siguienteCodigo(tareas),
    ...base,
    ejecuciones: {},
    estado: ESTADOS.BORRADOR,
    creadaPor: obtenerSesion()?.nombre ?? "",
    fechaCreacion: new Date().toISOString(),
    historial: [entradaHistorial("Creada", "Guardada como borrador.")],
  };
  tareas.push(nueva);
  escribir(tareas);
  return enriquecer(nueva);
}

const cambiarEstado = (id, transformar) => {
  const tareas = leer() ?? [];
  const tarea = tareas.find((item) => item.id === id);
  if (!tarea) throw new Error("La tarea no existe.");
  transformar(tarea);
  escribir(tareas);
  return enriquecer(tarea);
};

/** Borrador → Validada, solo si no hay errores. */
export function validarYMarcar(id) {
  return cambiarEstado(id, (tarea) => {
    if (tarea.estado !== ESTADOS.BORRADOR) throw new Error("Solo se validan tareas en borrador.");
    const errores = validarTarea(tarea);
    if (errores.length) throw new Error(errores.join(" "));
    // La población se congela al validar: es exactamente lo que recibirá el móvil.
    tarea.poblacion = calcularAlcance(tarea).poblacion.map((activo) => activo.id);
    tarea.estado = ESTADOS.VALIDADA;
    tarea.historial.push(entradaHistorial("Validada", `${tarea.poblacion.length} activo(s) en la población objetivo.`));
  });
}

/**
 * Validada → Programada (si inicia más adelante) o Disponible para
 * campo. Guardar una tarea no la envía al móvil: esto sí.
 */
export function publicarParaCampo(id) {
  return cambiarEstado(id, (tarea) => {
    if (tarea.estado !== ESTADOS.VALIDADA) throw new Error("Valide la tarea antes de publicarla para campo.");
    const futura = tarea.fechaInicio.slice(0, 10) > hoyIso();
    tarea.estado = futura ? ESTADOS.PROGRAMADA : ESTADOS.DISPONIBLE;
    tarea.historial.push(entradaHistorial(tarea.estado, `Asignada a ${tarea.recursoNombre}.`));
  });
}

export function cancelarTarea(id, motivo = "") {
  return cambiarEstado(id, (tarea) => {
    if (ESTADOS_CERRADOS.includes(tarea.estado)) throw new Error("La tarea ya está cerrada.");
    tarea.estado = ESTADOS.CANCELADA;
    tarea.historial.push(entradaHistorial("Cancelada", motivo));
  });
}

/**
 * Registra la captura de un activo de la tarea (desde el móvil).
 * Al cubrir toda la población la tarea queda completada.
 */
export function registrarEjecucion(id, activoId, respuestaId) {
  return cambiarEstado(id, (tarea) => {
    if (!ESTADOS_CAMPO.includes(tarea.estado)) throw new Error("La tarea no está disponible para ejecución.");
    if (!tarea.poblacion.includes(activoId)) throw new Error("El activo no pertenece a la población de esta tarea.");
    tarea.ejecuciones ||= {};
    tarea.ejecuciones[activoId] = { respuestaId, fecha: new Date().toISOString(), usuario: obtenerSesion()?.nombre ?? "" };
    if (tarea.estado === ESTADOS.DISPONIBLE) {
      tarea.estado = ESTADOS.EN_EJECUCION;
      tarea.historial.push(entradaHistorial("En ejecución", "Primera captura registrada."));
    }
    if (Object.keys(tarea.ejecuciones).length >= tarea.poblacion.length) {
      tarea.estado = ESTADOS.COMPLETADA;
      tarea.historial.push(entradaHistorial("Completada", "Toda la población fue capturada."));
    }
  });
}

/** Buzón del recurso: tareas disponibles o en ejecución asignadas a él. */
export function tareasDelRecurso(recursoId) {
  return obtenerTareasPlanificadas().filter((tarea) => tarea.recursoId === recursoId && ESTADOS_CAMPO.includes(tarea.estado));
}

/** Activos de la población de una tarea (lo que recibe el móvil). */
export function poblacionDeTarea(tarea) {
  const ids = new Set(tarea?.poblacion ?? []);
  return obtenerActivos().filter((activo) => ids.has(activo.id));
}

/** Resumen de planificación para los próximos días. */
export function resumenPlanificacion(tareas = obtenerTareasPlanificadas(), dias = 7) {
  const desde = new Date();
  desde.setHours(0, 0, 0, 0);
  const hasta = new Date(desde);
  hasta.setDate(hasta.getDate() + dias);
  const enPeriodo = tareas.filter((tarea) => tarea.estado !== ESTADOS.CANCELADA && new Date(tarea.fechaInicio) < hasta && new Date(tarea.fechaFin) >= desde);
  const activas = tareas.filter((tarea) => tarea.estado !== ESTADOS.CANCELADA && tarea.estado !== ESTADOS.BORRADOR);
  const completadas = activas.filter((tarea) => tarea.estado === ESTADOS.COMPLETADA).length;
  return {
    programadas: enPeriodo.length,
    criticas: enPeriodo.filter((tarea) => tarea.prioridad === "Crítica").length,
    pendientes: tareas.filter((tarea) => [ESTADOS.PROGRAMADA, ESTADOS.DISPONIBLE].includes(tarea.estado)).length,
    enProceso: tareas.filter((tarea) => tarea.estado === ESTADOS.EN_EJECUCION).length,
    completadas,
    cumplimiento: activas.length ? Math.round((completadas / activas.length) * 100) : 0,
  };
}

/** Formularios que pueden asignarse a una tarea. */
export const formulariosDisponibles = () => getPublishedFieldEngineTemplates();
