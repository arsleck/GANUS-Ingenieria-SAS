import { Navigate, useLocation } from "react-router-dom";
import { obtenerUsuarioSesion } from "../services/sessionManager";
import { puedeVer } from "../services/permissionGuard";

export default function ProtectedRoute({ children, permission }) {
  const location = useLocation();
  const usuario = obtenerUsuarioSesion();

  if (!usuario) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (permission && !puedeVer(usuario.rol, permission)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
