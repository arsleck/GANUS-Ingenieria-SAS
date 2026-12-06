/**
 * ---------------------------------------------------------
 * Servicio: reportesService
 * Módulo: Reportes (fase 2)
 *
 * Genera reportes tabulares con los datos reales de la finca de
 * trabajo y los exporta a CSV (se abre directamente en Excel).
 * Cada reporte devuelve { titulo, columnas, filas, resumen }.
 * ---------------------------------------------------------
 */

import { obtenerActivos, identificadoresDe } from "./activosService";
import { obtenerAlertas } from "./alertasService";
import { obtenerFincaContexto } from "./contextoService";
import { diagnosticoEstrategico } from "./estrategiaService";
import { getFieldEngineResponses } from "./fieldEngineResponseService";
import { getFieldEngineTemplates } from "./fieldEngineService";
import { obtenerTareasPlanificadas } from "./planificacionService";
import { nombreTipoAlerta } from "./reglasAlertaService";
import { indicadoresSeguimiento, tareasEnSeguimiento } from "./seguimientoService";
import { aFecha, formatearFecha } from "../utils/fecha";

export const TIPOS_REPORTE = [
  { id: "tareas", nombre: "Seguimiento de tareas", descripcion: "Estado, responsable, plazos y avance de cada tarea enviada a campo.", porFecha: "Fecha de inicio" },
  { id: "capturas", nombre: "Registros de campo", descripcion: "Capturas de los formularios con todos sus valores.", porFecha: "Fecha de registro" },
  { id: "inventario", nombre: "Inventario de activos", descripcion: "Activos con su taxonomía, identificadores, datos biológicos y ubicación.", porFecha: null },
  { id: "alertas", nombre: "Alertas de campo", descripcion: "Novedades reportadas, prioridad y estado de gestión.", porFecha: "Fecha de la alerta" },
  { id: "estrategico", nombre: "Indicadores y objetivos", descripcion: "Indicadores del negocio, metas y avance de los objetivos estratégicos.", porFecha: null },
];

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const idDe = (referencia) => (referencia && typeof referencia === "object" ? referencia.id : referencia);

/** ¿La fecha cae dentro del periodo (ambos extremos incluidos, día local)? */
export function enPeriodo(valor, desde, hasta) {
  if (!desde && !hasta) return true;
  const fecha = aFecha(valor);
  if (!fecha || Number.isNaN(fecha.getTime())) return false;
  const dia = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  if (desde && dia < aFecha(desde)) return false;
  if (hasta && dia > aFecha(hasta)) return false;
  return true;
}

/** Texto plano de un valor capturado (para tablas y CSV). */
export function textoDeValor(valor) {
  if (valor === null || valor === undefined || valor === "") return "";
  if (typeof valor === "boolean") return valor ? "Sí" : "No";
  if (Array.isArray(valor)) return valor.map(textoDeValor).filter(Boolean).join(", ");
  if (typeof valor === "object") {
    if (valor.latitude !== undefined && valor.longitude !== undefined) return `${Number(valor.latitude).toFixed(5)}, ${Number(valor.longitude).toFixed(5)}`;
    if (valor.dataUrl) return valor.nombre || (String(valor.dataUrl).startsWith("data:image") ? "Imagen adjunta" : "Archivo adjunto");
    if (valor.nombre) return String(valor.nombre);
    return "Registrado";
  }
  if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)) return formatearFecha(valor);
  if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(valor)) {
    const fecha = new Date(valor);
    return Number.isNaN(fecha.getTime()) ? valor : fecha.toLocaleString("es-CO");
  }
  return String(valor);
}

const fechaHora = (valor) => (valor ? new Date(valor).toLocaleString("es-CO", { dateStyle: "short", timeStyle: "short" }) : "");

function reporteTareas({ finca, desde, hasta }) {
  const tareas = tareasEnSeguimiento(obtenerTareasPlanificadas())
    .filter((tarea) => (!finca || tarea.finca === finca) && enPeriodo(tarea.fechaInicio, desde, hasta))
    .sort((a, b) => String(a.fechaInicio).localeCompare(String(b.fechaInicio)));
  const datos = indicadoresSeguimiento(tareas);
  return {
    columnas: ["Código", "Tarea", "Tipo", "Formulario", "Responsable", "Prioridad", "Estado", "Inicio", "Fin", "Activos ejecutados", "Activos planeados", "Vencida"],
    filas: tareas.map((t) => [t.codigo, t.nombre, t.tipo, t.formularioNombre ?? "", t.recursoNombre ?? "", t.prioridad, t.estado, fechaHora(t.fechaInicio), fechaHora(t.fechaFin), t.avance?.ejecutados ?? 0, t.avance?.total ?? 0, t.vencida ? "Sí" : "No"]),
    resumen: [plural(datos.total, "tarea", "tareas"), `Cumplimiento ${datos.cumplimiento} %`, plural(datos.vencidas, "vencida", "vencidas"), `Cobertura de activos ${datos.cobertura} %`],
  };
}

