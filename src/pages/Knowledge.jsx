import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Flag, Lightbulb, Pencil, Plus, ShieldAlert, Target, Trash2 } from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import PageHeader from "../components/common/PageHeader";
import Modal from "../components/common/Modal";

import { EVENTO_CONTEXTO, obtenerFincaContexto } from "../services/contextoService";
import { EVENTO_INDICADORES, CATALOGO_INDICADORES } from "../services/indicadoresNegocioService";
import { EVENTO_PLANIFICACION } from "../services/planificacionService";
import { EVENTO_SINCRONIZACION } from "../services/sincronizacionService";
import {
  ESTADOS_OBJETIVO,
  EVENTO_ESTRATEGIA,
  OPERADORES,
  TIPOS_HALLAZGO,
  cambiarEstadoReglaNegocio,
  describirCondicion,
  diagnosticoEstrategico,
  eliminarObjetivo,
  eliminarReglaNegocio,
  evaluarRegla,
  guardarObjetivo,
  guardarReglaNegocio,
  objetivoNuevo,
  obtenerObjetivos,
  obtenerReglasNegocio,
  reglaNegocioNueva,
} from "../services/estrategiaService";
import { permisosDeSesion } from "../services/permissionGuard";
import { formatearFecha } from "../utils/fecha";

import "../styles/planificacion.css";
import "../styles/estrategia.css";

const CLASE_ESTADO = {
  [ESTADOS_OBJETIVO.CUMPLIDO]: "ok",
  [ESTADOS_OBJETIVO.EN_CURSO]: "curso",
  [ESTADOS_OBJETIVO.EN_RIESGO]: "riesgo",
  [ESTADOS_OBJETIVO.VENCIDO]: "riesgo",
  [ESTADOS_OBJETIVO.SIN_DATOS]: "neutro",
};

const EVENTOS = [EVENTO_ESTRATEGIA, EVENTO_INDICADORES, EVENTO_PLANIFICACION, EVENTO_SINCRONIZACION, "activos-updated", "field-engine-updated", "ganus-alertas-actualizadas"];

/**
 * Knowledge (fase 2): tablero estratégico. Convierte los indicadores
 * definidos en el onboarding en objetivos con meta y en reglas de
 * negocio que detectan riesgos y oportunidades.
 */
