/**
 * ---------------------------------------------------------
 * Servicio: estrategiaService
 * Módulo: Knowledge (fase 2) · Dashboard estratégico
 *
 * Capa estratégica sobre los indicadores del negocio que se
 * definen en el onboarding (DT-01):
 *
 * - Objetivos estratégicos: una meta con fecha para un
 *   indicador. Se evalúan con el valor real del indicador.
 * - Reglas de negocio: una condición sobre un indicador
 *   ("vencidas > 3") que, al cumplirse, produce un riesgo o una
 *   oportunidad con su recomendación.
 *
 * El diagnóstico reúne ambos y alimenta Knowledge, Advisory y
 * Reportes. Objetivos y reglas se sincronizan entre dispositivos.
 * ---------------------------------------------------------
 */

import { CATALOGO_INDICADORES, calcularCatalogoIndicadores, formatearValorIndicador } from "./indicadoresNegocioService";

const CLAVE_OBJETIVOS = "ganus_objetivos_estrategicos";
const CLAVE_REGLAS = "ganus_reglas_negocio";
export const EVENTO_ESTRATEGIA = "ganus-estrategia-updated";

export const OPERADORES = [
  { id: ">", nombre: "mayor que" },
  { id: ">=", nombre: "mayor o igual a" },
  { id: "<", nombre: "menor que" },
  { id: "<=", nombre: "menor o igual a" },
];

export const TIPOS_HALLAZGO = { RIESGO: "Riesgo", OPORTUNIDAD: "Oportunidad" };

export const ESTADOS_OBJETIVO = {
  CUMPLIDO: "Cumplido",
  EN_CURSO: "En curso",
  EN_RIESGO: "En riesgo",
  VENCIDO: "Vencido",
  SIN_DATOS: "Sin datos",
};

const finDeAno = () => `${new Date().getFullYear()}-12-31`;

/** Objetivos con los que arranca un cliente nuevo; se pueden editar o eliminar. */
const objetivosIniciales = () => [
  { id: "OBJ-0001", nombre: "Cumplir las tareas planificadas", indicadorId: "cumplimiento", meta: 90, fechaLimite: finDeAno(), responsable: "Administrador", activo: true },
  { id: "OBJ-0002", nombre: "Mantener la mortalidad bajo control", indicadorId: "mortalidad", meta: 2, fechaLimite: finDeAno(), responsable: "Administrador", activo: true },
  { id: "OBJ-0003", nombre: "Cobertura sanitaria completa", indicadorId: "vacunacion", meta: 95, fechaLimite: finDeAno(), responsable: "Supervisor", activo: true },
  { id: "OBJ-0004", nombre: "Mejorar el peso del hato", indicadorId: "peso", meta: 420, fechaLimite: finDeAno(), responsable: "Supervisor", activo: true },
  { id: "OBJ-0005", nombre: "Producción promedio de 15 litros", indicadorId: "leche", meta: 15, fechaLimite: finDeAno(), responsable: "Supervisor", activo: true },
];

/**
 * Reglas con las que arranca un cliente nuevo. Las cuatro primeras son
 * las reglas de negocio del dataset de pruebas (R001 a R004).
 */
const reglasIniciales = () => [
  { id: "RN-0001", nombre: "R001 · Peso menor a 380 kg", indicadorId: "bajoPeso", operador: ">", umbral: 0, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "Revise la alimentación y la sanidad de los animales bajo peso y programe un pesaje de control.", activa: true },
  { id: "RN-0002", nombre: "R002 · Vacuna vencida", indicadorId: "vacunasVencidas", operador: ">", umbral: 0, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "Cree una tarea masiva de Vacunación para los animales con la dosis vencida.", activa: true },
  { id: "RN-0003", nombre: "R003 · Próximo parto", indicadorId: "partos", operador: ">", umbral: 0, tipo: TIPOS_HALLAZGO.OPORTUNIDAD, recomendacion: "Traslade las gestantes al potrero de maternidad y planifique la atención del parto y el registro de las crías.", activa: true },
  { id: "RN-0004", nombre: "R004 · Producción baja", indicadorId: "produccionBaja", operador: ">", umbral: 0, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "Revise la nutrición y la sanidad de ubre de los animales con baja producción y evalúe su permanencia en ordeño.", activa: true },
  { id: "RN-0005", nombre: "Tareas vencidas acumuladas", indicadorId: "vencidas", operador: ">", umbral: 3, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "Reprograme o reasigne las tareas vencidas en Planificación antes de enviar nuevas tareas a campo.", activa: true },
  { id: "RN-0006", nombre: "Alertas de campo sin gestionar", indicadorId: "alertas", operador: ">", umbral: 5, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "Atienda las alertas abiertas en Planificación y cree reglas de alerta para que las críticas se conviertan solas en tareas.", activa: true },
  { id: "RN-0007", nombre: "Cumplimiento operativo bajo", indicadorId: "cumplimiento", operador: "<", umbral: 70, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "Revise en Seguimiento Operativo qué recursos concentran las tareas pendientes y equilibre la carga.", activa: true },
  { id: "RN-0008", nombre: "Mortalidad elevada", indicadorId: "mortalidad", operador: ">", umbral: 3, tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "Programe una revisión sanitaria del hato y verifique el plan de vacunación.", activa: true },
  { id: "RN-0009", nombre: "Buena tasa de preñez", indicadorId: "prenez", operador: ">=", umbral: 80, tipo: TIPOS_HALLAZGO.OPORTUNIDAD, recomendacion: "Anticipe la planificación de partos y destete, y evalúe ampliar el pie de cría.", activa: true },
];

