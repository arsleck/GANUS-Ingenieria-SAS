import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import useAuth from "../hooks/useAuth";
import BuzonTareas from "../components/movil/BuzonTareas";
import EjecucionTarea from "../components/movil/EjecucionTarea";
import NuevaAlerta from "../components/movil/NuevaAlerta";
import { BarraInferior, EncabezadoMovil, HistorialCapturas } from "../components/movil/PiezasMovil";

import { obtenerActivos } from "../services/activosService";
import { EVENTO_ALERTAS_ACTUALIZADAS, obtenerAlertasPendientes } from "../services/alertasService";
import { EVENTO_CONTEXTO, obtenerFincaContexto } from "../services/contextoService";
import { getFieldEngineResponses } from "../services/fieldEngineResponseService";
import { ESTADOS, ESTADOS_CAMPO, EVENTO_PLANIFICACION, obtenerTareasPlanificadas } from "../services/planificacionService";
import { obtenerSesion } from "../services/sessionService";
import { iniciarSincronizacionAutomatica } from "../services/sincronizacionService";

import "../styles/planificacion.css";
import "../styles/operativoMovil.css";

/**
 * GANUS Operativo: espacio de trabajo diario del operario en el
 * dispositivo móvil. El operador no administra GANUS: recibe su
 * trabajo, lo captura y reporta lo extraordinario.
 */
export default function OperativoMovil() {
  const navigate = useNavigate();
  const { cerrarSesion } = useAuth();
  const [parametros, setParametros] = useSearchParams();
  const [version, setVersion] = useState(0);
  const [mensaje, setMensaje] = useState("");
  const usuario = obtenerSesion();
  const vista = parametros.get("vista") || "buzon";
  const prioridad = parametros.get("prioridad") || "";

  useEffect(() => {
    const refrescar = () => setVersion((v) => v + 1);
    const detener = iniciarSincronizacionAutomatica();
    [EVENTO_PLANIFICACION, EVENTO_ALERTAS_ACTUALIZADAS, EVENTO_CONTEXTO].forEach((evento) => window.addEventListener(evento, refrescar));
    return () => {
      detener();
      [EVENTO_PLANIFICACION, EVENTO_ALERTAS_ACTUALIZADAS, EVENTO_CONTEXTO].forEach((evento) => window.removeEventListener(evento, refrescar));
    };
  }, []);

  /* eslint-disable react-hooks/exhaustive-deps */
  const finca = useMemo(() => obtenerFincaContexto(), [version]);
  const propias = useMemo(
    () => obtenerTareasPlanificadas().filter((t) => t.recursoId === usuario?.id && (!finca || t.finca === finca)),
    [version, finca, usuario?.id]
  );
  const activos = useMemo(() => obtenerActivos(), [version]);
  const respuestas = useMemo(
    () => getFieldEngineResponses().filter((r) => r.context?.responsible === usuario?.nombre),
    [version, usuario?.nombre]
  );
  const alertasPropias = useMemo(
    () => obtenerAlertasPendientes().filter((a) => a.reportadaPor === usuario?.nombre).length,
    [version, usuario?.nombre]
  );
  /* eslint-enable react-hooks/exhaustive-deps */

  const enCampo = propias.filter((t) => ESTADOS_CAMPO.includes(t.estado));
  const completadas = propias.filter((t) => t.estado === ESTADOS.COMPLETADA).length;
  const tareaAbierta = propias.find((t) => t.id === parametros.get("tarea"));

  const ir = (cambios, reemplazar = false) => {
    const siguiente = Object.fromEntries(Object.entries({ vista, prioridad, ...cambios }).filter(([, valor]) => valor));
    setParametros(siguiente, { replace: reemplazar });
  };

  const salir = () => {
    cerrarSesion();
    navigate("/login");
  };

  return (
    <div className="movil">
      <EncabezadoMovil alertasPendientes={alertasPropias} onSalir={salir} />

      <main className="movil-contenido">
        {mensaje && <p className="movil-aviso movil-aviso--ok" onClick={() => setMensaje("")}>{mensaje}</p>}

        {vista === "ejecucion" && tareaAbierta ? (
          <EjecucionTarea tarea={tareaAbierta} usuario={usuario} onVolver={() => ir({ vista: "buzon", tarea: "" })} />
        ) : vista === "alerta" ? (
          <NuevaAlerta
            usuario={usuario}
            finca={finca}
            onVolver={() => ir({ vista: "buzon" })}
            onEnviada={(alerta, regla) => {
              setMensaje(regla?.tarea
                ? `Alerta enviada. Se creó la tarea ${regla.tarea.codigo} para ${regla.tarea.recursoNombre}.`
                : "Alerta enviada a Planificación.");
              ir({ vista: "buzon" }, true);
            }}
          />
        ) : vista === "historial" ? (
          <HistorialCapturas respuestas={respuestas} activos={activos} />
        ) : (
          <BuzonTareas
            usuario={usuario}
            finca={finca}
            tareas={enCampo}
            completadas={completadas}
            prioridad={prioridad}
            onPrioridad={(valor) => ir({ prioridad: valor === prioridad ? "" : valor }, true)}
            onAbrir={(tarea) => ir({ vista: "ejecucion", tarea: tarea.id })}
          />
        )}
      </main>

      {vista !== "ejecucion" && <BarraInferior vista={vista} onCambiar={(destino) => ir({ vista: destino, tarea: "" })} />}
    </div>
  );
}
