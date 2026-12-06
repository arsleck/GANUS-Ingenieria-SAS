/**
 * ---------------------------------------------------------
 * Servicio: asesorService
 * Módulo: Advisory (fase 2)
 *
 * Asesor operativo basado en los datos reales de la finca de
 * trabajo: tareas, alertas, inventario, capturas, indicadores y
 * el diagnóstico estratégico de Knowledge.
 *
 * - prioridades(): lo que conviene atender primero, con la
 *   evidencia y el módulo donde se resuelve.
 * - responder(pregunta): respuesta a consultas frecuentes en
 *   lenguaje natural (palabras clave), siempre con datos actuales.
 *
 * Todo se calcula en el dispositivo: funciona sin conexión y no
 * envía información a servicios externos.
 * ---------------------------------------------------------
 */

import { obtenerActivos } from "./activosService";
import { obtenerAlertasPendientes } from "./alertasService";
import { obtenerFincaContexto } from "./contextoService";
import { diagnosticoEstrategico, ESTADOS_OBJETIVO, TIPOS_HALLAZGO } from "./estrategiaService";
import { getFieldEngineResponses } from "./fieldEngineResponseService";
import { UMBRAL_BAJO_PESO, UMBRAL_PRODUCCION_BAJA, estadoVacunas, produccionPromedio } from "./historialService";
import { ESTADOS, obtenerTareasPlanificadas } from "./planificacionService";
import { cumplimientoPorRecurso, indicadoresSeguimiento, tareasEnSeguimiento } from "./seguimientoService";
import { formatearFecha } from "../utils/fecha";

