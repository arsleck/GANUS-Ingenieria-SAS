import { useMemo, useState } from "react";
import { Ban, CheckCircle2, Clock, FileText, Pencil, Send, ShieldCheck } from "lucide-react";

import Modal from "../common/Modal";
import { SEARCH_KEYS } from "../../constants/fieldEngineConstants";
import { getFieldEngineResponseById } from "../../services/fieldEngineResponseService";
import {
  ESTADOS,
  cancelarTarea,
  poblacionDeTarea,
  publicarParaCampo,
  validarYMarcar,
} from "../../services/planificacionService";

/**
 * Consulta de una tarea: datos, población con su avance de captura,
 * historial de estados y, si se permite, acciones de gestión.
 * Seguimiento Operativo la usa en modo consulta (SO-03).
 */
export default function DetalleTarea({ tarea, onClose, onEditar, onVerRespuesta, soloConsulta = false }) {
  const [error, setError] = useState("");
  const poblacion = useMemo(() => poblacionDeTarea(tarea), [tarea]);
  const claves = SEARCH_KEYS.filter((clave) => tarea.clavesBusqueda?.includes(clave.id)).map((clave) => clave.name);

  const ejecutar = (accion) => {
    try {
      accion(tarea.id);
      onClose();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Modal isOpen titulo={`${tarea.codigo} · ${tarea.nombre}`} onClose={onClose}>
      <div className="plan-detalle">
        <div className="plan-detalle__estado">
          <span className={`plan-estado plan-estado--${tarea.vencida ? "vencida" : "normal"}`}>{tarea.vencida ? `${tarea.estado} · Vencida` : tarea.estado}</span>
          <span className={`plan-prioridad plan-prioridad--${tarea.prioridad}`}>{tarea.prioridad}</span>
          <span>{tarea.tipo}</span>
          {tarea.serieId && <span>Ocurrencia {tarea.ocurrencia}</span>}
        </div>

        <dl className="plan-resumen-tarea">
          <div><dt>Formulario</dt><dd>{tarea.formularioNombre} v{tarea.formularioVersion}</dd></div>
          <div><dt>Clave de búsqueda</dt><dd>{claves.join(" / ") || "—"}</dd></div>
          <div><dt>Recurso</dt><dd>{tarea.recursoNombre || "—"}</dd></div>
          <div><dt>Periodo</dt><dd>{tarea.fechaInicio.replace("T", " ")} → {tarea.fechaFin.replace("T", " ")}</dd></div>
          <div><dt>Finca</dt><dd>{tarea.finca || "—"}</dd></div>
          <div><dt>Avance</dt><dd>{tarea.avance.ejecutados} de {tarea.avance.total} activos ({tarea.avance.porcentaje}%)</dd></div>
          <div className="plan-grid__full"><dt>Descripción</dt><dd>{tarea.descripcion}</dd></div>
        </dl>

        <div className="plan-progreso"><span style={{ width: `${tarea.avance.porcentaje}%` }} /></div>

        <h4>Población objetivo</h4>
        <ul className="plan-poblacion">
          {poblacion.map((activo) => {
            const ejecucion = tarea.ejecuciones?.[activo.id];
            const respuesta = ejecucion ? getFieldEngineResponseById(ejecucion.respuestaId) : null;
            return (
              <li key={activo.id} className={ejecucion ? "ejecutado" : ""}>
                <strong>{activo.nombre}</strong>
                <span>{activo.codigo} · {activo.identificador}</span>
                {ejecucion ? (
                  <small>
                    <CheckCircle2 size={12} /> {new Date(ejecucion.fecha).toLocaleString("es-CO")} · {ejecucion.usuario}
                    {respuesta && onVerRespuesta && (
                      <button type="button" className="plan-enlace" onClick={() => onVerRespuesta(respuesta)}><FileText size={12} /> Ver registro</button>
                    )}
                  </small>
                ) : <small><Clock size={12} /> Pendiente</small>}
              </li>
            );
          })}
        </ul>

        <h4>Historial</h4>
        <ol className="plan-historial">
          {[...tarea.historial].reverse().map((item, i) => (
            <li key={`${item.fecha}-${i}`}>
              <strong>{item.accion}</strong> · {new Date(item.fecha).toLocaleString("es-CO")} · {item.usuario}
              {item.detalle && <small>{item.detalle}</small>}
            </li>
          ))}
        </ol>

        {error && <p className="plan-error">{error}</p>}

        {!soloConsulta && (
          <div className="plan-acciones">
            {[ESTADOS.BORRADOR, ESTADOS.VALIDADA].includes(tarea.estado) && (
              <button type="button" className="plan-btn plan-btn--suave" onClick={() => onEditar(tarea)}><Pencil size={15} /> Editar</button>
            )}
            {tarea.estado === ESTADOS.BORRADOR && (
              <button type="button" className="plan-btn plan-btn--suave" onClick={() => ejecutar(validarYMarcar)}><ShieldCheck size={15} /> Validar</button>
            )}
            {tarea.estado === ESTADOS.VALIDADA && (
              <button type="button" className="plan-btn" onClick={() => ejecutar(publicarParaCampo)}><Send size={15} /> Publicar para campo</button>
            )}
            {![ESTADOS.COMPLETADA, ESTADOS.CANCELADA].includes(tarea.estado) && (
              <button type="button" className="plan-btn plan-btn--peligro" onClick={() => ejecutar((id) => cancelarTarea(id, "Cancelada desde Planificación."))}><Ban size={15} /> Cancelar tarea</button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
