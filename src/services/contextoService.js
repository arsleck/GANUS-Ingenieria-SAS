/**
 * ---------------------------------------------------------
 * Servicio: contextoService
 *
 * Contexto organizacional de trabajo del usuario (IN-05).
 * - Un usuario con finca asignada siempre trabaja en ella.
 * - Un usuario sin finca fija (por ejemplo el Administrador
 *   del grupo) elige una finca activa dentro de su alcance y
 *   esa elección se conserva en la sesión.
 * Inventario y Planificación toman la finca de aquí, de modo
 * que no se vuelve a capturar en cada registro.
 * ---------------------------------------------------------
 */

import { obtenerFincas } from "./organizationService";
import { obtenerSesion, guardarSesion } from "./sessionService";

export const EVENTO_CONTEXTO = "contexto-finca-updated";

/** Fincas activas dentro del alcance del usuario. */
export function fincasDisponibles(sesion = obtenerSesion()) {
  const activas = obtenerFincas().filter((finca) => finca.estado !== "Inactivo");
  if (sesion?.finca) return activas.filter((finca) => finca.nombre === sesion.finca);
  if (sesion?.grupoEmpresarial) return activas.filter((finca) => finca.grupoEmpresarial === sesion.grupoEmpresarial);
  return activas;
}

/** Nombre de la finca en la que trabaja el usuario. */
export function obtenerFincaContexto(sesion = obtenerSesion()) {
  if (sesion?.finca) return sesion.finca;
  const disponibles = fincasDisponibles(sesion);
  if (sesion?.fincaActiva && disponibles.some((finca) => finca.nombre === sesion.fincaActiva)) {
    return sesion.fincaActiva;
  }
  return disponibles[0]?.nombre ?? "";
}

/** Indica si el usuario puede cambiar de finca de trabajo. */
export const puedeCambiarFinca = (sesion = obtenerSesion()) =>
  !sesion?.finca && fincasDisponibles(sesion).length > 1;

export function establecerFincaActiva(nombre) {
  const sesion = obtenerSesion();
  if (!sesion || sesion.finca) return;
  if (!fincasDisponibles(sesion).some((finca) => finca.nombre === nombre)) {
    throw new Error("La finca seleccionada no está dentro de su alcance.");
  }
  guardarSesion({ ...sesion, fincaActiva: nombre });
  window.dispatchEvent(new Event(EVENTO_CONTEXTO));
}