const DIA = 24 * 60 * 60 * 1000;
const ORDEN_PRIORIDAD = { Crítica: 0, Alta: 1, Media: 2, Baja: 3 };
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const normalizar = (texto) => String(texto ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Datos de la finca de trabajo que usan prioridades y respuestas. */
export function datosDelAsesor(ahora = new Date()) {
  const finca = obtenerFincaContexto();
  const tareas = tareasEnSeguimiento(obtenerTareasPlanificadas().filter((tarea) => !finca || tarea.finca === finca));
  const abiertas = tareas.filter((tarea) => tarea.estado !== ESTADOS.COMPLETADA);
  const limite = new Date(ahora.getTime() + 3 * DIA);
  const activos = obtenerActivos().filter((activo) => !finca || activo.finca === finca);
  const ids = new Set(activos.map((activo) => activo.id));
  const alertas = obtenerAlertasPendientes()
    .filter((alerta) => !finca || !alerta.finca || alerta.finca === finca)
    .sort((a, b) => (ORDEN_PRIORIDAD[a.prioridad] ?? 9) - (ORDEN_PRIORIDAD[b.prioridad] ?? 9));
  const capturas = getFieldEngineResponses().filter((respuesta) => {
    const activo = respuesta.context?.primaryAsset;
    return !finca || respuesta.context?.farm === finca || (activo && ids.has(typeof activo === "object" ? activo.id : activo));
  });
  return {
    finca,
    tareas,
    vencidas: abiertas.filter((tarea) => tarea.vencida),
    porVencer: abiertas.filter((tarea) => !tarea.vencida && new Date(tarea.fechaFin) <= limite),
    alertas,
    activos,
    animales: activos.filter((activo) => activo.dominio === "Biológico" && activo.estado !== "Inactivo"),
    capturas,
    diagnostico: diagnosticoEstrategico(),
    ahora,
  };
}

/** "TAR-0001 Pesaje, TAR-0002 Vacunación y 3 más." */
const nombresTareas = (tareas, maximo = 3) => {
  const nombres = tareas.slice(0, maximo).map((tarea) => `${tarea.codigo} ${tarea.nombre}`).join(", ");
  return tareas.length > maximo ? `${nombres} y ${tareas.length - maximo} más.` : `${nombres}.`;
};

/**
 * Lista priorizada de asuntos a atender. `nivel`: "alta", "media"
 * u "oportunidad". Cada asunto trae la acción y su módulo.
 */
export function prioridades(datos = datosDelAsesor()) {
  const lista = [];
  const criticas = datos.alertas.filter((alerta) => alerta.prioridad === "Crítica");

  if (criticas.length) {
    lista.push({
      nivel: "alta",
      titulo: `${plural(criticas.length, "alerta crítica", "alertas críticas")} sin gestionar`,
      detalle: `${criticas.slice(0, 3).map((alerta) => alerta.titulo).join(", ")}. Conviértalas en tareas o atiéndalas hoy.`,
      accion: { texto: "Gestionar en Planificación", ruta: "/planificacion" },
    });
  }
  if (datos.vencidas.length) {
    lista.push({
      nivel: "alta",
      titulo: `${plural(datos.vencidas.length, "tarea vencida", "tareas vencidas")}`,
      detalle: `${nombresTareas(datos.vencidas)} Reprográmelas o reasígnelas antes de enviar nuevas tareas.`,
      accion: { texto: "Ver en Seguimiento", ruta: "/seguimiento" },
    });
  }
  if (datos.porVencer.length) {
    lista.push({
      nivel: "media",
      titulo: `${plural(datos.porVencer.length, "tarea vence", "tareas vencen")} en los próximos 3 días`,
      detalle: `${nombresTareas(datos.porVencer)} Confirme con los responsables que podrán completarlas.`,
      accion: { texto: "Ver en Seguimiento", ruta: "/seguimiento" },
    });
  }

  const recursos = cumplimientoPorRecurso(datos.tareas.filter((tarea) => tarea.estado !== ESTADOS.COMPLETADA));
  const cargado = recursos.sort((a, b) => (b.pendientes + b.enCurso) - (a.pendientes + a.enCurso))[0];
  if (cargado && cargado.pendientes + cargado.enCurso >= 5) {
    lista.push({
      nivel: "media",
      titulo: `${cargado.recurso} concentra ${cargado.pendientes + cargado.enCurso} tareas abiertas`,
      detalle: "Distribuya parte de la carga con otro recurso para evitar vencimientos.",
      accion: { texto: "Revisar en Planificación", ruta: "/planificacion" },
    });
  }

  const otrasAlertas = datos.alertas.length - criticas.length;
  if (otrasAlertas > 0) {
    lista.push({
      nivel: "media",
      titulo: `${plural(otrasAlertas, "alerta abierta", "alertas abiertas")} de prioridad no crítica`,
      detalle: "Revíselas y defina reglas de alerta para que las repetitivas se conviertan solas en tareas.",
      accion: { texto: "Ver alertas", ruta: "/planificacion" },
    });
  }

  // Un asunto por indicador: si ya hay uno operativo (vencidas, alertas)
  // o un hallazgo anterior del mismo indicador, no se repite.
  const cubiertos = new Set([datos.vencidas.length && "vencidas", datos.alertas.length && "alertas"].filter(Boolean));
  datos.diagnostico.hallazgos.forEach((hallazgo) => {
    const clave = `${hallazgo.tipo}:${hallazgo.indicadorId}`;
    if (cubiertos.has(hallazgo.indicadorId) || cubiertos.has(clave)) return;
    cubiertos.add(clave);
    lista.push({
      nivel: hallazgo.tipo === TIPOS_HALLAZGO.RIESGO ? "media" : "oportunidad",
      titulo: hallazgo.titulo,
      detalle: `${hallazgo.evidencia} ${hallazgo.recomendacion}`,
      accion: { texto: "Ver en Knowledge", ruta: "/knowledge" },
    });
  });

  const orden = { alta: 0, media: 1, oportunidad: 2 };
  return lista.sort((a, b) => orden[a.nivel] - orden[b.nivel]);
}

/** Estado general para el encabezado del asesor. */
export function estadoGeneral(lista) {
  if (lista.some((item) => item.nivel === "alta")) return { clase: "critico", texto: "Requiere atención hoy" };
  if (lista.some((item) => item.nivel === "media")) return { clase: "atencion", texto: "Hay asuntos en seguimiento" };
  return { clase: "", texto: "Operación al día" };
}

/* ---------------------------------------------------------
 * Consultas
 * --------------------------------------------------------- */

export const SUGERENCIAS = [
  "¿Qué animales requieren atención?",
  "¿Qué vacunas están pendientes?",
  "¿Cuál es la producción promedio?",
  "¿Cómo va la operación?",
  "¿Qué tareas están vencidas?",
  "¿Qué alertas están abiertas?",
  "¿Cómo van los objetivos?",
  "¿Quién tiene más tareas pendientes?",
  "¿Cómo está el peso del hato?",
  "¿Qué se registró esta semana?",
  "¿Cómo está el inventario?",
];

// El orden importa: "vacunas vencidas" es de vacunas, no de tareas.
const INTENCIONES = [
  { id: "atencion", claves: ["atencion", "requier", "cuidado", "enferm", "problema"] },
  { id: "vacunas", claves: ["vacun", "aftosa", "brucel", "sanitari"] },
  { id: "produccion", claves: ["produccion", "leche", "litro", "ordeno"] },
  { id: "vencidas", claves: ["vencid", "atrasad", "retras"] },
  { id: "alertas", claves: ["alerta", "novedad", "incidente", "emergencia"] },
  { id: "objetivos", claves: ["objetivo", "meta", "estrateg", "riesgo", "oportunidad"] },
  { id: "recursos", claves: ["quien", "recurso", "operario", "carga", "responsable", "personal"] },
  { id: "peso", claves: ["peso", "kilo", "kg", "engorde"] },
  { id: "capturas", claves: ["registr", "captur", "formulario", "semana", "hoy"] },
  { id: "inventario", claves: ["inventario", "animal", "hato", "activo", "ganado", "raza"] },
  { id: "tareas", claves: ["tarea", "pendiente", "planific", "cumplimiento"] },
];

export function detectarIntencion(pregunta) {
  const texto = normalizar(pregunta);
  return INTENCIONES.find((intencion) => intencion.claves.some((clave) => texto.includes(clave)))?.id ?? "resumen";
}

const fechaCorta = (texto) => formatearFecha(texto, { day: "numeric", month: "short", year: "numeric" });
const litros = (valor) => `${valor.toLocaleString("es-CO", { maximumFractionDigits: 1 })} L`;

/** Motivos por los que cada animal necesita atención, con el más urgente primero. */
export function animalesEnAtencion(d) {
  const motivos = new Map();
  const agregar = (activo, motivo) => {
    if (!activo) return;
    motivos.set(activo.id, { activo, motivos: [...(motivos.get(activo.id)?.motivos ?? []), motivo] });
  };
  d.alertas.forEach((alerta) => agregar(d.animales.find((a) => a.id === (alerta.activoId ?? alerta.activo?.id)), `alerta ${alerta.prioridad.toLowerCase()}: ${alerta.titulo}`));
  d.animales.filter((a) => a.estadoSanitario && a.estadoSanitario !== "Sano").forEach((a) => agregar(a, `estado sanitario ${a.estadoSanitario.toLowerCase()}`));
  d.animales.filter((a) => Number(a.peso) > 0 && Number(a.peso) < UMBRAL_BAJO_PESO).forEach((a) => agregar(a, `bajo peso (${a.peso} kg)`));
  estadoVacunas(d.animales, { hoy: d.ahora, respuestas: d.capturas }).filter((v) => v.vencida).forEach((v) => agregar(v.activo, `vacuna ${v.vacuna} vencida desde ${fechaCorta(v.vence)}`));
  produccionPromedio(d.animales, { respuestas: d.capturas })?.porAnimal
    .filter((item) => item.promedio < UMBRAL_PRODUCCION_BAJA)
    .forEach((item) => agregar(item.activo, `producción baja (${litros(item.promedio)}/día)`));
  return [...motivos.values()].sort((a, b) => b.motivos.length - a.motivos.length || String(a.activo.codigo).localeCompare(String(b.activo.codigo)));
}

const respuestas = {
  atencion: (d) => {
    const lista = animalesEnAtencion(d);
    return {
      titulo: lista.length ? `${plural(lista.length, "animal requiere", "animales requieren")} atención` : "Ningún animal requiere atención",
      texto: lista.length
        ? `Según las alertas, el estado sanitario, el peso (menos de ${UMBRAL_BAJO_PESO} kg), las vacunas y la producción:`
        : "No hay alertas, vacunas vencidas, bajo peso ni producción baja en los animales vigentes.",
      items: [
        ...lista.slice(0, 8).map(({ activo, motivos }) => `${activo.codigo} · ${activo.nombre}: ${motivos.join("; ")}`),
        ...(lista.length > 8 ? [`Y ${plural(lista.length - 8, "animal más", "animales más")}.`] : []),
      ],
      accion: { texto: "Crear tarea", ruta: "/planificacion" },
    };
  },
  vacunas: (d) => {
    const estado = estadoVacunas(d.animales, { hoy: d.ahora, respuestas: d.capturas });
    const vencidas = estado.filter((v) => v.vencida);
    const proximas = estado.filter((v) => !v.vencida && v.diasParaVencer <= 30);
    const sinVacuna = d.animales.filter((a) => !estado.some((v) => v.activoId === a.id));
    const resumen = (lista) => [...new Set(lista.map((v) => v.vacuna))].map((vacuna) => {
      const deLaVacuna = lista.filter((v) => v.vacuna === vacuna);
      const desde = deLaVacuna.reduce((primera, v) => (v.vence < primera ? v.vence : primera), deLaVacuna[0].vence);
      return { vacuna, total: deLaVacuna.length, desde, ultima: deLaVacuna.reduce((u, v) => (v.fecha > u ? v.fecha : u), "") };
    });
    const items = [
      ...resumen(vencidas).map((r) => `${r.vacuna}: ${plural(r.total, "animal", "animales")} con la dosis vencida desde ${fechaCorta(r.desde)} (última aplicación ${fechaCorta(r.ultima)})`),
      ...resumen(proximas).map((r) => `${r.vacuna}: ${plural(r.total, "animal", "animales")} con dosis por vencer el ${fechaCorta(r.desde)}`),
      ...(sinVacuna.length ? [`${plural(sinVacuna.length, "animal", "animales")} sin vacunas registradas`] : []),
    ];
    return {
      titulo: vencidas.length ? `${plural(new Set(vencidas.map((v) => v.activoId)).size, "animal tiene", "animales tienen")} vacunas pendientes` : "No hay vacunas pendientes",
      texto: items.length ? "Plan sanitario frente a la vigencia de cada vacuna:" : "Todas las vacunas registradas están vigentes.",
      items,
      accion: { texto: "Programar vacunación", ruta: "/planificacion" },
    };
  },
  produccion: (d) => {
    const produccion = produccionPromedio(d.animales, { respuestas: d.capturas });
    if (!produccion) return { titulo: "Producción promedio", texto: "No hay registros de producción de leche. Registre los litros con un formulario de ordeño.", items: [], accion: { texto: "Ver formularios", ruta: "/field-engine/templates" } };
    const { porAnimal } = produccion;
    const mayores = [...porAnimal].reverse().slice(0, 3);
    return {
      titulo: `Producción promedio: ${litros(produccion.promedio)} por animal al día`,
      texto: `${plural(porAnimal.length, "animal", "animales")} en ordeño, ${plural(produccion.registros, "registro", "registros")} del ${fechaCorta(produccion.desde)} al ${fechaCorta(produccion.hasta)}.`,
      items: [
        `Mayor producción: ${mayores.map((item) => `${item.activo.nombre} (${litros(item.promedio)})`).join(", ")}`,
        `Menor producción: ${porAnimal.slice(0, 3).map((item) => `${item.activo.nombre} (${litros(item.promedio)})`).join(", ")}`,
        `Por debajo de ${UMBRAL_PRODUCCION_BAJA} L/día: ${porAnimal.filter((item) => item.promedio < UMBRAL_PRODUCCION_BAJA).length}`,
      ],
      accion: { texto: "Ver en Knowledge", ruta: "/knowledge" },
    };
  },
  resumen: (d) => {
    const seguimiento = indicadoresSeguimiento(d.tareas);
    const { resumen } = d.diagnostico;
    return {
      titulo: "Resumen de la operación",
      texto: `${d.finca ?? "Todas las fincas"}: ${plural(d.animales.length, "animal vigente", "animales vigentes")}, ${plural(seguimiento.total, "tarea en seguimiento", "tareas en seguimiento")} con ${seguimiento.cumplimiento} % de cumplimiento, ${plural(d.vencidas.length, "vencida", "vencidas")} y ${plural(d.alertas.length, "alerta abierta", "alertas abiertas")}.`,
      items: [
        `Objetivos: ${resumen.cumplidos} cumplidos, ${resumen.enCurso} en curso y ${resumen.enRiesgo} en riesgo.`,
        `Hallazgos: ${plural(resumen.riesgos, "riesgo", "riesgos")} y ${plural(resumen.oportunidades, "oportunidad", "oportunidades")}.`,
        `Capturas de los últimos 7 días: ${d.capturas.filter((c) => d.ahora - new Date(c.createdAt) <= 7 * DIA).length}.`,
      ],
      accion: { texto: "Abrir Dashboard táctico", ruta: "/" },
    };
  },
  vencidas: (d) => ({
    titulo: d.vencidas.length ? `${plural(d.vencidas.length, "tarea vencida", "tareas vencidas")}` : "No hay tareas vencidas",
    texto: d.vencidas.length ? "Pasaron su fecha final sin completarse:" : "Todas las tareas abiertas están dentro de su plazo.",
    items: d.vencidas.slice(0, 8).map((t) => `${t.codigo} · ${t.nombre} — ${t.recursoNombre ?? "sin recurso"}, vencía ${formatearFecha(t.fechaFin)} (${t.avance?.ejecutados ?? 0}/${t.avance?.total ?? 0} activos)`),
    accion: { texto: "Ver en Seguimiento", ruta: "/seguimiento" },
  }),
  alertas: (d) => ({
    titulo: d.alertas.length ? `${plural(d.alertas.length, "alerta abierta", "alertas abiertas")}` : "No hay alertas abiertas",
    texto: d.alertas.length ? "Ordenadas por prioridad:" : "Todas las alertas de campo están gestionadas.",
    items: d.alertas.slice(0, 8).map((a) => `${a.prioridad} · ${a.titulo}${a.fechaGeneracion ? ` (${formatearFecha(a.fechaGeneracion)})` : ""}`),
    accion: { texto: "Gestionar en Planificación", ruta: "/planificacion" },
  }),
  objetivos: (d) => ({
    titulo: "Objetivos estratégicos",
    texto: d.diagnostico.objetivos.length ? "Avance frente a la meta con los datos actuales:" : "Aún no hay objetivos definidos.",
    items: d.diagnostico.objetivos.map((o) => `${o.nombre}: ${o.estado}${o.avance === null ? "" : ` (${o.avance} %)`}${o.estado === ESTADOS_OBJETIVO.SIN_DATOS ? " — faltan registros para medirlo" : ""}`),
    accion: { texto: "Ver en Knowledge", ruta: "/knowledge" },
  }),
  recursos: (d) => {
    const recursos = cumplimientoPorRecurso(d.tareas).sort((a, b) => (b.pendientes + b.enCurso) - (a.pendientes + a.enCurso));
    return {
      titulo: "Carga por recurso",
      texto: recursos.length ? "Tareas abiertas y cumplimiento de cada responsable:" : "No hay tareas asignadas.",
      items: recursos.slice(0, 8).map((r) => `${r.recurso}: ${plural(r.pendientes + r.enCurso, "abierta", "abiertas")}, ${plural(r.vencidas, "vencida", "vencidas")}, ${r.cumplimiento} % de cumplimiento`),
      accion: { texto: "Ver en Seguimiento", ruta: "/seguimiento" },
    };
  },
  peso: (d) => {
    const conPeso = d.animales.filter((a) => Number(a.peso) > 0).sort((a, b) => Number(a.peso) - Number(b.peso));
    if (!conPeso.length) return { titulo: "Peso del hato", texto: "No hay animales con peso registrado. Programe una tarea de pesaje.", items: [], accion: { texto: "Crear tarea", ruta: "/planificacion" } };
    const promedio = Math.round(conPeso.reduce((s, a) => s + Number(a.peso), 0) / conPeso.length);
    return {
      titulo: `Peso promedio: ${promedio} kg`,
      texto: `${plural(conPeso.length, "animal", "animales")} con peso de ${d.animales.length} vigentes. Los de menor peso:`,
      items: conPeso.slice(0, 5).map((a) => `${a.codigo} · ${a.nombre}: ${a.peso} kg`),
      accion: { texto: "Ver inventario", ruta: "/inventario" },
    };
  },
  capturas: (d) => {
    const semana = d.capturas.filter((c) => d.ahora - new Date(c.createdAt) <= 7 * DIA);
    const porFormulario = semana.reduce((mapa, c) => mapa.set(c.templateName, (mapa.get(c.templateName) ?? 0) + 1), new Map());
    return {
      titulo: `${plural(semana.length, "registro", "registros")} en los últimos 7 días`,
      texto: semana.length ? "Por formulario:" : "No se han registrado capturas esta semana.",
      items: [...porFormulario].sort((a, b) => b[1] - a[1]).map(([nombre, total]) => `${nombre}: ${total}`),
      accion: { texto: "Descargar reporte de capturas", ruta: "/reportes" },
    };
  },
  inventario: (d) => {
    const porTipo = d.activos.filter((a) => a.estado !== "Inactivo").reduce((mapa, a) => mapa.set(a.tipo || a.dominio, (mapa.get(a.tipo || a.dominio) ?? 0) + 1), new Map());
    return {
      titulo: `${plural(d.activos.filter((a) => a.estado !== "Inactivo").length, "activo vigente", "activos vigentes")}`,
      texto: `${d.animales.filter((a) => a.sexo === "Hembra").length} hembras y ${d.animales.filter((a) => a.sexo === "Macho").length} machos. Por tipo:`,
      items: [...porTipo].sort((a, b) => b[1] - a[1]).map(([tipo, total]) => `${tipo}: ${total}`),
      accion: { texto: "Ver inventario", ruta: "/inventario" },
    };
  },
  tareas: (d) => {
    const s = indicadoresSeguimiento(d.tareas);
    return {
      titulo: `Cumplimiento: ${s.cumplimiento} %`,
      texto: `${s.completadas} de ${s.total} tareas completadas.`,
      items: [`Pendientes: ${s.pendientes}`, `En curso: ${s.enCurso}`, `Vencidas: ${s.vencidas}`, `Críticas abiertas: ${s.criticas}`, `Cobertura de activos: ${s.cobertura} %`],
      accion: { texto: "Ver en Seguimiento", ruta: "/seguimiento" },
    };
  },
};

/** Responde una consulta con los datos actuales. */
export function responder(pregunta, datos = datosDelAsesor()) {
  const intencion = detectarIntencion(pregunta);
  return { pregunta: String(pregunta).trim(), intencion, fecha: new Date().toISOString(), ...respuestas[intencion](datos) };
}
