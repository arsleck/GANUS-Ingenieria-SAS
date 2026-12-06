/**
 * ---------------------------------------------------------
 * Servicio: indicadoresNegocioService
 * Módulo: Onboarding / Dashboard
 *
 * Indicadores del negocio. En el onboarding el administrador
 * elige qué indicadores sigue su operación y, si quiere, una
 * meta para cada uno. El Dashboard muestra solo esos, con un
 * semáforo frente a la meta.
 *
 * Cada indicador se calcula con los datos que ya registra la
 * plataforma (inventario, capturas de formularios, tareas y
 * alertas) de la finca de trabajo seleccionada.
 * ---------------------------------------------------------
 */

import { obtenerActivos } from "./activosService";
import { obtenerAlertasPendientes } from "./alertasService";
import { obtenerFincaContexto } from "./contextoService";
import { getFieldEngineResponses } from "./fieldEngineResponseService";
import { obtenerTareasPlanificadas } from "./planificacionService";
import { indicadoresSeguimiento, tareasEnSeguimiento } from "./seguimientoService";

const CLAVE = "ganus_indicadores_negocio";
export const EVENTO_INDICADORES = "ganus-indicadores-updated";

const DIA = 24 * 60 * 60 * 1000;
const formato = (valor, decimales = 0) => Number(valor).toLocaleString("es-CO", { maximumFractionDigits: decimales, minimumFractionDigits: decimales });
const idActivo = (referencia) => (referencia && typeof referencia === "object" ? referencia.id : referencia);

/** Datos de la finca de trabajo que comparten todos los cálculos. */
function contextoDeCalculo() {
  const finca = obtenerFincaContexto();
  const activos = obtenerActivos().filter((activo) => !finca || activo.finca === finca);
  const animales = activos.filter((activo) => activo.dominio === "Biológico");
  const idsFinca = new Set(activos.map((activo) => activo.id));
  const respuestas = getFieldEngineResponses().filter((respuesta) => {
    const activo = idActivo(respuesta.context?.primaryAsset);
    return !finca || !activo || idsFinca.has(activo) || respuesta.context?.farm === finca;
  });
  const recientes = (dias, patron) => respuestas.filter((respuesta) =>
    Date.now() - new Date(respuesta.createdAt).getTime() <= dias * DIA && (!patron || patron.test(respuesta.templateName ?? "")));
  const tareas = tareasEnSeguimiento(obtenerTareasPlanificadas().filter((tarea) => !finca || tarea.finca === finca));
  return { finca, animales, vigentes: animales.filter((activo) => activo.estado !== "Inactivo"), recientes, tareas };
}

/**
 * Catálogo de indicadores disponibles. `mejor` indica hacia dónde
 * es bueno que se mueva el valor ("alto" o "bajo") para el semáforo.
 * `calcular` devuelve { valor, detalle } o { valor: null } si aún no
 * hay datos para calcularlo.
 */