export default function Knowledge() {
  const permisos = permisosDeSesion("Knowledge");
  const [version, setVersion] = useState(0);
  const [finca, setFinca] = useState(() => obtenerFincaContexto());
  const [editandoObjetivo, setEditandoObjetivo] = useState(null);
  const [editandoRegla, setEditandoRegla] = useState(null);

  useEffect(() => {
    const refrescar = () => setVersion((v) => v + 1);
    const cambiarFinca = () => {
      setFinca(obtenerFincaContexto());
      refrescar();
    };
    EVENTOS.forEach((evento) => window.addEventListener(evento, refrescar));
    window.addEventListener(EVENTO_CONTEXTO, cambiarFinca);
    return () => {
      EVENTOS.forEach((evento) => window.removeEventListener(evento, refrescar));
      window.removeEventListener(EVENTO_CONTEXTO, cambiarFinca);
    };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const diagnostico = useMemo(() => diagnosticoEstrategico(), [version, finca]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reglas = useMemo(() => obtenerReglasNegocio(), [version]);
  const porId = Object.fromEntries(diagnostico.indicadores.map((indicador) => [indicador.id, indicador]));
  const { resumen } = diagnostico;

  const confirmarYEliminar = (texto, accion) => {
    if (window.confirm(texto)) accion();
  };

  return (
    <>
      <Sidebar />
      <Navbar />
      <main className="planificacion estrategia">
        <PageHeader
          title="Knowledge · Dashboard estratégico"
          description={`Objetivos y reglas del negocio evaluados con los indicadores definidos en el onboarding${finca ? ` · ${finca}` : ""}`}
          actions={permisos.crear ? (
            <>
              <button type="button" className="plan-btn plan-btn--suave" onClick={() => setEditandoRegla({ datos: reglaNegocioNueva() })}><Plus size={16} /> Nueva regla</button>
              <button type="button" className="plan-btn" onClick={() => setEditandoObjetivo({ datos: objetivoNuevo() })}><Plus size={16} /> Nuevo objetivo</button>
            </>
          ) : null}
        />

        <section className="estrategia-resumen">
          <Tarjeta icono={Target} titulo="Objetivos" valor={resumen.objetivos} detalle={`${resumen.cumplidos} cumplidos · ${resumen.enCurso} en curso`} />
          <Tarjeta icono={Flag} titulo="Objetivos en riesgo" valor={resumen.enRiesgo} detalle={resumen.sinDatos ? `${resumen.sinDatos} sin datos aún` : "Frente a su meta"} tono={resumen.enRiesgo ? "riesgo" : "ok"} />
          <Tarjeta icono={ShieldAlert} titulo="Riesgos detectados" valor={resumen.riesgos} detalle={`${resumen.reglasActivas} reglas activas`} tono={resumen.riesgos ? "riesgo" : "ok"} />
          <Tarjeta icono={Lightbulb} titulo="Oportunidades" valor={resumen.oportunidades} detalle="Logros y condiciones favorables" tono="ok" />
        </section>

        <section className="plan-card">
          <header>
            <h3>Objetivos estratégicos</h3>
            <span>Meta y avance frente al valor real de cada indicador</span>
          </header>
          {diagnostico.objetivos.length ? (
            <div className="estrategia-objetivos">
              {diagnostico.objetivos.map((objetivo) => (
                <article key={objetivo.id} className={`estrategia-objetivo estrategia-objetivo--${CLASE_ESTADO[objetivo.estado]}`}>
                  <div className="estrategia-objetivo__cabecera">
                    <strong>{objetivo.nombre}</strong>
                    <span className={`estrategia-chip estrategia-chip--${CLASE_ESTADO[objetivo.estado]}`}>{objetivo.estado}</span>
                  </div>
                  <p>{porId[objetivo.indicadorId]?.nombre ?? objetivo.indicadorId}</p>
                  <div className="estrategia-objetivo__valores">
                    <span><small>Actual</small>{objetivo.valor === null ? "—" : `${porId[objetivo.indicadorId].texto} ${porId[objetivo.indicadorId].unidad}`}</span>
                    <span><small>Meta</small>{porId[objetivo.indicadorId]?.mejor === "bajo" ? "≤ " : "≥ "}{objetivo.meta} {porId[objetivo.indicadorId]?.unidad}</span>
                  </div>
                  <div className="plan-progreso" aria-label={`Avance ${objetivo.avance ?? 0} %`}><span style={{ width: `${objetivo.avance ?? 0}%` }} /></div>
                  <footer>
                    <small>{objetivo.fechaLimite ? `Hasta ${formatearFecha(objetivo.fechaLimite)}` : "Sin fecha límite"}{objetivo.responsable ? ` · ${objetivo.responsable}` : ""}</small>
                    {(permisos.editar || permisos.desactivar) && (
                      <span className="estrategia-acciones">
                        {permisos.editar && <button type="button" aria-label="Editar objetivo" onClick={() => setEditandoObjetivo({ id: objetivo.id, datos: obtenerObjetivos().find((o) => o.id === objetivo.id) })}><Pencil size={14} /></button>}
                        {permisos.desactivar && <button type="button" aria-label="Eliminar objetivo" onClick={() => confirmarYEliminar(`¿Eliminar el objetivo «${objetivo.nombre}»?`, () => eliminarObjetivo(objetivo.id))}><Trash2 size={14} /></button>}
                      </span>
                    )}
                  </footer>
                </article>
              ))}
            </div>
          ) : <p className="plan-vacio">Aún no hay objetivos estratégicos. Cree el primero con su indicador y su meta.</p>}
        </section>

        <section className="plan-card">
          <header>
            <h3>Hallazgos: riesgos y oportunidades</h3>
            <Link to="/advisory" className="plan-btn plan-btn--texto">Ver recomendaciones en Advisory</Link>
          </header>
          {diagnostico.hallazgos.length ? (
            <ul className="estrategia-hallazgos">
              {diagnostico.hallazgos.map((hallazgo) => (
                <li key={hallazgo.id} className={hallazgo.tipo === TIPOS_HALLAZGO.RIESGO ? "riesgo" : "ok"}>
                  {hallazgo.tipo === TIPOS_HALLAZGO.RIESGO ? <ShieldAlert size={18} /> : <CheckCircle2 size={18} />}
                  <div>
                    <strong>{hallazgo.titulo}</strong>
                    <p>{hallazgo.evidencia}</p>
                    <p className="estrategia-recomendacion">{hallazgo.recomendacion}</p>
                    <small>{hallazgo.tipo} · {hallazgo.origen}</small>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="plan-vacio">Ninguna regla se cumple con los datos actuales y no hay objetivos en riesgo.</p>}
        </section>

        <section className="plan-card plan-tabla">
          <header>
            <h3>Reglas de negocio</h3>
            <span>Se evalúan con cada cambio en los datos</span>
          </header>
          <div className="plan-tabla__scroll">
            <table>
              <thead>
                <tr><th>Regla</th><th>Condición</th><th>Tipo</th><th>Ahora</th><th>Activa</th>{(permisos.editar || permisos.desactivar) && <th aria-label="Acciones" />}</tr>
              </thead>
              <tbody>
                {reglas.map((regla) => {
                  const indicador = porId[regla.indicadorId];
                  const cumple = evaluarRegla(regla, indicador);
                  return (
                    <tr key={regla.id} className="estrategia-fila">
                      <td><strong>{regla.nombre}</strong><small>{regla.recomendacion}</small></td>
                      <td>{describirCondicion(regla, indicador)}<small>Valor actual: {indicador ? `${indicador.texto} ${indicador.unidad}` : "—"}</small></td>
                      <td><span className={`estrategia-chip estrategia-chip--${regla.tipo === TIPOS_HALLAZGO.RIESGO ? "riesgo" : "ok"}`}>{regla.tipo}</span></td>
                      <td>{!regla.activa ? "—" : cumple ? <strong className="estrategia-dispara">Se cumple</strong> : "No se cumple"}</td>
                      <td>
                        <input type="checkbox" checked={regla.activa} disabled={!permisos.editar} aria-label={`Activar ${regla.nombre}`} onChange={(e) => cambiarEstadoReglaNegocio(regla.id, e.target.checked)} />
                      </td>
                      {(permisos.editar || permisos.desactivar) && (
                        <td className="estrategia-acciones">
                          {permisos.editar && <button type="button" aria-label="Editar regla" onClick={() => setEditandoRegla({ id: regla.id, datos: regla })}><Pencil size={14} /></button>}
                          {permisos.desactivar && <button type="button" aria-label="Eliminar regla" onClick={() => confirmarYEliminar(`¿Eliminar la regla «${regla.nombre}»?`, () => eliminarReglaNegocio(regla.id))}><Trash2 size={14} /></button>}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!reglas.length && <p className="plan-vacio">No hay reglas de negocio.</p>}
          </div>
        </section>

        <section className="plan-card">
          <header>
            <h3>Indicadores del negocio</h3>
            <span>Catálogo completo; <b>Dashboard</b> marca los elegidos en el onboarding</span>
          </header>
          <div className="estrategia-indicadores">
            {diagnostico.indicadores.map((indicador) => (
              <article key={indicador.id} className={indicador.estado ? `estrategia-indicador--${indicador.estado}` : ""}>
                <small>{indicador.categoria}{indicador.enDashboard ? " · Dashboard" : ""}</small>
                <strong>{indicador.texto} <span>{indicador.valor === null ? "" : indicador.unidad}</span></strong>
                <p>{indicador.nombre}</p>
                <small>{indicador.textoMeta || indicador.detalle}</small>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Modal isOpen={Boolean(editandoObjetivo)} titulo={editandoObjetivo?.id ? "Editar objetivo" : "Nuevo objetivo estratégico"} onClose={() => setEditandoObjetivo(null)}>
        {editandoObjetivo && <FormularioObjetivo inicial={editandoObjetivo.datos} onGuardar={(datos) => { guardarObjetivo(datos, editandoObjetivo.id); setEditandoObjetivo(null); }} onCancelar={() => setEditandoObjetivo(null)} />}
      </Modal>
      <Modal isOpen={Boolean(editandoRegla)} titulo={editandoRegla?.id ? "Editar regla de negocio" : "Nueva regla de negocio"} onClose={() => setEditandoRegla(null)}>
        {editandoRegla && <FormularioRegla inicial={editandoRegla.datos} onGuardar={(datos) => { guardarReglaNegocio(datos, editandoRegla.id); setEditandoRegla(null); }} onCancelar={() => setEditandoRegla(null)} />}
      </Modal>
    </>
  );
}

function Tarjeta({ icono: Icono, titulo, valor, detalle, tono = "" }) {
  return (
    <article className={`plan-card estrategia-tarjeta ${tono ? `estrategia-tarjeta--${tono}` : ""}`}>
      <Icono size={22} />
      <div>
        <span>{titulo}</span>
        <strong>{valor}</strong>
        <small>{detalle}</small>
      </div>
    </article>
  );
}

const unidadDe = (id) => CATALOGO_INDICADORES.find((indicador) => indicador.id === id)?.unidad ?? "";

/** Formulario con manejo de errores común a objetivos y reglas. */
function useFormulario(inicial, onGuardar) {
  const [datos, setDatos] = useState(() => ({ ...inicial }));
  const [error, setError] = useState("");
  const cambiar = (campo) => (evento) => setDatos({ ...datos, [campo]: evento.target.type === "checkbox" ? evento.target.checked : evento.target.value });
  const enviar = (evento) => {
    evento.preventDefault();
    try {
      onGuardar(datos);
    } catch (falla) {
      setError(falla.message);
    }
  };
  return { datos, error, cambiar, enviar };
}

function FormularioObjetivo({ inicial, onGuardar, onCancelar }) {
  const { datos, error, cambiar, enviar } = useFormulario(inicial, onGuardar);
  return (
    <form className="estrategia-form" onSubmit={enviar}>
      <label>Nombre del objetivo<input value={datos.nombre} onChange={cambiar("nombre")} placeholder="Ej.: Reducir la mortalidad del hato" /></label>
      <label>Indicador que lo mide
        <select value={datos.indicadorId} onChange={cambiar("indicadorId")}>
          {CATALOGO_INDICADORES.map((indicador) => <option key={indicador.id} value={indicador.id}>{indicador.nombre} ({indicador.unidad})</option>)}
        </select>
      </label>
      <div className="estrategia-form__fila">
        <label>Meta ({unidadDe(datos.indicadorId)})<input type="number" step="any" value={datos.meta} onChange={cambiar("meta")} /></label>
        <label>Fecha límite<input type="date" value={datos.fechaLimite} onChange={cambiar("fechaLimite")} /></label>
      </div>
      <label>Responsable<input value={datos.responsable} onChange={cambiar("responsable")} placeholder="Cargo o persona" /></label>
      <small className="estrategia-form__ayuda">
        {CATALOGO_INDICADORES.find((i) => i.id === datos.indicadorId)?.mejor === "bajo"
          ? "Para este indicador lo mejor es bajar: el objetivo se cumple al quedar en la meta o por debajo."
          : "El objetivo se cumple al alcanzar la meta o superarla."}
      </small>
      {error && <p className="estrategia-form__error" role="alert">{error}</p>}
      <div className="estrategia-form__acciones">
        <button type="button" className="plan-btn plan-btn--texto" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="plan-btn">Guardar objetivo</button>
      </div>
    </form>
  );
}

function FormularioRegla({ inicial, onGuardar, onCancelar }) {
  const { datos, error, cambiar, enviar } = useFormulario(inicial, onGuardar);
  return (
    <form className="estrategia-form" onSubmit={enviar}>
      <label>Nombre de la regla<input value={datos.nombre} onChange={cambiar("nombre")} placeholder="Ej.: Mortalidad elevada" /></label>
      <label>Cuando el indicador
        <select value={datos.indicadorId} onChange={cambiar("indicadorId")}>
          {CATALOGO_INDICADORES.map((indicador) => <option key={indicador.id} value={indicador.id}>{indicador.nombre}</option>)}
        </select>
      </label>
      <div className="estrategia-form__fila">
        <label>sea
          <select value={datos.operador} onChange={cambiar("operador")}>
            {OPERADORES.map((operador) => <option key={operador.id} value={operador.id}>{operador.nombre}</option>)}
          </select>
        </label>
        <label>Valor ({unidadDe(datos.indicadorId)})<input type="number" step="any" value={datos.umbral} onChange={cambiar("umbral")} /></label>
      </div>
      <label>se registra un
        <select value={datos.tipo} onChange={cambiar("tipo")}>
          {Object.values(TIPOS_HALLAZGO).map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}
        </select>
      </label>
      <label>con la recomendación<textarea rows={3} value={datos.recomendacion} onChange={cambiar("recomendacion")} placeholder="Qué debe hacer el equipo cuando se cumple" /></label>
      <label className="estrategia-form__check"><input type="checkbox" checked={datos.activa} onChange={cambiar("activa")} /> Regla activa</label>
      {error && <p className="estrategia-form__error" role="alert">{error}</p>}
      <div className="estrategia-form__acciones">
        <button type="button" className="plan-btn plan-btn--texto" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="plan-btn">Guardar regla</button>
      </div>
    </form>
  );
}