const leer = (clave, iniciales) => {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(guardado) ? guardado : iniciales();
  } catch {
    return iniciales();
  }
};

const escribir = (clave, lista) => {
  localStorage.setItem(clave, JSON.stringify(lista));
  window.dispatchEvent(new Event(EVENTO_ESTRATEGIA));
};

const siguienteCodigo = (lista, prefijo) => {
  const mayor = lista.reduce((maximo, item) => {
    const numero = Number(String(item.id).replace(`${prefijo}-`, ""));
    return Number.isFinite(numero) ? Math.max(maximo, numero) : maximo;
  }, 0);
  return `${prefijo}-${String(mayor + 1).padStart(4, "0")}`;
};

const indicadorValido = (id) => CATALOGO_INDICADORES.some((indicador) => indicador.id === id);
const numero = (valor) => (valor === "" || valor === null || valor === undefined ? NaN : Number(valor));

/* ---------------------------------------------------------
 * Objetivos estratégicos
 * --------------------------------------------------------- */

export const obtenerObjetivos = () => leer(CLAVE_OBJETIVOS, objetivosIniciales);

export const objetivoNuevo = () => ({ nombre: "", indicadorId: "cumplimiento", meta: "", fechaLimite: finDeAno(), responsable: "", activo: true });

export function guardarObjetivo(datos, id = null) {
  if (!String(datos.nombre ?? "").trim()) throw new Error("Escriba el nombre del objetivo.");
  if (!indicadorValido(datos.indicadorId)) throw new Error("Elija el indicador que mide el objetivo.");
  if (Number.isNaN(numero(datos.meta))) throw new Error("Defina la meta del objetivo.");
  const objetivos = obtenerObjetivos();
  const objetivo = {
    nombre: String(datos.nombre).trim(),
    indicadorId: datos.indicadorId,
    meta: numero(datos.meta),
    fechaLimite: datos.fechaLimite || "",
    responsable: String(datos.responsable ?? "").trim(),
    activo: datos.activo !== false,
  };
  const lista = id
    ? objetivos.map((actual) => (actual.id === id ? { ...actual, ...objetivo } : actual))
    : [...objetivos, { id: siguienteCodigo(objetivos, "OBJ"), ...objetivo }];
  escribir(CLAVE_OBJETIVOS, lista);
  return lista;
}

export const eliminarObjetivo = (id) => escribir(CLAVE_OBJETIVOS, obtenerObjetivos().filter((objetivo) => objetivo.id !== id));

/**
 * Avance y estado de un objetivo frente al valor real del indicador.
 * Para indicadores donde lo bueno es bajar (mortalidad, vencidas),
 * el objetivo se cumple al quedar por debajo de la meta.
 */
export function evaluarObjetivo(objetivo, indicador, hoy = new Date()) {
  const valor = indicador?.valor ?? null;
  const meta = Number(objetivo.meta);
  const vencido = objetivo.fechaLimite && new Date(`${objetivo.fechaLimite}T23:59:59`) < hoy;
  if (valor === null || !indicador) {
    return { ...objetivo, indicador, valor: null, avance: null, estado: ESTADOS_OBJETIVO.SIN_DATOS };
  }
  const bajo = indicador.mejor === "bajo";
  const cumplido = bajo ? valor <= meta : valor >= meta;
  let avance;
  if (cumplido) avance = 100;
  else if (bajo) avance = valor > 0 ? (meta / valor) * 100 : 100;
  else avance = meta > 0 ? (valor / meta) * 100 : 0;
  avance = Math.max(0, Math.min(100, Math.round(avance)));

  let estado = ESTADOS_OBJETIVO.EN_RIESGO;
  if (cumplido) estado = ESTADOS_OBJETIVO.CUMPLIDO;
  else if (vencido) estado = ESTADOS_OBJETIVO.VENCIDO;
  else if (avance >= 80) estado = ESTADOS_OBJETIVO.EN_CURSO;

  return { ...objetivo, indicador, valor, avance, estado };
}

