import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Boxes, FlaskConical, Info, KeyRound, Send, User } from "lucide-react";

import Modal from "../common/Modal";
import BuscadorClaveActivo from "../fieldengine/BuscadorClaveActivo";
import CondicionesMasivas, { ListaPoblacion } from "./CondicionesMasivas";
import ProbarTareaModal from "./ProbarTareaModal";
import { SEARCH_KEYS } from "../../constants/fieldEngineConstants";
import { obtenerProcesos, obtenerTiposActividad } from "../../services/organizationService";
import { obtenerLotesPorFinca, rutaSegmento } from "../../services/loteService";
import { obtenerActivos } from "../../services/activosService";
import { getPublishedTemplateById } from "../../services/fieldEngineService";
import {
  MODOS_SELECCION,
  PRIORIDADES,
  calcularAlcance,
  formulariosDisponibles,
  guardarTareaPlanificada,
  obtenerRecursos,
  publicarParaCampo,
  universoDeActivos,
  validarTarea,
  validarYMarcar,
} from "../../services/planificacionService";

const PASOS = ["Básicos", "Contexto (opcional)", "Asignación", "Consolidación"];


/**
 * Crear tarea (PL-01..PL-06) en cuatro pasos: datos básicos,
 * contexto opcional, asignación (activo o población) y
 * consolidación con vista previa, prueba y publicación.
 */