function reporteCapturas({ finca, desde, hasta, formularioId }) {
  const activos = obtenerActivos();
  const porId = new Map(activos.map((activo) => [activo.id, activo]));
  const deLaFinca = new Set(activos.filter((activo) => !finca || activo.finca === finca).map((activo) => activo.id));
  const capturas = getFieldEngineResponses()
    .filter((r) => {
      const activo = idDe(r.context?.primaryAsset);
      const enFinca = !finca || r.context?.farm === finca || (activo && deLaFinca.has(activo));
      return enFinca && enPeriodo(r.createdAt, desde, hasta) && (!formularioId || r.templateId === formularioId);
    })
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  const base = (r) => {
    const activo = porId.get(idDe(r.context?.primaryAsset));
    return [r.context?.recordCode ?? "", fechaHora(r.createdAt), r.templateName ?? "", activo ? `${activo.codigo} · ${activo.nombre}` : "", r.context?.responsible ?? ""];
  };
  const columnasBase = ["Registro", "Fecha de registro", "Formulario", "Activo", "Responsable"];

  if (formularioId) {
    // Un formulario: una columna por campo, en el orden de la plantilla.
    const plantillas = getFieldEngineTemplates().filter((p) => p.id === formularioId || p.versionGroupId === formularioId);
    const campos = [];
    plantillas.flatMap((p) => (p.sections ?? []).flatMap((s) => s.fields ?? [])).forEach((campo) => {
      if (!campos.some((c) => c.key === campo.key)) campos.push(campo);
    });
    capturas.flatMap((r) => Object.keys(r.values ?? {})).forEach((clave) => {
      if (!campos.some((c) => c.key === clave)) campos.push({ key: clave, name: clave });
    });
    return {
      columnas: [...columnasBase, ...campos.map((c) => c.name || c.key)],
      filas: capturas.map((r) => [...base(r), ...campos.map((c) => textoDeValor(r.values?.[c.key]))]),
      resumen: [plural(capturas.length, "registro", "registros"), plural(new Set(capturas.map((r) => idDe(r.context?.primaryAsset)).filter(Boolean)).size, "activo distinto", "activos distintos")],
    };
  }

  const porFormulario = capturas.reduce((mapa, r) => mapa.set(r.templateName, (mapa.get(r.templateName) ?? 0) + 1), new Map());
  return {
    columnas: [...columnasBase, "Valores registrados"],
    filas: capturas.map((r) => [...base(r), Object.entries(r.values ?? {}).filter(([, v]) => textoDeValor(v)).map(([k, v]) => `${k}: ${textoDeValor(v)}`).join(" | ")]),
    resumen: [plural(capturas.length, "registro", "registros"), ...[...porFormulario].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([nombre, total]) => `${nombre}: ${total}`)],
  };
}

function reporteInventario({ finca }) {
  const activos = obtenerActivos().filter((activo) => !finca || activo.finca === finca);
  const nombres = new Map(activos.map((activo) => [activo.id, activo.nombre]));
  const vigentes = activos.filter((activo) => activo.estado !== "Inactivo");
  return {
    columnas: ["Código", "Nombre", "Dominio", "Categoría", "Tipo", "Subtipo", "Identificadores", "Sexo", "Raza", "Nacimiento", "Peso (kg)", "Estado sanitario", "Estado reproductivo", "Madre", "Padre", "Ubicación", "Finca", "Estado"],
    filas: activos.map((a) => [
      a.codigo, a.nombre, a.dominio, a.categoria ?? "", a.tipo ?? "", a.subtipo ?? "",
      identificadoresDe(a).filter((i) => i.tipo !== "Código GANUS").map((i) => `${i.tipo}: ${i.valor}`).join(", "),
      a.sexo ?? "", a.raza ?? "", a.fechaNacimiento ? formatearFecha(a.fechaNacimiento) : "", a.peso ?? "",
      a.estadoSanitario ?? "", a.estadoReproductivo ?? "", nombres.get(a.madreId) ?? "", nombres.get(a.padreId) ?? "",
      a.ubicacion ?? "", a.finca ?? "", a.estado ?? "",
    ]),
    resumen: [plural(activos.length, "activo", "activos"), plural(vigentes.length, "vigente", "vigentes"), plural(vigentes.filter((a) => a.dominio === "Biológico").length, "animal", "animales")],
  };
}

