import { HashRouter, Navigate, Routes, Route } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";

import Login from "./pages/Login";
import ProtectedRoute from "./routes/ProtectedRoute";

// Cada módulo se descarga al abrirlo: el ingreso carga rápido, también en el celular.
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Inventario = lazy(() => import("./pages/Inventario"));
const Organizacion = lazy(() => import("./pages/Organizacion"));
const Alertas = lazy(() => import("./pages/Alertas"));
const Indicadores = lazy(() => import("./pages/Indicadores"));
const FieldEngine = lazy(() => import("./pages/FieldEngine"));
const FieldEngineHome = lazy(() => import("./pages/FieldEngineHome"));
const DynamicFormCapture = lazy(() => import("./pages/DynamicFormCapture"));
const FieldEngineTemplates = lazy(() => import("./pages/FieldEngineTemplates"));
const Planificacion = lazy(() => import("./pages/Planificacion"));
const SeguimientoOperativo = lazy(() => import("./pages/SeguimientoOperativo"));
const OperativoMovil = lazy(() => import("./pages/OperativoMovil"));
const Knowledge = lazy(() => import("./pages/Knowledge"));
const Advisory = lazy(() => import("./pages/Advisory"));
const Reportes = lazy(() => import("./pages/Reportes"));
const Configuracion = lazy(() => import("./pages/Configuracion"));
import { iniciarMonitoreoActividad, detenerMonitoreoActividad } from "./services/activityListenerService";
import { iniciarSincronizacionAutomatica } from "./services/sincronizacionService";
import "./styles/responsive.css";
import "./styles/theme.css";

const protectedRoute = (element, permission, accion) => (
  <ProtectedRoute permission={permission} accion={accion}>
    <Suspense fallback={<div className="ganus-cargando" role="status">Cargando…</div>}>{element}</Suspense>
  </ProtectedRoute>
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
        <Route path="/field-engine/:templateId" element={protectedRoute(<FieldEngine />, "Formularios", "editar")} />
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
