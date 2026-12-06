/**
 * Fechas de GANUS.
 *
 * Una fecha sin hora (`AAAA-MM-DD`) se interpreta en la zona horaria
 * del dispositivo. `new Date("2026-12-05")` la toma como medianoche UTC
 * y en Colombia (UTC-5) se muestra como el 4 de diciembre.
 */
export function aFecha(valor) {
  if (valor instanceof Date) return valor;
  if (typeof valor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    const [anio, mes, dia] = valor.split("-").map(Number);
    return new Date(anio, mes - 1, dia);
  }
  return new Date(valor);
}

/** Fecha legible en español de Colombia; "-" si no es válida. */
export function formatearFecha(valor, opciones) {
  if (valor === null || valor === undefined || valor === "") return "-";
  const fecha = aFecha(valor);
  return Number.isNaN(fecha.getTime()) ? "-" : fecha.toLocaleDateString("es-CO", opciones);
}