export const CATALOGO_INDICADORES = [
  {
    id: "inventario",
    nombre: "Inventario animal",
    categoria: "Inventario",
    unidad: "animales",
    mejor: "alto",
    descripcion: "Animales vigentes en la finca.",
    calcular: ({ vigentes }) => ({ valor: vigentes.length, detalle: `${vigentes.filter((a) => a.sexo === "Hembra").length} hembras · ${vigentes.filter((a) => a.sexo === "Macho").length} machos` }),
  },
  {
    id: "peso",
    nombre: "Peso promedio",
    categoria: "Producción",
    unidad: "kg",
    mejor: "alto",
    descripcion: "Peso promedio de los animales con peso registrado.",
    calcular: ({ vigentes }) => {
      const conPeso = vigentes.filter((activo) => Number(activo.peso) > 0);
      if (!conPeso.length) return { valor: null };
      return { valor: Math.round(conPeso.reduce((suma, activo) => suma + Number(activo.peso), 0) / conPeso.length), detalle: `${conPeso.length} animales con peso registrado` };
    },
  },
  {
    id: "prenez",
    nombre: "Tasa de preñez",
    categoria: "Reproducción",
    unidad: "%",
    mejor: "alto",
    descripcion: "Hembras gestantes sobre hembras con estado reproductivo.",
    calcular: ({ vigentes }) => {
      const hembras = vigentes.filter((activo) => activo.sexo === "Hembra" && activo.estadoReproductivo);
      if (!hembras.length) return { valor: null };
      const gestantes = hembras.filter((activo) => ["Gestante", "Preñada"].includes(activo.estadoReproductivo));
      return { valor: Math.round((gestantes.length / hembras.length) * 100), detalle: `${gestantes.length} gestantes de ${hembras.length} hembras` };
    },
  },
  {
    id: "nacimientos",
    nombre: "Nacimientos (12 meses)",
    categoria: "Reproducción",
    unidad: "crías",
    mejor: "alto",
    descripcion: "Partos registrados con el formulario de Parto en el último año.",
    calcular: ({ recientes }) => {
      const partos = recientes(365, /parto/i);
      return { valor: partos.length, detalle: partos.length ? "Registrados en campo" : "Aún no hay partos registrados" };
    },
  },
  {
    id: "mortalidad",
    nombre: "Mortalidad",
    categoria: "Sanidad",
    unidad: "%",
    mejor: "bajo",
    decimales: 1,
    descripcion: "Bajas por muerte sobre el total de animales.",
    calcular: ({ animales, recientes }) => {
      if (!animales.length) return { valor: null };
      const bajas = animales.filter((activo) => activo.estado === "Inactivo" && /muert|mortal/i.test(activo.motivoBaja ?? "")).length;
      const muertes = Math.max(bajas, recientes(365, /mortalidad/i).length);
      return { valor: (muertes / animales.length) * 100, detalle: `${muertes} muertes de ${animales.length} animales` };
    },
  },
  {
    id: "vacunacion",
    nombre: "Cobertura de vacunación",
    categoria: "Sanidad",
    unidad: "%",
    mejor: "alto",
    descripcion: "Animales vigentes con al menos una vacuna registrada en el último año.",
    calcular: ({ vigentes, recientes }) => {
      if (!vigentes.length) return { valor: null };
      const vacunados = new Set(recientes(365, /vacun/i).map((respuesta) => idActivo(respuesta.context?.primaryAsset)).filter(Boolean));
      const cubiertos = vigentes.filter((activo) => vacunados.has(activo.id)).length;
      return { valor: Math.round((cubiertos / vigentes.length) * 100), detalle: `${cubiertos} de ${vigentes.length} animales vacunados` };
    },
  },
  {
    id: "leche",
    nombre: "Producción de leche",
    categoria: "Producción",
    unidad: "L/día",
    mejor: "alto",
    decimales: 1,
    descripcion: "Promedio diario de litros registrados en formularios de ordeño (últimos 30 días).",
    calcular: ({ recientes }) => {
      const litros = recientes(30)
        .flatMap((respuesta) => Object.entries(respuesta.values ?? {}))
        .filter(([clave]) => /leche|litros|ordeno|ordeño/i.test(clave))
        .map(([, valor]) => Number(valor))
        .filter((valor) => valor > 0);
      if (!litros.length) return { valor: null, detalle: "Cree un formulario de ordeño con un campo de litros para medirlo" };
      return { valor: litros.reduce((suma, valor) => suma + valor, 0) / 30, detalle: `${litros.length} registros de ordeño` };
    },
  },
  {
    id: "capturas",
    nombre: "Capturas en campo",
    categoria: "Operación",
    unidad: "registros",
    mejor: "alto",
    descripcion: "Formularios registrados en los últimos 30 días.",
    calcular: ({ recientes }) => ({ valor: recientes(30).length, detalle: "Últimos 30 días" }),
  },
  {
    id: "cumplimiento",
    nombre: "Cumplimiento de tareas",
    categoria: "Operación",
    unidad: "%",
    mejor: "alto",
    descripcion: "Tareas ejecutadas sobre el total de tareas enviadas a campo.",
    calcular: ({ tareas }) => {
      if (!tareas.length) return { valor: null };
      const datos = indicadoresSeguimiento(tareas);
      return { valor: datos.cumplimiento, detalle: `${datos.completadas} de ${datos.total} tareas` };
    },
  },
  {
    id: "vencidas",
    nombre: "Tareas vencidas",
    categoria: "Operación",
    unidad: "tareas",
    mejor: "bajo",
    descripcion: "Tareas que pasaron su fecha final sin completarse.",
    calcular: ({ tareas }) => ({ valor: tareas.filter((tarea) => tarea.vencida).length, detalle: `${tareas.length} tareas en seguimiento` }),
  },
  {
    id: "alertas",
    nombre: "Alertas abiertas",
    categoria: "Operación",
    unidad: "alertas",
    mejor: "bajo",
    descripcion: "Alertas de campo pendientes de gestionar.",
    calcular: ({ finca }) => {
      const pendientes = obtenerAlertasPendientes().filter((alerta) => !finca || !alerta.finca || alerta.finca === finca);
      return { valor: pendientes.length, detalle: `${pendientes.filter((a) => a.prioridad === "Crítica").length} críticas` };
    },
  },
];

