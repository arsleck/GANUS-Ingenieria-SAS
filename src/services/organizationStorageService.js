const STORAGE_KEY = "ganus_organization";
import gruposEmpresariales from "../data/gruposEmpresariales";
import fincas from "../data/fincas";
import roles from "../data/roles";
import permisos from "../data/permisos";

const buildInitial = () => ({
  groups: gruposEmpresariales.map((grupo) => ({
    id: grupo.id, code: grupo.codigo ?? `GRP-${grupo.id}`, name: grupo.nombre,
    description: grupo.descripcion, farms: [], businessProfile: null,
    active: grupo.estado === "Activo", createdAt: new Date(), updatedAt: new Date(),
  })),
  farms: [...fincas],
  // La entrega inicial parte con un único usuario cliente.
  // El Superusuario es un rol interno y no aparece en este catálogo.
  users: [{
    id: "USR-0001",
    usuario: "Administrador1",
    password: "123456",
    debeCompletarPerfil: true,
    nombre: "Administrador1",
    correo: "",
    grupoEmpresarial: "",
    finca: "",
    rol: "Administrador",
    estado: "Activo",
    activo: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }],
  roles: roles.map((rol) => ({ ...rol, permisosDetalle: structuredClone(rol.permisosDetalle ?? permisos) })),
  permissions: [], businessProfiles: [], processes: [], activityTypes: [],
});

const mergeRolePermissions = (existingRole, defaultRole) => {
  const existing = existingRole?.permisosDetalle ?? [];
  const fallback = defaultRole?.permisosDetalle ?? permisos;
  const byModule = new Map(existing.map((item) => [item.modulo, item]));
  return fallback.map((module) => byModule.get(module.modulo) ?? structuredClone(module));
};

const normalize = (data) => {
  const base = buildInitial();
  data.groups ||= base.groups; data.farms ||= []; data.users ||= [];
  data.roles ||= [];
  const existingById = new Map(data.roles.map((role) => [String(role.id), role]));
  data.roles = base.roles.map((defaultRole) => {
    const existing = existingById.get(String(defaultRole.id));
    const role = existing ? { ...defaultRole, ...existing } : structuredClone(defaultRole);
    role.nombre = defaultRole.nombre;
    role.descripcion = existing?.descripcion || defaultRole.descripcion;
    role.estado = existing?.estado || defaultRole.estado;
    role.permisosDetalle = mergeRolePermissions(existing, defaultRole);
    role.permisos = role.permisosDetalle.reduce((total, module) => total + Object.entries(module).filter(([key, value]) => key !== "modulo" && value === true).length, 0);
    return role;
  });
  const roleNameMap = {
    "Administrador General": "Administrador",
    "Operario": "Operador",
    "Administrador": "Administrador",
    "Operador": "Operador",
  };
  data.users = (data.users || []).map((user) => ({
    ...user,
    rol: roleNameMap[user.rol] || user.rol,
    usuario: user.usuario || user.nombre,
  }));
  // Installations created before credentials existed keep a usable
  // initial administrator account.
  const admin = data.users.find((user) => user.id === "USR-0001");
  if (admin && !admin.password) {
    admin.password = "123456";
    admin.debeCompletarPerfil = !admin.correo;
  }
  data.processes ||= []; data.activityTypes ||= []; data.businessProfiles ||= []; data.permissions ||= [];
  return data;
};

export function obtenerOrganizacion() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const initial = buildInitial();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const normalized = normalize(JSON.parse(stored));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  } catch (error) {
    console.error("No fue posible leer la organización GANUS:", error);
    return buildInitial();
  }
}

export function guardarOrganizacion(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
