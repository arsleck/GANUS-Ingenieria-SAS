import { hasPermission } from "./permissionService";
import { obtenerUsuarioSesion } from "./sessionManager";

export const puedeVer = (rol, modulo) => hasPermission(rol, modulo, "ver");
export const puedeCrear = (rol, modulo) => hasPermission(rol, modulo, "crear");
export const puedeEditar = (rol, modulo) => hasPermission(rol, modulo, "editar");
export const puedeDesactivar = (rol, modulo) => hasPermission(rol, modulo, "desactivar");
export const puedeExportar = (rol, modulo) => hasPermission(rol, modulo, "exportar");

/**
 * Perfil de ejecución en campo: puede operar tareas pero no
 * administra la planificación. Su punto de entrada es "Mis tareas".
 */
export const esPerfilOperativo = (rol) =>
  hasPermission(rol, "Operativo", "ver") && !hasPermission(rol, "Planificación", "ver");

export const rutaInicioPorRol = (rol) => (esPerfilOperativo(rol) ? "/operativo" : "/");

/**
 * Permisos del usuario en sesión sobre un módulo. Las pantallas los
 * usan para mostrar u ocultar las acciones de escritura (crear,
 * editar, publicar, desactivar) según el rol predefinido.
 */
export function permisosDeSesion(modulo) {
  const rol = obtenerUsuarioSesion()?.rol;
  return {
    ver: puedeVer(rol, modulo),
    crear: puedeCrear(rol, modulo),
    editar: puedeEditar(rol, modulo),
    desactivar: puedeDesactivar(rol, modulo),
    exportar: puedeExportar(rol, modulo),
  };
}
