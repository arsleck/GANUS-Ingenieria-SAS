import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { puedeVer } from "../services/permissionGuard";
import {
  Menu, X, LayoutDashboard, Building2, Boxes, CalendarDays, PanelsTopLeft,
  MapPinned, Bell, ChartNoAxesCombined, BookOpen, BrainCircuit, FileText,
  Settings, LogOut, ClipboardList, ListChecks, Smartphone, ClipboardCheck,
} from "lucide-react";
import "../styles/sidebar.css";

const ITEMS = [
  { nombre: "Inicio", ruta: "/", icono: LayoutDashboard },
  { nombre: "Organización", ruta: "/organizacion", icono: Building2, permiso: "Grupo Empresarial" },
  { nombre: "Inventario", ruta: "/inventario", icono: Boxes, permiso: "Inventario" },
  { nombre: "Lotes", ruta: "/lotes", icono: MapPinned, permiso: "Lotes" },
  { nombre: "Formularios · Field Engine", ruta: "/field-engine", icono: ClipboardCheck, permiso: "Formularios" },
  { nombre: "Planificación · MAKE", ruta: "/make", icono: ClipboardList, permiso: "Planificación" },
  { nombre: "Seguimiento Operativo", ruta: "/track", icono: ListChecks, permiso: "Seguimiento Operativo" },
  { nombre: "Operativo", ruta: "/operativo", icono: Smartphone, permiso: "Operativo" },
  { nombre: "Órdenes", ruta: "/work-orders", icono: ClipboardList, permiso: "Órdenes" },
  { nombre: "Calendario", ruta: "/calendario", icono: CalendarDays, permiso: "Calendario" },
  { nombre: "Control táctico", ruta: "/control-tactico", icono: PanelsTopLeft, permiso: "Control táctico" },
  { nombre: "Alertas", ruta: "/alertas", icono: Bell, permiso: "Alertas" },
  { nombre: "Indicadores", ruta: "/indicadores", icono: ChartNoAxesCombined, permiso: "Indicadores" },
  { nombre: "Knowledge", ruta: "/knowledge", icono: BookOpen, permiso: "Knowledge" },
  { nombre: "Advisory", ruta: "/advisory", icono: BrainCircuit, permiso: "Advisory" },
  { nombre: "Reportes", ruta: "/reportes", icono: FileText, permiso: "Reportes" },
  { nombre: "Configuración", ruta: "/configuracion", icono: Settings, permiso: "Configuración" },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const { cerrarSesion } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const usuario = JSON.parse(localStorage.getItem("ganus_session") || "null");
  const visibleItems = ITEMS.filter((item) => !item.permiso || puedeVer(usuario?.rol, item.permiso));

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
