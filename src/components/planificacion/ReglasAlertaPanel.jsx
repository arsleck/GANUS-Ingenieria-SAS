import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, Zap } from "lucide-react";

import Modal from "../common/Modal";
import { PRIORIDADES, formulariosDisponibles, obtenerRecursos } from "../../services/planificacionService";
import {
  EVENTO_REGLAS,
  TIPOS_ALERTA,
  alternarRegla,
  eliminarRegla,
  guardarRegla,
  nombreTipoAlerta,
  obtenerReglas,
  reglaNueva,
} from "../../services/reglasAlertaService";

const lista = (valores) => (valores.length > 1 ? `${valores.slice(0, -1).join(", ")} o ${valores.at(-1)}` : valores[0]);

/** Frase que explica la regla en lenguaje natural. */
function describirRegla(regla, formularios, recursos) {
  const tipos = regla.tiposAlerta.length ? `de ${lista(regla.tiposAlerta.map(nombreTipoAlerta))}` : "de cualquier tipo";
  const formulario = formularios.find((f) => f.id === regla.formularioId)?.name ?? "formulario no disponible";
  const recurso = recursos.find((r) => r.id === regla.recursoId)?.nombre ?? "recurso no disponible";
  return `Alerta ${tipos} con prioridad ${lista(regla.prioridades)} → "${formulario}" para ${recurso} en ${regla.plazoHoras} h`;
}

function Chips({ opciones, seleccion, onCambiar }) {
  const alternar = (id) => onCambiar(seleccion.includes(id) ? seleccion.filter((item) => item !== id) : [...seleccion, id]);
  return (
    <div className="plan-chips">
      {opciones.map(({ id, nombre }) => (
        <button key={id} type="button" className={seleccion.includes(id) ? "activo" : ""} aria-pressed={seleccion.includes(id)} onClick={() => alternar(id)}>
          {nombre}
        </button>
      ))}
    </div>
  );
}

function EditorRegla({ inicial, formularios, recursos, onGuardar, onCancelar }) {
  const [regla, setRegla] = useState(inicial);
  const [error, setError] = useState("");
  const cambiar = (campo, valor) => { setError(""); setRegla((actual) => ({ ...actual, [campo]: valor })); };

  const guardar = (e) => {
    e.preventDefault();
    try {
      guardarRegla(regla, inicial.id ?? null);
      onGuardar();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="plan-regla-editor" onSubmit={guardar}>
      <label className="plan-campo">
        Nombre de la regla
        <input value={regla.nombre} onChange={(e) => cambiar("nombre", e.target.value)} placeholder="Ej. Atención sanitaria urgente" />
      </label>

      <div className="plan-regla-paso">
        <span>1</span>
        <div>
          <strong>Cuando llegue una alerta de…</strong>
          <small>Sin selección aplica a cualquier tipo.</small>
          <Chips opciones={TIPOS_ALERTA} seleccion={regla.tiposAlerta} onCambiar={(valor) => cambiar("tiposAlerta", valor)} />
        </div>
      </div>

      <div className="plan-regla-paso">
        <span>2</span>
        <div>
          <strong>…con prioridad</strong>
          <Chips opciones={PRIORIDADES.map((p) => ({ id: p, nombre: p }))} seleccion={regla.prioridades} onCambiar={(valor) => cambiar("prioridades", valor)} />
        </div>
      </div>

      <div className="plan-regla-paso">
        <span>3</span>
        <div className="plan-grid">
          <strong className="plan-grid__full">…crear de inmediato una tarea:</strong>
          <label className="plan-campo">
            Formulario a ejecutar
            <select value={regla.formularioId} onChange={(e) => cambiar("formularioId", e.target.value)}>
              <option value="">Seleccione…</option>
              {formularios.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </label>
          <label className="plan-campo">
            Responsable
            <select value={regla.recursoId} onChange={(e) => cambiar("recursoId", e.target.value)}>
              <option value="">Seleccione…</option>
              {recursos.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
            </select>
          </label>
          <label className="plan-campo">
            Plazo para atenderla (horas)
            <input type="number" min="1" value={regla.plazoHoras} onChange={(e) => cambiar("plazoHoras", e.target.value)} />
          </label>
        </div>
      </div>

      <p className="plan-ayuda">
        La tarea se crea sobre el activo de la alerta, con su misma prioridad, y llega directo al buzón del responsable.
        Las alertas sin activo identificado siguen llegando a este panel para gestionarlas a mano.
      </p>
      {error && <p className="plan-error">{error}</p>}
      <div className="plan-acciones">
        <button type="button" className="plan-btn plan-btn--texto" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="plan-btn">Guardar regla</button>
      </div>
    </form>
  );
}

/**
 * Reglas automáticas: criterios para que una alerta de campo se
 * convierta en tarea inmediata sin intervención del planificador.
 */
export default function ReglasAlertaPanel() {
  const [reglas, setReglas] = useState(() => obtenerReglas());
  const [editando, setEditando] = useState(null);
  const formularios = useMemo(() => formulariosDisponibles(), []);
  const recursos = useMemo(() => obtenerRecursos(), []);

  useEffect(() => {
    const refrescar = () => setReglas(obtenerReglas());
    window.addEventListener(EVENTO_REGLAS, refrescar);
    return () => window.removeEventListener(EVENTO_REGLAS, refrescar);
  }, []);

  return (
    <section className="plan-card plan-reglas">
      <header>
        <h3><Zap size={16} /> Reglas automáticas</h3>
        <button type="button" className="plan-btn plan-btn--suave" onClick={() => setEditando(reglaNueva())}>
          <Plus size={14} /> Regla
        </button>
      </header>
      <p className="plan-ayuda">Convierta alertas en tareas inmediatas según su tipo y prioridad.</p>

      {reglas.length ? (
        <ul>
          {reglas.map((regla) => (
            <li key={regla.id} className={regla.activa ? "" : "inactiva"}>
              <label className="plan-interruptor" title={regla.activa ? "Desactivar" : "Activar"}>
                <input type="checkbox" checked={regla.activa} onChange={() => alternarRegla(regla.id)} />
                <span />
              </label>
              <div>
                <strong>{regla.nombre}</strong>
                <small>{describirRegla(regla, formularios, recursos)}</small>
                {regla.aplicaciones > 0 && <small className="plan-regla-uso">{regla.aplicaciones} tarea(s) generada(s)</small>}
              </div>
              <div className="plan-regla-acciones">
                <button type="button" className="plan-icono" onClick={() => setEditando(regla)} aria-label="Editar regla"><Pencil size={14} /></button>
                <button type="button" className="plan-icono" onClick={() => window.confirm(`¿Eliminar la regla "${regla.nombre}"?`) && eliminarRegla(regla.id)} aria-label="Eliminar regla"><Trash2 size={14} /></button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="plan-vacio">Aún no hay reglas. Todas las alertas se gestionan a mano.</p>
      )}

      <Modal isOpen={Boolean(editando)} titulo={editando?.id ? "Editar regla" : "Nueva regla automática"} onClose={() => setEditando(null)}>
        {editando && (
          <EditorRegla
            key={editando.id ?? "nueva"}
            inicial={editando}
            formularios={formularios}
            recursos={recursos}
            onGuardar={() => setEditando(null)}
            onCancelar={() => setEditando(null)}
          />
        )}
      </Modal>
    </section>
  );
}
