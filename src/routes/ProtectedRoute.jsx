import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { obtenerUsuarioSesion } from "../services/sessionManager";
import { puedeVer } from "../services/permissionGuard";
import CompletarPerfilModal from "../components/common/CompletarPerfilModal";

export default function ProtectedRoute({ children, permission }) {
  const location = useLocation();
  const [usuario, setUsuario] = useState(() => obtenerUsuarioSesion());

  if (!usuario) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (permission && !puedeVer(usuario.rol, permission)) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      {children}
      {usuario.debeCompletarPerfil && (
        <CompletarPerfilModal usuario={usuario} onCompletado={setUsuario} />
      )}
    </>
  );
}
