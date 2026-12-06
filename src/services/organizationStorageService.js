const STORAGE_KEY = "ganus_organization";
import gruposEmpresariales from "../data/gruposEmpresariales";
import fincas from "../data/fincas";
import roles, { VERSION_PERMISOS } from "../data/roles";
import permisos from "../data/permisos";
import { procesosBase, actividadesBase, ciclosVidaBase } from "../data/procesosBase";
import { formulariosPorProceso } from "../data/formulariosBase";
import { cifrarPassword, esHashPassword } from "./passwordService";

// Contraseña inicial de la cuenta Administrador1 (se cambia al
// completar el perfil en el primer ingreso).
const PASSWORD_INICIAL = "123456";

// Cifrar la contraseña es deliberadamente costoso: solo se hace al
// crear la organización, no cada vez que se normaliza.
const buildInitial = ({ conUsuarioInicial = true } = {}) => ({
  groups: gruposEmpresariales.map((grupo) => ({
    id: grupo.id, code: grupo.codigo ?? `GRP-${String(grupo.id).padStart(4, "0")}`, name: grupo.nombre,
    description: grupo.descripcion, farms: [], businessProfile: null,
    active: grupo.estado === "Activo", createdAt: new Date(), updatedAt: new Date(),
  })),
  farms: fincas.map((finca) => ({ ...finca, codigo: `FIN-${String(finca.id).padStart(4, "0")}` })),
  // La entrega inicial parte con un único usuario cliente.
  // El Superusuario es un rol interno y no aparece en este catálogo.
  users: !conUsuarioInicial ? [] : [{
    id: "USR-0001",
    usuario: "Administrador1",
    passwordHash: cifrarPassword(PASSWORD_INICIAL),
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
  permissions: [], businessProfiles: [],
  processes: structuredClone(procesosBase),
  activityTypes: structuredClone(actividadesBase),
  lifecycles: structuredClone(ciclosVidaBase),
});

const mergeRolePermissions = (existingRole, defaultRole) => {
  const existing = existingRole?.permisosDetalle ?? [];
  const fallback = defaultRole?.permisosDetalle ?? permisos;
  const byModule = new Map(existing.map((item) => [item.modulo, item]));
  return fallback.map((module) => byModule.get(module.modulo) ?? structuredClone(module));
};

const normalize = (data) => {
  const base = buildInitial({ conUsuarioInicial: false });
  data.groups ||= base.groups; data.farms ||= []; data.users ||= [];
  data.roles ||= [];
  const existingById = new Map(data.roles.map((role) => [String(role.id), role]));
  data.roles = base.roles.map((defaultRole) => {
    const existing = existingById.get(String(defaultRole.id));
    const role = existing ? { ...defaultRole, ...existing } : structuredClone(defaultRole);
    role.nombre = defaultRole.nombre;
    role.descripcion = existing?.descripcion || defaultRole.descripcion;
    role.estado = existing?.estado || defaultRole.estado;
    // Una matriz guardada con una versión anterior se reemplaza por la vigente.
    const vigente = existing?.versionPermisos === VERSION_PERMISOS;
    role.permisosDetalle = vigente ? mergeRolePermissions(existing, defaultRole) : structuredClone(defaultRole.permisosDetalle);
    role.versionPermisos = VERSION_PERMISOS;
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
  if (admin && !admin.password && !admin.passwordHash) {
    admin.passwordHash = cifrarPassword(PASSWORD_INICIAL);
    admin.debeCompletarPerfil = !admin.correo;
  }
  // Las contraseñas guardadas en texto plano por versiones
  // anteriores se reemplazan por su huella.
  data.users.forEach((user) => {
    if (user.password && !esHashPassword(user.passwordHash)) user.passwordHash = cifrarPassword(user.password);
    delete user.password;
  });
  // Group codes follow the GRP-0000 sequence.
  data.groups.forEach((group) => {
    const match = String(group.code ?? "").match(/^GRP-(\d+)$/);
    if (!group.code) group.code = `GRP-${String(group.id).padStart(4, "0")}`;
    else if (match) group.code = `GRP-${match[1].padStart(4, "0")}`;
  });
  // Every farm carries an automatic code (OR-01).
  const used = data.farms.map((farm) => Number(String(farm.code ?? farm.codigo ?? "").match(/(\d+)$/)?.[1])).filter(Number.isFinite);
  let next = (used.length ? Math.max(...used) : 0) + 1;
  data.farms.forEach((farm) => {
    if (!farm.code && !farm.codigo) {
      const code = `FIN-${String(next++).padStart(4, "0")}`;
      if ("nombre" in farm) farm.codigo = code; else farm.code = code;
    }
  });
  // Installations without a process catalog receive the base one.
  if (!data.processes?.length) data.processes = structuredClone(procesosBase);
  if (!data.activityTypes?.length) data.activityTypes = structuredClone(actividadesBase);
  data.lifecycles ||= structuredClone(ciclosVidaBase);
  data.processes.forEach((process) => {
    process.formIds ||= [];
    if (!process.formIds.length && formulariosPorProceso[process.id]) process.formIds = [...formulariosPorProceso[process.id]];
  });
  data.activityTypes.forEach((activity) => { activity.processIds ||= [activity.processId].filter(Boolean); });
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