export default function AsistenteTarea({ inicial, tareaId = null, onClose, onGuardada }) {
  const [tarea, setTarea] = useState(inicial);
  const [paso, setPaso] = useState(0);
  const [error, setError] = useState("");
  const [probando, setProbando] = useState(false);

  const formularios = useMemo(() => formulariosDisponibles(), []);
  const recursos = useMemo(() => obtenerRecursos(), []);
  const procesos = useMemo(() => obtenerProcesos().filter((p) => p.active !== false), []);
  const actividades = useMemo(() => obtenerTiposActividad().filter((a) => a.active !== false), []);
  const segmentos = useMemo(() => obtenerLotesPorFinca(tarea.finca).filter((l) => l.estado === "Activo"), [tarea.finca]);
  const formulario = getPublishedTemplateById(tarea.formularioId);
  const claves = SEARCH_KEYS.filter((clave) => formulario?.searchKeys?.includes(clave.id));
  const activoUnitario = tarea.activoId ? obtenerActivos().find((a) => a.id === tarea.activoId) : null;
  const universo = useMemo(() => universoDeActivos(getPublishedTemplateById(tarea.formularioId), tarea.finca), [tarea.formularioId, tarea.finca]);

  const cambiar = (cambios) => { setTarea((actual) => ({ ...actual, ...cambios })); setError(""); };

  const elegirFormulario = (id) => {
    const elegido = getPublishedTemplateById(id);
    cambiar({
      formularioId: id,
      nombre: tarea.nombre || elegido?.name || "",
      procesoId: tarea.procesoId || elegido?.processId || "",
      actividadId: tarea.actividadId || elegido?.activityTypeId || "",
      // Conserva el activo (por ejemplo, el de una alerta) si el nuevo formulario lo admite.
      activoId: universoDeActivos(elegido, tarea.finca).some((a) => a.id === tarea.activoId) ? tarea.activoId : "",
    });
  };

  const guardar = (accion) => {
    try {
      let guardada = guardarTareaPlanificada(tarea, tareaId);
      if (accion === "validar" || accion === "publicar") guardada = validarYMarcar(guardada.id);
      if (accion === "publicar") guardada = publicarParaCampo(guardada.id);
      onGuardada?.(guardada);
    } catch (e) {
      setError(e.message);
    }
  };

  const errores = paso === 3 ? validarTarea(tarea) : [];
  const alcance = paso === 3 && tarea.formularioId ? calcularAlcance(tarea) : null;
  const nombreDe = (lista, id, campo = "name") => lista.find((item) => item.id === id)?.[campo] ?? "—";

  return (
    <Modal isOpen titulo={tareaId ? "Editar tarea" : "Crear tarea"} onClose={onClose}>
      <div className="plan-asistente">
        <ol className="plan-pasos">
          {PASOS.map((nombre, i) => (
            <li key={nombre} className={i === paso ? "actual" : i < paso ? "hecho" : ""}>
              <button type="button" onClick={() => setPaso(i)}><span>{i + 1}</span>{nombre}</button>
            </li>
          ))}
        </ol>

        {paso === 0 && (
          <div className="plan-grid">
            <div className="plan-tipo plan-grid__full">
              {["Unitaria", "Masiva"].map((tipo) => (
                <button key={tipo} type="button" className={tarea.tipo === tipo ? "activo" : ""} onClick={() => cambiar({ tipo })}>
                  {tipo === "Unitaria" ? <User size={17} /> : <Boxes size={17} />} Tarea {tipo.toLowerCase()}
                </button>
              ))}
            </div>
            <label className="plan-campo plan-grid__full">
              Formulario asignado *
              <select value={tarea.formularioId} onChange={(e) => elegirFormulario(e.target.value)}>
                <option value="">Seleccionar formulario publicado</option>
                {formularios.map((f) => <option key={f.id} value={f.id}>{f.code} · {f.name} (v{f.version})</option>)}
              </select>
            </label>
            <div className="plan-campo plan-grid__full">
              Clave de búsqueda <small>(no editable: proviene del formulario)</small>
              <div className="plan-solo-lectura">
                <KeyRound size={15} />
                {claves.length ? claves.map((c) => c.name).join(" / ") : "Seleccione un formulario"}
              </div>
            </div>
            <label className="plan-campo plan-grid__full">
              Nombre de la tarea
              <input value={tarea.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} placeholder="Ej. Pesaje mensual" />
            </label>
            <label className="plan-campo plan-grid__full">
              Asignar a recurso *
              <select value={tarea.recursoId} onChange={(e) => cambiar({ recursoId: e.target.value })}>
                <option value="">Seleccionar operador / supervisor</option>
                {recursos.map((r) => <option key={r.id} value={r.id}>{r.nombre} · {r.rol}</option>)}
              </select>
            </label>
            <label className="plan-campo plan-grid__full">
              Descripción *
              <textarea rows={2} value={tarea.descripcion} onChange={(e) => cambiar({ descripcion: e.target.value })} placeholder="Explique al recurso qué debe realizar" />
            </label>
            <label className="plan-campo">
              Fecha inicial *
              <input type="datetime-local" value={tarea.fechaInicio} onChange={(e) => cambiar({ fechaInicio: e.target.value })} />
            </label>
            <label className="plan-campo">
              Fecha final *
              <input type="datetime-local" value={tarea.fechaFin} onChange={(e) => cambiar({ fechaFin: e.target.value })} />
            </label>
            <label className="plan-campo">
              Prioridad *
              <select value={tarea.prioridad} onChange={(e) => cambiar({ prioridad: e.target.value })}>
                {PRIORIDADES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
          </div>
        )}

        {paso === 1 && (
          <div className="plan-grid">
            <p className="plan-ayuda plan-grid__full"><Info size={15} /> Estos campos aportan contexto y claves de análisis; no determinan la población objetivo.</p>
            <label className="plan-campo">
              Proceso
              <select value={tarea.procesoId} onChange={(e) => cambiar({ procesoId: e.target.value, actividadId: "" })}>
                <option value="">Sin proceso</option>
                {procesos.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label className="plan-campo">
              Actividad
              <select value={tarea.actividadId} onChange={(e) => cambiar({ actividadId: e.target.value })}>
                <option value="">Sin actividad</option>
                {actividades.filter((a) => !tarea.procesoId || (a.processIds ?? [a.processId]).includes(tarea.procesoId)).map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </label>
            <label className="plan-campo plan-grid__full">
              Segmento geográfico
              <select value={tarea.segmentoId} onChange={(e) => cambiar({ segmentoId: e.target.value })}>
                <option value="">Toda la finca</option>
                {segmentos.map((s) => <option key={s.id} value={s.id}>{rutaSegmento(s)}</option>)}
              </select>
            </label>
          </div>
        )}

        {paso === 2 && (
          !tarea.formularioId ? (
            <p className="plan-vacio">Seleccione primero el formulario en el paso 1.</p>
          ) : tarea.tipo === "Unitaria" ? (
            <div className="plan-unitaria">
              <h4>Activo objetivo</h4>
              <p className="plan-ayuda">Una tarea unitaria no tiene población: tiene un activo objetivo, identificado con la clave del formulario.</p>
              <BuscadorClaveActivo
                claves={formulario?.searchKeys}
                activo={activoUnitario}
                universo={universo}
                onSeleccionar={(activo) => cambiar({ activoId: activo?.id ?? "" })}
              />
            </div>
          ) : (
            <>
              <CondicionesMasivas tarea={tarea} onChange={cambiar} />
              <div className="plan-periodicidad">
                <label className="plan-check">
                  <input type="checkbox" checked={tarea.periodicidad.activa} onChange={(e) => cambiar({ periodicidad: { ...tarea.periodicidad, activa: e.target.checked } })} />
                  Repetir la tarea (periodicidad)
                </label>
                {tarea.periodicidad.activa && (
                  <div className="plan-grid">
                    <label className="plan-campo">
                      Cada (días)
                      <input type="number" min="1" value={tarea.periodicidad.cadaDias} onChange={(e) => cambiar({ periodicidad: { ...tarea.periodicidad, cadaDias: e.target.value } })} />
                    </label>
                    <label className="plan-campo">
                      Número de ejecuciones <small>(vacío = sin límite)</small>
                      <input type="number" min="1" value={tarea.periodicidad.repeticiones} onChange={(e) => cambiar({ periodicidad: { ...tarea.periodicidad, repeticiones: e.target.value } })} />
                    </label>
                    <p className="plan-ayuda plan-grid__full">Cada ocurrencia vuelve a evaluar las condiciones: la población puede cambiar entre una y otra.</p>
                  </div>
                )}
              </div>
            </>
          )
        )}

        {paso === 3 && (
          <div className="plan-consolidacion">
            <h4>Vista previa</h4>
            <dl className="plan-resumen-tarea">
              <div><dt>Tarea</dt><dd>{tarea.nombre || formulario?.name || "—"} · {tarea.tipo}</dd></div>
              <div><dt>Formulario</dt><dd>{formulario ? `${formulario.name} v${formulario.version}` : "—"}</dd></div>
              <div><dt>Clave de búsqueda</dt><dd>{claves.map((c) => c.name).join(" / ") || "—"}</dd></div>
              <div><dt>Recurso</dt><dd>{nombreDe(recursos, tarea.recursoId, "nombre")}</dd></div>
              <div><dt>Fechas</dt><dd>{tarea.fechaInicio.replace("T", " ")} → {tarea.fechaFin.replace("T", " ")}</dd></div>
              <div><dt>Prioridad</dt><dd><span className={`plan-prioridad plan-prioridad--${tarea.prioridad}`}>{tarea.prioridad}</span></dd></div>
              <div><dt>Contexto</dt><dd>{[nombreDe(procesos, tarea.procesoId), nombreDe(actividades, tarea.actividadId)].filter((v) => v !== "—").join(" › ") || "—"}</dd></div>
              <div><dt>Cantidad de activos</dt><dd><strong>{alcance?.poblacion.length ?? 0}</strong>{tarea.tipo === "Masiva" && alcance ? ` de ${alcance.encontrados} encontrados` : ""}</dd></div>
              {tarea.tipo === "Masiva" && (
                <>
                  <div><dt>Condiciones</dt><dd>{tarea.condiciones.modo === MODOS_SELECCION.TODOS ? "Todos los activos" : alcance?.filtros.join(" · ") || "Sin filtros"}</dd></div>
                  <div><dt>Muestra</dt><dd>{tarea.condiciones.modo === MODOS_SELECCION.PORCENTAJE ? `${tarea.condiciones.porcentaje}%` : "No aplica"}</dd></div>
                  <div><dt>Periodicidad</dt><dd>{tarea.periodicidad.activa ? `Cada ${tarea.periodicidad.cadaDias} días` : "Una sola vez"}</dd></div>
                </>
              )}
            </dl>
            {alcance && <ListaPoblacion activos={alcance.poblacion} />}
            {errores.length > 0 && (
              <ul className="plan-errores">{errores.map((e) => <li key={e}>{e}</li>)}</ul>
            )}
          </div>
        )}

        {error && <p className="plan-error">{error}</p>}

        <div className="plan-acciones">
          <button type="button" className="plan-btn plan-btn--texto" onClick={onClose}>Cancelar</button>
          <button type="button" className="plan-btn plan-btn--suave" onClick={() => guardar("borrador")}>Guardar borrador</button>
          {paso > 0 && <button type="button" className="plan-btn plan-btn--suave" onClick={() => setPaso(paso - 1)}><ArrowLeft size={15} /> Anterior</button>}
          {paso < 3 ? (
            <button type="button" className="plan-btn" onClick={() => setPaso(paso + 1)}>Siguiente: {PASOS[paso + 1]} <ArrowRight size={15} /></button>
          ) : (
            <>
              <button type="button" className="plan-btn plan-btn--suave" disabled={!tarea.formularioId} onClick={() => setProbando(true)}><FlaskConical size={15} /> Probar tarea</button>
              <button type="button" className="plan-btn plan-btn--suave" disabled={errores.length > 0} onClick={() => guardar("validar")}>Validar</button>
              <button type="button" className="plan-btn" disabled={errores.length > 0} onClick={() => guardar("publicar")}><Send size={15} /> Validar y publicar</button>
            </>
          )}
        </div>
      </div>

      {probando && <ProbarTareaModal tarea={tarea} onClose={() => setProbando(false)} />}
    </Modal>
  );
}
