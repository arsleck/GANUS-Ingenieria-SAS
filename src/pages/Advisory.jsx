import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Info, Send } from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import PageHeader from "../components/common/PageHeader";

import { EVENTO_CONTEXTO, obtenerFincaContexto } from "../services/contextoService";
import { EVENTO_ESTRATEGIA } from "../services/estrategiaService";
import { EVENTO_INDICADORES } from "../services/indicadoresNegocioService";
import { EVENTO_PLANIFICACION } from "../services/planificacionService";
import { EVENTO_SINCRONIZACION } from "../services/sincronizacionService";
import { SUGERENCIAS, datosDelAsesor, estadoGeneral, prioridades, responder } from "../services/asesorService";

import "../styles/planificacion.css";
import "../styles/estrategia.css";

const EVENTOS = [EVENTO_ESTRATEGIA, EVENTO_INDICADORES, EVENTO_PLANIFICACION, EVENTO_SINCRONIZACION, "activos-updated", "field-engine-updated", "ganus-alertas-actualizadas"];
const ICONO_ESTADO = { critico: AlertTriangle, atencion: Info, "": CheckCircle2 };

/**
 * Advisory (fase 2): asesor operativo. Prioriza lo que conviene
 * atender y responde consultas con los datos actuales de la finca.
 */
export default function Advisory() {
  const [version, setVersion] = useState(0);
  const [finca, setFinca] = useState(() => obtenerFincaContexto());
  const [pregunta, setPregunta] = useState("");
  const [conversacion, setConversacion] = useState([]);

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
  const lista = useMemo(() => prioridades(datosDelAsesor()), [version, finca]);
  const estado = estadoGeneral(lista);
  const IconoEstado = ICONO_ESTADO[estado.clase];

  const consultar = (texto) => {
    if (!String(texto).trim()) return;
    setConversacion((anteriores) => [responder(texto), ...anteriores].slice(0, 20));
    setPregunta("");
  };

  return (
    <>
      <Sidebar />
      <Navbar />
      <main className="planificacion estrategia">
        <PageHeader
          title="Advisory · Asesor operativo"
          description={`Prioridades y respuestas calculadas con los datos actuales${finca ? ` de ${finca}` : ""}. Funciona sin conexión.`}
        />

        <div className="asesor">
          <section className="plan-card">
            <header>
              <h3>Qué atender primero</h3>
              <span>{lista.length ? `${lista.length} asuntos` : "Sin pendientes"}</span>
            </header>
            <div className={`asesor-estado ${estado.clase}`}>
              <IconoEstado size={22} />
              <div>
                <strong>{estado.texto}</strong>
                <span>Se recalcula con cada tarea, captura, alerta o cambio de finca.</span>
              </div>
            </div>
            {lista.length ? (
              <ol className="asesor-prioridades">
                {lista.map((item) => (
                  <li key={item.titulo} className={item.nivel}>
                    <div>
                      <strong>{item.titulo}</strong>
                      <p>{item.detalle}</p>
                      <Link to={item.accion.ruta}>{item.accion.texto} →</Link>
                    </div>
                  </li>
                ))}
              </ol>
            ) : <p className="plan-vacio">No hay tareas vencidas, alertas abiertas ni riesgos detectados.</p>}
          </section>

          <section className="plan-card asesor-chat">
            <header>
              <h3>Consultar al asesor</h3>
            </header>
            <form className="asesor-pregunta" onSubmit={(e) => { e.preventDefault(); consultar(pregunta); }}>
              <input value={pregunta} onChange={(e) => setPregunta(e.target.value)} placeholder="Ej.: ¿Qué tareas están vencidas?" aria-label="Pregunta para el asesor" />
              <button type="submit" className="plan-btn" aria-label="Consultar"><Send size={16} /></button>
            </form>
            <div className="asesor-sugerencias">
              {SUGERENCIAS.map((sugerencia) => <button key={sugerencia} type="button" onClick={() => consultar(sugerencia)}>{sugerencia}</button>)}
            </div>
            <div className="asesor-respuestas" aria-live="polite">
              {conversacion.map((respuesta) => (
                <article key={respuesta.fecha + respuesta.pregunta} className="asesor-respuesta">
                  <small>{respuesta.pregunta}</small>
                  <strong>{respuesta.titulo}</strong>
                  <p>{respuesta.texto}</p>
                  {respuesta.items.length > 0 && <ul>{respuesta.items.map((item, indice) => <li key={indice}>{item}</li>)}</ul>}
                  {respuesta.accion && <Link to={respuesta.accion.ruta}>{respuesta.accion.texto} →</Link>}
                </article>
              ))}
              {!conversacion.length && <p className="plan-vacio">Escriba una pregunta o elija una sugerencia.</p>}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
