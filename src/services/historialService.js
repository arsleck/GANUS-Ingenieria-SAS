/**
 * ---------------------------------------------------------
 * Servicio: historialService
 * Módulo: Knowledge / Advisory (fase 2)
 *
 * Historial sanitario y productivo de los animales: une el
 * historial del dataset de pruebas (vacunas, desparasitaciones,
 * producción de leche) con lo que se registra en campo con los
 * formularios. Alimenta los indicadores de vacunas vencidas y
 * producción promedio, y las respuestas del asesor.
 * ---------------------------------------------------------
 */

import { actividadesDataset, produccionLecheDataset } from "../data/historialDataset";
import { getFieldEngineResponses } from "./fieldEngineResponseService";

const DIA = 24 * 60 * 60 * 1000;

/**
 * Días que protege cada vacuna antes de requerir la siguiente dosis.
 * Aftosa: dos ciclos al año. Las demás, refuerzo anual.
 */
export const VIGENCIA_VACUNA = { Aftosa: 180, Brucelosis: 365 };
const VIGENCIA_POR_DEFECTO = 365;

/** Producción diaria por debajo de la cual un animal se considera de baja producción. */
export const UMBRAL_PRODUCCION_BAJA = 10;
/** Peso por debajo del cual un animal se considera de bajo peso (regla R001 del dataset). */
export const UMBRAL_BAJO_PESO = 380;

const idActivo = (referencia) => (referencia && typeof referencia === "object" ? referencia.id : referencia);
const dia = (valor) => String(valor ?? "").slice(0, 10);
const fechaLocal = (texto) => new Date(`${dia(texto)}T00:00:00`);
const sumarDias = (texto, dias) => {
  const fecha = fechaLocal(texto);
  fecha.setDate(fecha.getDate() + dias);
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
};

/** Vacunas aplicadas: historial del dataset y formularios de vacunación. */
export function vacunasAplicadas(respuestas = getFieldEngineResponses()) {
  const delDataset = actividadesDataset
    .filter((actividad) => actividad.vacuna && actividad.estado === "EJECUTADA")
    .map((actividad) => ({ activoId: actividad.activoId, vacuna: actividad.vacuna, fecha: actividad.fecha, proxima: "", origen: "Dataset" }));
  const deCampo = respuestas
    .filter((respuesta) => /vacun/i.test(respuesta.templateName ?? "") && respuesta.values?.vacuna)
    .map((respuesta) => ({
      activoId: idActivo(respuesta.context?.primaryAsset),
      vacuna: String(respuesta.values.vacuna),
      fecha: dia(respuesta.values.fecha || respuesta.createdAt),
      proxima: dia(respuesta.values.proxima_dosis),
      origen: "Campo",
    }))
    .filter((registro) => registro.activoId && registro.fecha);
  return [...delDataset, ...deCampo];
}

/**
 * Estado de cada vacuna de cada animal: última aplicación y fecha en
 * que vence (la próxima dosis registrada o la vigencia de la vacuna).
 */
export function estadoVacunas(animales, { hoy = new Date(), respuestas } = {}) {
  const ids = new Set(animales.map((animal) => animal.id));
  const ultimas = new Map();
  vacunasAplicadas(respuestas)
    .filter((registro) => ids.has(registro.activoId))
    .forEach((registro) => {
      const clave = `${registro.activoId}|${registro.vacuna}`;
      if (!ultimas.has(clave) || ultimas.get(clave).fecha < registro.fecha) ultimas.set(clave, registro);
    });
  const porId = new Map(animales.map((animal) => [animal.id, animal]));
  return [...ultimas.values()].map((registro) => {
    const vence = registro.proxima || sumarDias(registro.fecha, VIGENCIA_VACUNA[registro.vacuna] ?? VIGENCIA_POR_DEFECTO);
    const dias = Math.round((fechaLocal(vence) - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / DIA);
    return { ...registro, activo: porId.get(registro.activoId), vence, vencida: dias < 0, diasParaVencer: dias };
  });
}

/** Vacunas cuya vigencia ya terminó, de la más antigua a la más reciente. */
export const vacunasVencidas = (animales, opciones) =>
  estadoVacunas(animales, opciones).filter((item) => item.vencida).sort((a, b) => a.vence.localeCompare(b.vence));

/** Registros de litros: dataset y formularios con un campo de leche o litros. */
export function registrosDeLeche(respuestas = getFieldEngineResponses()) {
  const deCampo = respuestas.flatMap((respuesta) => {
    const activoId = idActivo(respuesta.context?.primaryAsset);
    return Object.entries(respuesta.values ?? {})
      .filter(([clave]) => /leche|litros|ordeno|ordeño/i.test(clave))
      .map(([, valor]) => ({ fecha: dia(respuesta.values?.fecha || respuesta.createdAt), activoId, litros: Number(valor) }))
      .filter((registro) => registro.litros > 0 && registro.fecha);
  });
  return [...produccionLecheDataset, ...deCampo];
}

/**
 * Producción promedio (litros por animal y día) en los 30 días que
 * terminan en el último registro, y el promedio de cada animal.
 */
export function produccionPromedio(animales, { respuestas, dias = 30 } = {}) {
  const ids = new Set(animales.map((animal) => animal.id));
  const registros = registrosDeLeche(respuestas).filter((registro) => !registro.activoId || ids.has(registro.activoId));
  if (!registros.length) return null;
  const hasta = registros.reduce((ultimo, registro) => (registro.fecha > ultimo ? registro.fecha : ultimo), "");
  const desde = sumarDias(hasta, -(dias - 1));
  const periodo = registros.filter((registro) => registro.fecha >= desde && registro.fecha <= hasta);
  const porAnimal = new Map();
  periodo.filter((registro) => registro.activoId).forEach((registro) => {
    const actual = porAnimal.get(registro.activoId) ?? { suma: 0, registros: 0 };
    porAnimal.set(registro.activoId, { suma: actual.suma + registro.litros, registros: actual.registros + 1 });
  });
  const porId = new Map(animales.map((animal) => [animal.id, animal]));
  return {
    promedio: periodo.reduce((suma, registro) => suma + registro.litros, 0) / periodo.length,
    registros: periodo.length,
    desde: periodo.reduce((primero, registro) => (registro.fecha < primero ? registro.fecha : primero), hasta),
    hasta,
    porAnimal: [...porAnimal]
      .map(([activoId, { suma, registros: total }]) => ({ activo: porId.get(activoId), promedio: suma / total }))
      .filter((item) => item.activo)
      .sort((a, b) => a.promedio - b.promedio),
  };
}
