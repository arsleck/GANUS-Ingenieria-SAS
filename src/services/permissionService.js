/**
 * RBAC local para GANUS.
 * Los roles son predefinidos; el Superusuario/Superusuario
 * es el unico rol que puede modificar la matriz de permisos.
 */
import { obtenerOrganizacion, guardarOrganizacion } from "./organizationStorageService";
import { VERSION_PERMISOS } from "../data/roles";

const normalizeRoleId = (idOrName) => {
  if (idOrName == null || idOrName === "") return null;
  const organization = obtenerOrganizacion();
  const byId = organization.roles.find((role) => String(role.id) === String(idOrName));
  if (byId) return byId.id;
  const byName = organization.roles.find(
    (role) => String(role.nombre).trim().toLowerCase() === String(idOrName).trim().toLowerCase()
  );
  return byName?.id ?? null;
};

const getRole = (idOrName) => {
  const id = normalizeRoleId(idOrName);
  if (id == null) return null;
  return obtenerOrganizacion().roles.find((role) => String(role.id) === String(id)) ?? null;
};

export const obtenerRol = (idOrName) => getRole(idOrName);

export function obtenerPermisosRol(idOrName) {
  const role = getRole(idOrName);
  return role ? structuredClone(role.permisosDetalle ?? []) : [];
}

export function contarPermisos(permisos = []) {
  return permisos.reduce((total, modulo) => {
    return total + Object.entries(modulo).filter(
      ([key, value]) => key !== "modulo" && value === true
    ).length;
  }, 0);
}

export function esSuperusuario(idOrName) {
  const role = getRole(idOrName);
  return Boolean(role && (String(role.id) === "1" || String(role.nombre).trim().toLowerCase() === "superusuario"));
}

export function guardarPermisosRol(idOrName, permisos) {
  const organization = obtenerOrganizacion();
  const roleId = normalizeRoleId(idOrName);
  if (roleId == null) throw new Error("Rol no encontrado.");
  if (!esSuperusuario(roleId)) {
    throw new Error("Solo el Superusuario puede administrar la matriz de permisos.");
  }
  const role = organization.roles.find((item) => String(item.id) === String(roleId));
  role.permisosDetalle = structuredClone(permisos);
  role.versionPermisos = VERSION_PERMISOS;
  role.permisos = contarPermisos(permisos);
  guardarOrganizacion(organization);
  return structuredClone(role);
}

export function hasPermission(idOrName, modulo, accion) {
  const permissions = obtenerPermisosRol(idOrName);
  const module = permissions.find((item) => item.modulo === modulo);
  return Boolean(module?.[accion]);
}

export const puedeVer = (role, module) => hasPermission(role, module, "ver");
export const puedeCrear = (role, module) => hasPermission(role, module, "crear");
export const puedeEditar = (role, module) => hasPermission(role, module, "editar");
export const puedeDesactivar = (role, module) => hasPermission(role, module, "desactivar");
export const puedeExportar = (role, module) => hasPermission(role, module, "exportar");