/** Selección sugerida para empezar: la que el Dashboard mostraba antes. */
export const SELECCION_SUGERIDA = ["capturas", "peso", "prenez", "mortalidad"];

/** Configuración guardada, o null si el onboarding aún no la definió. */
export function obtenerConfiguracionIndicadores() {
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE));
    return guardada && Array.isArray(guardada.seleccion) ? guardada : null;
  } catch {
    return null;
  }
}

export const indicadoresConfigurados = () => obtenerConfiguracionIndicadores() !== null;

/**
 * Guarda los indicadores elegidos (en orden) y sus metas.
 * `metas` es un objeto { idIndicador: número }.
 */
export function guardarConfiguracionIndicadores(seleccion, metas = {}) {
  const validos = seleccion.filter((id) => CATALOGO_INDICADORES.some((indicador) => indicador.id === id));
  if (!validos.length) throw new Error("Seleccione al menos un indicador.");
  const limpias = Object.fromEntries(Object.entries(metas)
    .filter(([id, meta]) => validos.includes(id) && meta !== "" && meta !== null && !Number.isNaN(Number(meta)))
    .map(([id, meta]) => [id, Number(meta)]));
  const configuracion = { seleccion: validos, metas: limpias, actualizado: new Date().toISOString() };
  localStorage.setItem(CLAVE, JSON.stringify(configuracion));
  window.dispatchEvent(new Event(EVENTO_INDICADORES));
  return configuracion;
}

/** Estado frente a la meta: "ok", "alerta" o null si no hay meta. */
function estadoFrenteAMeta(indicador, valor, meta) {
  if (meta === undefined || valor === null) return null;
  return (indicador.mejor === "bajo" ? valor <= meta : valor >= meta) ? "ok" : "alerta";
}

/** Indicadores elegidos, calculados para la finca de trabajo. */
export function calcularIndicadoresNegocio() {
  const configuracion = obtenerConfiguracionIndicadores() ?? { seleccion: SELECCION_SUGERIDA, metas: {} };
  return calcularLista(configuracion.seleccion, configuracion.metas);
}

/**
 * Todo el catálogo calculado para la finca de trabajo, con las metas
 * del onboarding. Lo usan el tablero estratégico, el asesor y los
 * reportes. `enDashboard` marca los elegidos en el onboarding.
 */
export function calcularCatalogoIndicadores() {
  const configuracion = obtenerConfiguracionIndicadores() ?? { seleccion: SELECCION_SUGERIDA, metas: {} };
  return calcularLista(CATALOGO_INDICADORES.map((indicador) => indicador.id), configuracion.metas)
    .map((indicador) => ({ ...indicador, enDashboard: configuracion.seleccion.includes(indicador.id) }));
}

/** Texto de un valor con el formato del indicador (decimales y separadores). */
export function formatearValorIndicador(id, valor) {
  const indicador = CATALOGO_INDICADORES.find((item) => item.id === id);
  if (valor === null || valor === undefined || Number.isNaN(Number(valor))) return "—";
  return formato(Number(valor), indicador?.decimales ?? 0);
}

function calcularLista(ids, metas = {}) {
  const contexto = contextoDeCalculo();
  return ids
    .map((id) => CATALOGO_INDICADORES.find((indicador) => indicador.id === id))
    .filter(Boolean)
    .map((indicador) => {
      const { valor = null, detalle = "" } = indicador.calcular(contexto) ?? {};
      const meta = metas?.[indicador.id];
      return {
        id: indicador.id,
        nombre: indicador.nombre,
        descripcion: indicador.descripcion,
        mejor: indicador.mejor,
        categoria: indicador.categoria,
        unidad: indicador.unidad,
        valor,
        texto: valor === null ? "—" : formato(valor, indicador.decimales ?? 0),
        detalle: valor === null ? detalle || "Sin datos registrados aún" : detalle,
        meta,
        textoMeta: meta === undefined ? "" : `Meta ${indicador.mejor === "bajo" ? "≤" : "≥"} ${formato(meta, indicador.decimales ?? 0)} ${indicador.unidad}`,
        estado: estadoFrenteAMeta(indicador, valor, meta),
      };
    });
}
