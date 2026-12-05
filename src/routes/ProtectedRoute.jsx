import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { obtenerUsuarioSesion } from "../services/sessionManager";
import { esPerfilOperativo, puedeVer } from "../services/permissionGuard";
import { indicadoresConfigurados } from "../services/indicadoresNegocioService";
import CompletarPerfilModal from "../components/common/CompletarPerfilModal";
import OnboardingIndicadoresModal from "../components/common/OnboardingIndicadoresModal";

export default function ProtectedRoute({ children, permission }) {
  const location = useLocation();
  const [completado, setCompletado] = useState(null);
  // Se valida en cada navegación: sesión vencida o usuario desactivado → login.
  const sesion = obtenerUsuarioSesion();
  const usuario = sesion && completado?.id === sesion.id ? { ...sesion, ...completado } : sesion;
  const [conIndicadores, setConIndicadores] = useState(() => indicadoresConfigurados());

  if (!usuario) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const operativo = esPerfilOperativo(usuario.rol);

  // El Dashboard (sin permiso propio) es de oficina: el personal de
  // campo entra siempre a su buzón de tareas.
  if (!permission && operativo) return <Navigate to="/operativo" replace />;

  if (permission && !puedeVer(usuario.rol, permission)) {
    return <Navigate to={operativo ? "/operativo" : "/"} replace />;
  }

  // Onboarding del administrador: 1) completar sus datos,
  // 2) definir los indicadores del negocio.
  const definirIndicadores = usuario.rol === "Administrador" && !usuario.debeCompletarPerfil && !conIndicadores;

  return (
    <>
      {children}
      {usuario.debeCompletarPerfil && (
        <CompletarPerfilModal usuario={usuario} onCompletado={setCompletado} />
      )}
      {definirIndicadores && (
        <OnboardingIndicadoresModal onCompletado={() => setConIndicadores(true)} />
      )}
    </>
  );
}
