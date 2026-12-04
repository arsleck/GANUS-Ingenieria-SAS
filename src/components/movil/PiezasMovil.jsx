import { useEffect, useState } from "react";
import { Bell, CloudAlert, CloudOff, HardDrive, History, ListChecks, LogOut, Plus, RefreshCw, Cloud } from "lucide-react";

import SelectorFinca from "../common/SelectorFinca";
import { EVENTO_SINCRONIZACION, estadoSincronizacion, sincronizar } from "../../services/sincronizacionService";

/** Estado de conexión y sincronización (GO-05). */
function IndicadorSincronizacion() {
  const [estado, setEstado] = useState(estadoSincronizacion);

  useEffect(() => {
    const actualizar = () => setEstado(estadoSincronizacion());
    window.addEventListener(EVENTO_SINCRONIZACION, actualizar);
    window.addEventListener("online", actualizar);
    window.addEventListener("offline", actualizar);
    return () => {
      window.removeEventListener(EVENTO_SINCRONIZACION, actualizar);
      window.removeEventListener("online", actualizar);
      window.removeEventListener("offline", actualizar);
    };
  }, []);

  if (!estado.enLinea) {
    return (
      <span className="movil-sync movil-sync--offline" title="Los registros se guardan en el dispositivo">
        <CloudOff size={15} /> Sin conexión{estado.pendientes ? ` · ${estado.pendientes} por sincronizar` : " · trabajando offline"}
      </span>
    );
  }
  if (!estado.servidor) {
    return (
      <span className="movil-sync" title="Configure el servidor en Configuración para compartir los datos">
        <HardDrive size={15} /> Guardado en el dispositivo
      </span>
    );
  }
  if (estado.error && !estado.sincronizando) {
    return (
      <button type="button" className="movil-sync movil-sync--offline" onClick={() => sincronizar()} title={estado.error}>
        <CloudAlert size={15} /> Sin sincronizar{estado.pendientes ? ` · ${estado.pendientes}` : ""} · reintentar
      </button>
    );
  }
  return (
    <button type="button" className="movil-sync" onClick={() => sincronizar()} title="Sincronizar ahora">
      {estado.sincronizando || estado.pendientes ? <RefreshCw size={15} /> : <Cloud size={15} />}
      {estado.sincronizando || estado.pendientes ? "Sincronizando…" : "Sincronizado"}
    </button>
  );
}

export function EncabezadoMovil({ alertasPendientes, onSalir }) {
  return (
    <header className="movil-encabezado">
      <div className="movil-marca">
        <strong>GANUS</strong>
        <span>Operativo</span>
      </div>
      <IndicadorSincronizacion />
      <div className="movil-encabezado__acciones">
        <span className="movil-campana" title="Alertas reportadas pendientes de gestión">
          <Bell size={19} />
          {alertasPendientes > 0 && <b>{alertasPendientes}</b>}
        </span>
        <button type="button" onClick={onSalir} aria-label="Cerrar sesión"><LogOut size={19} /></button>
      </div>
      <div className="movil-encabezado__finca"><SelectorFinca /></div>
    </header>
  );
}

export function BarraInferior({ vista, onCambiar }) {
  return (
    <nav className="movil-barra">
      <button type="button" className={vista === "buzon" ? "activo" : ""} onClick={() => onCambiar("buzon")}>
        <ListChecks size={22} /><span>Tareas</span>
      </button>
      <button type="button" className="movil-barra__alerta" onClick={() => onCambiar("alerta")}>
        <Plus size={26} /><span>Alerta</span>
      </button>
      <button type="button" className={vista === "historial" ? "activo" : ""} onClick={() => onCambiar("historial")}>
        <History size={22} /><span>Historial</span>
      </button>
    </nav>
  );
}

/** Capturas registradas por el operador. */
export function HistorialCapturas({ respuestas, activos }) {
  const nombre = (id) => activos.find((activo) => activo.id === id)?.nombre ?? "—";
  return (
    <div className="movil-historial">
      <h3 className="movil-subtitulo">Mis registros <span>{respuestas.length}</span></h3>
      <ul className="movil-lista">
        {respuestas.map((respuesta) => (
          <li key={respuesta.id} className="movil-historial__item">
            <div className="movil-lista__texto">
              <strong>{respuesta.templateName}</strong>
              <span>{nombre(respuesta.context?.primaryAsset)} · {respuesta.context?.recordCode}</span>
              <small>{new Date(respuesta.createdAt).toLocaleString("es-CO")}</small>
            </div>
          </li>
        ))}
        {!respuestas.length && <li className="plan-vacio">Aún no ha registrado capturas.</li>}
      </ul>
    </div>
  );
}
