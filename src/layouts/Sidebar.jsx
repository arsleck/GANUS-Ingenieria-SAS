import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { puedeVer, esPerfilOperativo } from "../services/permissionGuard";
import {
  Menu, X, LayoutDashboard, Building2, Boxes, CalendarDays,
  Settings, LogOut, ListChecks, Smartphone, ClipboardCheck,
  Target, Lightbulb, FileBarChart,
} from "lucide-react";
import "../styles/sidebar.css";

/*
 * Administrative navigation follows the functional chain defined for GANUS:
 * Organización → Inventario → Formularios → Planificación → Seguimiento,
 * y la capa de análisis de la fase 2: Knowledge, Advisory y Reportes.
 * Field execution lives in the operator workspace ("Mis tareas"), which is
 * only listed for roles that execute work and cannot administer modules.
 */
const ITEMS = [
  { nombre: "Dashboard táctico", ruta: "/", icono: LayoutDashboard },
  { nombre: "Organización", ruta: "/organizacion", icono: Building2, permiso: "Grupo Empresarial" },
  { nombre: "Inventario", ruta: "/inventario", icono: Boxes, permiso: "Inventario" },
  { nombre: "Formularios", ruta: "/field-engine", icono: ClipboardCheck, permiso: "Formularios" },
  { nombre: "Planificación", ruta: "/planificacion", icono: CalendarDays, permiso: "Planificación" },
  { nombre: "Seguimiento Operativo", ruta: "/seguimiento", icono: ListChecks, permiso: "Seguimiento Operativo" },
  { nombre: "Knowledge", ruta: "/knowledge", icono: Target, permiso: "Knowledge" },
  { nombre: "Advisory", ruta: "/advisory", icono: Lightbulb, permiso: "Advisory" },
  { nombre: "Reportes", ruta: "/reportes", icono: FileBarChart, permiso: "Reportes" },
  { nombre: "Configuración del sistema", ruta: "/configuracion", icono: Settings, permiso: "Configuración" },
  // Acceso del administrador o supervisor a la vista de campo, para ejecutar sus propias tareas.
  { nombre: "GANUS Operativo", ruta: "/operativo", icono: Smartphone, permiso: "Operativo" },
];

const OPERATOR_ITEMS = [
  { nombre: "Mis tareas", ruta: "/operativo", icono: Smartphone, permiso: "Operativo" },
];


export default function Sidebar() {
  const navigate = useNavigate();
  const { cerrarSesion } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const usuario = JSON.parse(localStorage.getItem("ganus_session") || "null");
  const items = esPerfilOperativo(usuario?.rol) ? OPERATOR_ITEMS : ITEMS;
  const visibleItems = items.filter((item) => !item.permiso || puedeVer(usuario?.rol, item.permiso));

  const logout = () => {
    cerrarSesion();
    navigate("/login");
  };

  return (
    <>
      <button className="menuBtn" onClick={() => setAbierto((value) => !value)} aria-label={abierto ? "Cerrar menú" : "Abrir menú"}>
        {abierto ? <X size={22} /> : <Menu size={22} />}
      </button>
      <aside className={abierto ? "sidebar abierta" : "sidebar"}>
        <div className="sidebar-brand">
          <div className="logo">GANUS</div>
          <span className="sidebar-brand__caption">Enterprise field platform</span>
        </div>
        <nav>
          {visibleItems.map(({ nombre, ruta, icono: Icon }) => (
            <NavLink key={ruta} to={ruta} onClick={() => setAbierto(false)} className={({ isActive }) => isActive ? "activo" : ""}>
              <Icon size={18} />
              <span>{nombre}</span>
            </NavLink>
          ))}
          <button className="btnLogout" onClick={logout}><LogOut size={18} /><span>Cerrar sesión</span></button>
        </nav>
      </aside>
    </>
  );
}
