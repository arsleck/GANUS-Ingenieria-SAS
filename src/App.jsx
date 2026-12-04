import { HashRouter, Navigate, Routes, Route } from "react-router-dom";
import { useEffect } from "react";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inventario from "./pages/Inventario";
import Organizacion from "./pages/Organizacion";
import Alertas from "./pages/Alertas";
import Indicadores from "./pages/Indicadores";
import FieldEngine from "./pages/FieldEngine";
import FieldEngineHome from "./pages/FieldEngineHome";
import DynamicFormCapture from "./pages/DynamicFormCapture";
import FieldEngineTemplates from "./pages/FieldEngineTemplates";
import Planificacion from "./pages/Planificacion";
import SeguimientoOperativo from "./pages/SeguimientoOperativo";
import OperativoMovil from "./pages/OperativoMovil";
import Knowledge from "./pages/Knowledge";
import Advisory from "./pages/Advisory";
import Reportes from "./pages/Reportes";
import Configuracion from "./pages/Configuracion";
import ProtectedRoute from "./routes/ProtectedRoute";
import { iniciarMonitoreoActividad, detenerMonitoreoActividad } from "./services/activityListenerService";
import { iniciarSincronizacionAutomatica } from "./services/sincronizacionService";
import "./styles/responsive.css";
import "./styles/theme.css";

const protectedRoute = (element, permission) => (
  <ProtectedRoute permission={permission}>{element}</ProtectedRoute>
);

export default function App() {
  useEffect(() => {
    iniciarMonitoreoActividad();
    // Sincronización con el servidor en toda la plataforma (web y APK).
    const detenerSincronizacion = iniciarSincronizacionAutomatica();
    return () => {
      detenerMonitoreoActividad();
      detenerSincronizacion();
    };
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
        <Route path="/operativo" element={protectedRoute(<OperativoMovil />, "Operativo")} />
        {/* Rutas anteriores: se conservan para enlaces guardados. */}
        <Route path="/actividades" element={<Navigate to="/planificacion" replace />} />
        <Route path="/make" element={<Navigate to="/planificacion" replace />} />
        <Route path="/calendario" element={<Navigate to="/planificacion" replace />} />
        <Route path="/tareas" element={<Navigate to="/seguimiento" replace />} />
        <Route path="/track" element={<Navigate to="/seguimiento" replace />} />
        <Route path="/work-orders" element={<Navigate to="/seguimiento" replace />} />
        <Route path="/control-tactico" element={<Navigate to="/seguimiento" replace />} />
        <Route path="/operacion" element={<Navigate to="/operativo" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
