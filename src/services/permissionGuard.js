import { hasPermission } from "./permissionService";

export const puedeVer = (rol, modulo) => hasPermission(rol, modulo, "ver");
export const puedeCrear = (rol, modulo) => hasPermission(rol, modulo, "crear");
export const puedeEditar = (rol, modulo) => hasPermission(rol, modulo, "editar");
export const puedeDesactivar = (rol, modulo) => hasPermission(rol, modulo, "desactivar");
export const puedeExportar = (rol, modulo) => hasPermission(rol, modulo, "exportar");