/* ---------------------------------------------------------
 * Reglas de negocio
 * --------------------------------------------------------- */

export const obtenerReglasNegocio = () => leer(CLAVE_REGLAS, reglasIniciales);

export const reglaNegocioNueva = () => ({ nombre: "", indicadorId: "vencidas", operador: ">", umbral: "", tipo: TIPOS_HALLAZGO.RIESGO, recomendacion: "", activa: true });

export function guardarReglaNegocio(datos, id = null) {
  if (!String(datos.nombre ?? "").trim()) throw new Error("Escriba el nombre de la regla.");
  if (!indicadorValido(datos.indicadorId)) throw new Error("Elija el indicador que evalúa la regla.");
  if (!OPERADORES.some((operador) => operador.id === datos.operador)) throw new Error("Elija la condición de la regla.");
  if (Number.isNaN(numero(datos.umbral))) throw new Error("Defina el valor de comparación.");
  if (!Object.values(TIPOS_HALLAZGO).includes(datos.tipo)) throw new Error("Indique si la regla detecta un riesgo o una oportunidad.");
  if (!String(datos.recomendacion ?? "").trim()) throw new Error("Escriba la recomendación que dará la regla.");
  const reglas = obtenerReglasNegocio();
  const regla = {
    nombre: String(datos.nombre).trim(),
    indicadorId: datos.indicadorId,
    operador: datos.operador,
    umbral: numero(datos.umbral),
    tipo: datos.tipo,
    recomendacion: String(datos.recomendacion).trim(),
    activa: datos.activa !== false,
  };
  const lista = id
    ? reglas.map((actual) => (actual.id === id ? { ...actual, ...regla } : actual))
    : [...reglas, { id: siguienteCodigo(reglas, "RN"), ...regla }];
  escribir(CLAVE_REGLAS, lista);
  return lista;
}

export const eliminarReglaNegocio = (id) => escribir(CLAVE_REGLAS, obtenerReglasNegocio().filter((regla) => regla.id !== id));

export function cambiarEstadoReglaNegocio(id, activa) {
  escribir(CLAVE_REGLAS, obtenerReglasNegocio().map((regla) => (regla.id === id ? { ...regla, activa } : regla)));
}

const comparar = (valor, operador, umbral) => ({
  ">": valor > umbral,
  ">=": valor >= umbral,
  "<": valor < umbral,
  "<=": valor <= umbral,
}[operador] ?? false);

export const describirCondicion = (regla, indicador) =>
  `${indicador?.nombre ?? regla.indicadorId} ${OPERADORES.find((o) => o.id === regla.operador)?.nombre ?? regla.operador} ${formatearValorIndicador(regla.indicadorId, regla.umbral)} ${indicador?.unidad ?? ""}`.trim();

/** La regla se cumple con el valor actual del indicador. */
export function evaluarRegla(regla, indicador) {
  if (!regla.activa || !indicador || indicador.valor === null) return false;
  return comparar(indicador.valor, regla.operador, Number(regla.umbral));
}

/* ---------------------------------------------------------
 * Diagnóstico
 * --------------------------------------------------------- */

const SINGULAR = { animales: "animal", hembras: "hembra", tareas: "tarea", alertas: "alerta", registros: "registro", crías: "cría" };

/** "1 animal", "30 animales", "54 %". */
const valorConUnidad = (indicador) =>
  `${indicador.texto} ${indicador.valor === 1 ? SINGULAR[indicador.unidad] ?? indicador.unidad : indicador.unidad}`;

const PESO_TIPO = { [TIPOS_HALLAZGO.RIESGO]: 0, [TIPOS_HALLAZGO.OPORTUNIDAD]: 1 };

/**
 * Evalúa objetivos y reglas con los indicadores actuales de la finca
 * de trabajo. Devuelve los hallazgos ordenados: primero riesgos.
 */
