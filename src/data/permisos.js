/* Matriz base de autorizacion. Los roles son predefinidos; el Superusuario administra esta matriz. */
const permisosIniciales = [
  { modulo: "Grupo Empresarial", ver: true, crear: true, editar: true, desactivar: true, exportar: true },
  { modulo: "Fincas", ver: true, crear: true, editar: true, desactivar: true, exportar: true },
  { modulo: "Usuarios", ver: true, crear: true, editar: true, desactivar: true, exportar: false },
  { modulo: "Roles", ver: true, crear: false, editar: false, desactivar: false, exportar: false },
  { modulo: "Inventario", ver: true, crear: true, editar: true, desactivar: true, exportar: true },
  { modulo: "Lotes", ver: true, crear: true, editar: true, desactivar: true, exportar: true },
  { modulo: "Formularios", ver: true, crear: true, editar: true, desactivar: true, exportar: true },
  { modulo: "Planificación", ver: true, crear: true, editar: true, desactivar: true, exportar: true },
  { modulo: "Seguimiento Operativo", ver: true, crear: false, editar: false, desactivar: false, exportar: true },
  { modulo: "Operativo", ver: true, crear: true, editar: true, desactivar: false, exportar: false },
  { modulo: "Calendario", ver: true, crear: true, editar: true, desactivar: false, exportar: true },
  { modulo: "Órdenes", ver: true, crear: true, editar: true, desactivar: false, exportar: true },
  { modulo: "Control táctico", ver: true, crear: false, editar: false, desactivar: false, exportar: true },
  { modulo: "Alertas", ver: true, crear: true, editar: true, desactivar: true, exportar: true },
  { modulo: "Indicadores", ver: true, crear: false, editar: false, desactivar: false, exportar: true },
  { modulo: "Knowledge", ver: true, crear: false, editar: false, desactivar: false, exportar: true },
  { modulo: "Advisory", ver: true, crear: false, editar: false, desactivar: false, exportar: false },
  { modulo: "Reportes", ver: true, crear: false, editar: false, desactivar: false, exportar: true },
  { modulo: "Configuración", ver: true, crear: false, editar: true, desactivar: false, exportar: false },
];

export default permisosIniciales;
