import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { obtenerUsuarioSesion } from "../services/sessionManager";
import { puedeVer } from "../services/permissionGuard";
import { indicadoresConfigurados } from "../services/indicadoresNegocioService";
import CompletarPerfilModal from "../components/common/CompletarPerfilModal";
import OnboardingIndicadoresModal from "../components/common/OnboardingIndicadoresModal";

export default function ProtectedRoute({ children, permission }) {
  const location = useLocation();
  const [usuario, setUsuario] = useState(() => obtenerUsuarioSesion());
  const [conIndicadores, setConIndicadores] = useState(() => indicadoresConfigurados());

  if (!usuario) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (permission && !puedeVer(usuario.rol, permission)) {
    return <Navigate to="/" replace />;
  }

  // Onboarding del administrador: 1) completar sus datos,
  // 2) definir los indicadores del negocio.
  const definirIndicadores = usuario.rol === "Administrador" && !usuario.debeCompletarPerfil && !conIndicadores;

  return (
    <>
      {children}
      {usuario.debeCompletarPerfil && (
        <CompletarPerfilModal usuario={usuario} onCompletado={setUsuario} />
      )}
      {definirIndicadores && (
        <OnboardingIndicadoresModal onCompletado={() => setConIndicadores(true)} />
      )}
    </>
  );
}