function reporteAlertas({ finca, desde, hasta }) {
  const activos = new Map(obtenerActivos().map((activo) => [activo.id, activo]));
  const tareas = new Map(obtenerTareasPlanificadas().map((tarea) => [tarea.id, tarea.codigo]));
  const alertas = obtenerAlertas()
    .filter((alerta) => {
      const activo = activos.get(alerta.activoId);
      const enFinca = !finca || alerta.finca === finca || (!alerta.finca && (!activo || activo.finca === finca));
      return enFinca && enPeriodo(alerta.fechaGeneracion ?? alerta.fecha, desde, hasta);
    })
    .sort((a, b) => String(b.fechaGeneracion ?? "").localeCompare(String(a.fechaGeneracion ?? "")));
  const pendientes = alertas.filter((alerta) => alerta.estado === "Pendiente").length;
  return {
    columnas: ["Fecha", "Título", "Tipo", "Prioridad", "Estado", "Activo", "Descripción", "Reportada por", "Tarea generada"],
    filas: alertas.map((a) => {
      const activo = activos.get(a.activoId);
      return [formatearFecha(a.fechaGeneracion ?? a.fecha), a.titulo ?? "", nombreTipoAlerta(a.tipoAlerta ?? a.tipo ?? ""), a.prioridad ?? "", a.estado ?? "", activo ? `${activo.codigo} · ${activo.nombre}` : "", a.descripcion ?? "", a.reportadaPor ?? a.usuario ?? "", tareas.get(a.tareaGeneradaId) ?? ""];
    }),
    resumen: [plural(alertas.length, "alerta", "alertas"), plural(pendientes, "pendiente", "pendientes"), plural(alertas.filter((a) => a.prioridad === "Crítica").length, "crítica", "críticas")],
  };
}

function reporteEstrategico() {
  const { indicadores, objetivos, resumen } = diagnosticoEstrategico();
  const filasIndicadores = indicadores.map((i) => ["Indicador", i.nombre, i.categoria, i.valor === null ? "" : i.texto, i.unidad, i.meta ?? "", i.estado === "ok" ? "En meta" : i.estado === "alerta" ? "Fuera de meta" : "", i.detalle]);
  const filasObjetivos = objetivos.map((o) => ["Objetivo", o.nombre, o.indicador?.nombre ?? o.indicadorId, o.valor === null ? "" : o.indicador.texto, o.indicador?.unidad ?? "", o.meta, o.estado, `${o.avance ?? 0} % · ${o.fechaLimite ? `hasta ${formatearFecha(o.fechaLimite)}` : "sin fecha"}${o.responsable ? ` · ${o.responsable}` : ""}`]);
  return {
    columnas: ["Elemento", "Nombre", "Categoría / indicador", "Valor actual", "Unidad", "Meta", "Estado", "Detalle"],
    filas: [...filasObjetivos, ...filasIndicadores],
    resumen: [plural(resumen.objetivos, "objetivo", "objetivos"), plural(resumen.cumplidos, "cumplido", "cumplidos"), `${resumen.enRiesgo} en riesgo`, plural(resumen.riesgos, "riesgo detectado", "riesgos detectados")],
  };
}

const GENERADORES = { tareas: reporteTareas, capturas: reporteCapturas, inventario: reporteInventario, alertas: reporteAlertas, estrategico: reporteEstrategico };

/** Genera un reporte con los filtros dados ({ desde, hasta, formularioId }). */
export function generarReporte(tipo, filtros = {}) {
  const definicion = TIPOS_REPORTE.find((item) => item.id === tipo);
  if (!definicion) throw new Error("Tipo de reporte desconocido.");
  const finca = filtros.finca === undefined ? obtenerFincaContexto() : filtros.finca;
  const reporte = GENERADORES[tipo]({ ...filtros, finca });
  return { ...reporte, tipo, titulo: definicion.nombre, finca, generado: new Date().toISOString() };
}

const BOM = String.fromCharCode(0xfeff);

const celdaCsv = (valor) => {
  const texto = String(valor ?? "");
  return /[";\n\r]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
};

/**
 * CSV con separador ";" y BOM UTF-8, el formato que Excel en
 * español abre directamente con tildes y columnas correctas.
 */
export function reporteACsv(reporte) {
  const lineas = [reporte.columnas, ...reporte.filas].map((fila) => fila.map(celdaCsv).join(";"));
  return `${BOM}${lineas.join("\r\n")}`;
}

export function nombreArchivo(reporte) {
  const fecha = new Date().toISOString().slice(0, 10);
  const base = `${reporte.titulo} ${reporte.finca ?? "todas las fincas"} ${fecha}`;
  return `${base.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase()}.csv`;
}
