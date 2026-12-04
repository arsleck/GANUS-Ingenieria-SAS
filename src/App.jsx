import { HashRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inventario from "./pages/Inventario";
import Pesaje from "./pages/Pesaje";
import Vacunaciones from "./pages/Vacunaciones";
import EventoSanitario from "./pages/EventoSanitario";
import Organizacion from "./pages/Organizacion";
import Actividades from "./pages/Actividades";
import Tareas from "./pages/Tareas";
import Alertas from "./pages/Alertas";
import Indicadores from "./pages/Indicadores";
import FieldEngine from "./pages/FieldEngine";
import FieldEngineHome from "./pages/FieldEngineHome";
import DynamicFormCapture from "./pages/DynamicFormCapture";
import FieldEngineTemplates from "./pages/FieldEngineTemplates";
import Make from "./pages/Make";
import Planificacion from "./pages/Planificacion";
import SeguimientoOperativo from "./pages/SeguimientoOperativo";
import OperativoMovil from "./pages/OperativoMovil";
import Operacion from "./pages/Operacion";
import Track from "./pages/Track";
import Knowledge from "./pages/Knowledge";
import Advisory from "./pages/Advisory";
import Reportes from "./pages/Reportes";
import Configuracion from "./pages/Configuracion";
import Calendario from "./pages/Calendario";
import ControlTactico from "./pages/ControlTactico";
import WorkOrders from "./pages/WorkOrders";
import ProtectedRoute from "./routes/ProtectedRoute";
import { iniciarMonitoreoActividad, detenerMonitoreoActividad } from "./services/activityListenerService";
import "./styles/responsive.css";
import "./styles/theme.css";

const protectedRoute = (element, permission) => (
  <ProtectedRoute permission={permission}>{element}</ProtectedRoute>
);

export default function App() {
  useEffect(() => {
    iniciarMonitoreoActividad();
    return () => detenerMonitoreoActividad();
  }, []);

  const temaGuardado = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-ganus-theme", temaGuardado === "dark" ? "oscuro" : "claro");
  document.body.setAttribute("data-theme", temaGuardado);

  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={protectedRoute(<Dashboard />)} />
        <Route path="/organizacion" element={protectedRoute(<Organizacion />, "Grupo Empresarial")} />
        <Route path="/inventario" element={protectedRoute(<Inventario />, "Inventario")} />
        <Route path="/actividades" element={protectedRoute(<Actividades />, "Planificación")} />
        <Route path="/tareas" element={protectedRoute(<Tareas />, "Seguimiento Operativo")} />
        <Route path="/calendario" element={protectedRoute(<Calendario />, "Calendario")} />
        <Route path="/work-orders" element={protectedRoute(<WorkOrders />, "Órdenes")} />
        <Route path="/control-tactico" element={protectedRoute(<ControlTactico />, "Control táctico")} />
        <Route path="/alertas" element={protectedRoute(<Alertas />, "Alertas")} />
        <Route path="/indicadores" element={protectedRoute(<Indicadores />, "Indicadores")} />
        <Route path="/knowledge" element={protectedRoute(<Knowledge />, "Knowledge")} />
        <Route path="/advisory" element={protectedRoute(<Advisory />, "Advisory")} />
        <Route path="/reportes" element={protectedRoute(<Reportes />, "Reportes")} />
        <Route path="/configuracion" element={protectedRoute(<Configuracion />, "Configuración")} />
        <Route path="/field-engine" element={protectedRoute(<FieldEngineHome />, "Formularios")} />
        <Route path="/field-engine/templates" element={protectedRoute(<FieldEngineTemplates />, "Formularios")} />
        <Route path="/field-engine/capture/:templateId" element={protectedRoute(<DynamicFormCapture />, "Formularios")} />
        <Route path="/field-engine/:templateId" element={protectedRoute(<FieldEngine />, "Formularios")} />
        <Route path="/planificacion" element={protectedRoute(<Planificacion />, "Planificación")} />
        <Route path="/seguimiento" element={protectedRoute(<SeguimientoOperativo />, "Seguimiento Operativo")} />
        <Route path="/make" element={protectedRoute(<Make />, "Planificación")} />
        <Route path="/operacion" element={protectedRoute(<Operacion />, "Operativo")} />
        <Route path="/operativo" element={protectedRoute(<OperativoMovil />, "Operativo")} />
        <Route path="/track" element={protectedRoute(<Track />, "Seguimiento Operativo")} />
        <Route path="/pesaje" element={protectedRoute(<Pesaje />, "Operativo")} />
        <Route path="/vacunaciones" element={protectedRoute(<Vacunaciones />, "Operativo")} />
        <Route path="/evento" element={protectedRoute(<EventoSanitario />, "Operativo")} />
      </Routes>
    </HashRouter>
  );
}