export function diagnosticoEstrategico({ indicadores = calcularCatalogoIndicadores(), objetivos = obtenerObjetivos(), reglas = obtenerReglasNegocio(), hoy = new Date() } = {}) {
  const porId = Object.fromEntries(indicadores.map((indicador) => [indicador.id, indicador]));
  const evaluados = objetivos.filter((objetivo) => objetivo.activo !== false).map((objetivo) => evaluarObjetivo(objetivo, porId[objetivo.indicadorId], hoy));

  const deReglas = reglas
    .filter((regla) => evaluarRegla(regla, porId[regla.indicadorId]))
    .map((regla) => {
      const indicador = porId[regla.indicadorId];
      return {
        id: `regla-${regla.id}`,
        origen: "Regla de negocio",
        tipo: regla.tipo,
        titulo: regla.nombre,
        evidencia: `${indicador.nombre}: ${valorConUnidad(indicador)}${indicador.detalle ? ` (${indicador.detalle})` : ""}. Condición: ${describirCondicion(regla, indicador)}.`,
        recomendacion: regla.recomendacion,
        indicadorId: regla.indicadorId,
      };
    });

  const deObjetivos = evaluados
    .filter((objetivo) => [ESTADOS_OBJETIVO.EN_RIESGO, ESTADOS_OBJETIVO.VENCIDO].includes(objetivo.estado))
    .map((objetivo) => ({
      id: `objetivo-${objetivo.id}`,
      origen: "Objetivo estratégico",
      tipo: TIPOS_HALLAZGO.RIESGO,
      titulo: `${objetivo.estado === ESTADOS_OBJETIVO.VENCIDO ? "Objetivo vencido" : "Objetivo en riesgo"}: ${objetivo.nombre}`,
      evidencia: `${objetivo.indicador.nombre}: ${valorConUnidad(objetivo.indicador)} frente a una meta de ${formatearValorIndicador(objetivo.indicadorId, objetivo.meta)} ${objetivo.indicador.unidad} (avance ${objetivo.avance} %).`,
      recomendacion: objetivo.estado === ESTADOS_OBJETIVO.VENCIDO
        ? "Revise la meta y su fecha límite con el responsable, o redefina el objetivo para el siguiente periodo."
        : `Planifique acciones sobre ${objetivo.indicador.nombre.toLowerCase()} y haga seguimiento semanal con ${objetivo.responsable || "el responsable"}.`,
      indicadorId: objetivo.indicadorId,
    }));

  const deCumplidos = evaluados
    .filter((objetivo) => objetivo.estado === ESTADOS_OBJETIVO.CUMPLIDO)
    .map((objetivo) => ({
      id: `logro-${objetivo.id}`,
      origen: "Objetivo estratégico",
      tipo: TIPOS_HALLAZGO.OPORTUNIDAD,
      titulo: `Objetivo cumplido: ${objetivo.nombre}`,
      evidencia: `${objetivo.indicador.nombre}: ${valorConUnidad(objetivo.indicador)}, meta ${formatearValorIndicador(objetivo.indicadorId, objetivo.meta)} ${objetivo.indicador.unidad}.`,
      recomendacion: "Mantenga la práctica actual y considere una meta más exigente para el siguiente periodo.",
      indicadorId: objetivo.indicadorId,
    }));

  const hallazgos = [...deReglas, ...deObjetivos, ...deCumplidos]
    .sort((a, b) => PESO_TIPO[a.tipo] - PESO_TIPO[b.tipo]);

  const contar = (estado) => evaluados.filter((objetivo) => objetivo.estado === estado).length;
  return {
    indicadores,
    objetivos: evaluados,
    hallazgos,
    resumen: {
      objetivos: evaluados.length,
      cumplidos: contar(ESTADOS_OBJETIVO.CUMPLIDO),
      enCurso: contar(ESTADOS_OBJETIVO.EN_CURSO),
      enRiesgo: contar(ESTADOS_OBJETIVO.EN_RIESGO) + contar(ESTADOS_OBJETIVO.VENCIDO),
      sinDatos: contar(ESTADOS_OBJETIVO.SIN_DATOS),
      riesgos: hallazgos.filter((hallazgo) => hallazgo.tipo === TIPOS_HALLAZGO.RIESGO).length,
      oportunidades: hallazgos.filter((hallazgo) => hallazgo.tipo === TIPOS_HALLAZGO.OPORTUNIDAD).length,
      reglasActivas: reglas.filter((regla) => regla.activa).length,
    },
  };
}
