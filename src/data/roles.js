import permisosBase from "./permisos";

/**
 * Versión de la matriz predefinida. Al cambiarla, los roles guardados en
 * dispositivos y servidor se actualizan a esta matriz; los ajustes que
 * haga después el Superusuario quedan marcados con la versión vigente.
 */
export const VERSION_PERMISOS = 3;

const clone = () => structuredClone(permisosBase);
const withoutWrite = (permissions, modules = []) => permissions.map((item) =>
  modules.includes(item.modulo)
    ? { ...item, crear: false, editar: false, desactivar: false }
    : item
);
const readOnly = (permissions, hiddenModules = []) => permissions.map((item) => {
  if (hiddenModules.includes(item.modulo)) {
    return { ...item, ver: false, crear: false, editar: false, desactivar: false, exportar: false };
  }
  return { ...item, crear: false, editar: false, desactivar: false, exportar: false };
});

const roles = [
  {
    id: 1,
    nombre: "Superusuario",
    descripcion: "Rol interno de GANUS. Administra la matriz de permisos, configuración y soporte de la plataforma.",
    estado: "Activo",
    interno: true,
    permisosDetalle: clone(),
  },
  {
    id: 2,
    nombre: "Dueño",
    descripcion: "Consulta estratégica del negocio y seguimiento de resultados.",
    estado: "Activo",
    interno: false,
    // Consulta todo y descarga los reportes; no modifica la operación.
    permisosDetalle: readOnly(clone(), ["Roles", "Configuración"]).map((item) => (item.modulo === "Reportes" ? { ...item, exportar: true } : item)),
  },
  {
    id: 3,
    nombre: "Administrador",
    descripcion: "Administra la operación y la configuración habilitada de su organización.",
    estado: "Activo",
    interno: false,
    permisosDetalle: withoutWrite(clone(), ["Roles"]),
  },
  {
    id: 4,
    nombre: "Supervisor",
    descripcion: "Planifica y supervisa tareas, seguimiento, alertas y ejecución operativa. Consulta la organización y los formularios; no los modifica.",
    estado: "Activo",
    interno: false,
    // Las plantillas y su publicación, y la organización (grupos, fincas,
    // usuarios), corresponden al Administrador.
    permisosDetalle: withoutWrite(clone(), ["Roles", "Formularios", "Grupo Empresarial", "Fincas", "Usuarios", "Lotes", "Knowledge"]),
  },
  {
    id: 5,
    nombre: "Operador",
    descripcion: "Ejecuta las tareas asignadas desde el entorno operativo y reporta alertas de campo.",
    estado: "Activo",
    interno: false,
    permisosDetalle: (() => {
      const permissions = clone().map((item) => ({ ...item, ver: false, crear: false, editar: false, desactivar: false, exportar: false }));
      const enabled = new Set(["Operativo", "Alertas", "Indicadores"]);
      return permissions.map((item) => enabled.has(item.modulo)
        ? { ...item, ver: true, crear: item.modulo === "Operativo" || item.modulo === "Alertas" }
        : item);
    })(),
  },
];

roles.forEach((role) => {
  role.versionPermisos = VERSION_PERMISOS;
  role.permisos = role.permisosDetalle.reduce((total, module) =>
    total + Object.entries(module).filter(([key, value]) => key !== "modulo" && value === true).length, 0);
});

export default roles;
