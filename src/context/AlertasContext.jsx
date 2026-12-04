import {
  createContext,
  useEffect,
  useState,
} from "react";

import {
  obtenerAlertas,
  crearAlerta,
  atenderAlerta,
  EVENTO_ALERTAS_ACTUALIZADAS,
} from "../services/alertasService";
import { procesarAlertaNueva } from "../services/reglasAlertaService";

// eslint-disable-next-line react-refresh/only-export-components
export const AlertasContext = createContext(null);

export function AlertasProvider({
  children,
}) {
  const [alertas, setAlertas] = useState(
    () => obtenerAlertas()
  );

  const cargarAlertas = () => {
    setAlertas(
      obtenerAlertas()
    );
  };

  useEffect(() => {

    const actualizar = () => {

        cargarAlertas();

    };

    window.addEventListener(
        "storage",
        actualizar
    );

    window.addEventListener(
        EVENTO_ALERTAS_ACTUALIZADAS,
        actualizar
    );

    return () => {

        window.removeEventListener(
            "storage",
            actualizar
        );

        window.removeEventListener(
            EVENTO_ALERTAS_ACTUALIZADAS,
            actualizar
        );

    };

}, []);

  const registrarAlerta = (
    nuevaAlerta
  ) => {
    const alerta = crearAlerta(
      nuevaAlerta
    );

    // Reglas automáticas: la alerta puede volverse tarea inmediata.
    procesarAlertaNueva(alerta);

    cargarAlertas();
  };

  const resolverAlerta = (
    alertaId
  ) => {
    atenderAlerta(
      alertaId
    );

    cargarAlertas();
  };

  return (
    <AlertasContext.Provider
      value={{
        alertas,
        registrarAlerta,
        resolverAlerta,
        cargarAlertas,
      }}
    >
      {children}
    </AlertasContext.Provider>
  );
}