import { useState } from "react";
import { Link } from "react-router-dom";
import { Lightbulb, Send } from "lucide-react";

import { datosDelAsesor, prioridades, responder } from "../../services/asesorService";

const CONSULTAS = ["¿Qué tareas están vencidas?", "¿Quién tiene más tareas pendientes?", "¿Qué animales requieren atención?"];

/**
 * Advisory operacional dentro de Seguimiento: lo que conviene
 * atender primero y una consulta rápida al asesor ("¿Qué desea
 * saber?"), con los mismos datos del módulo Advisory.
 */
export default function AsesorOperacional({ version }) {
  const [pregunta, setPregunta] = useState("");
  const [respuesta, setRespuesta] = useState(null);
  // `version` cambia con cada tarea o captura y vuelve a calcular las prioridades.
  const lista = prioridades(datosDelAsesor()).slice(0, 4);

  const consultar = (texto) => {
    if (!String(texto).trim()) return;
    setRespuesta(responder(texto));
    setPregunta("");
  };

  return (
    <section className="plan-card asesor-operacional" data-version={version}>
      <header>
        <h3><Lightbulb size={18} /> Advisory operacional</h3>
        <Link to="/advisory">Abrir Advisory →</Link>
      </header>
      <div className="asesor-operacional__cuerpo">
        <div>
          <h4>Qué atender primero</h4>
          {lista.length ? (
            <ol className="asesor-prioridades">
              {lista.map((item) => (
                <li key={item.titulo} className={item.nivel}>
                  <div>
                    <strong>{item.titulo}</strong>
                    <p>{item.detalle}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : <p className="plan-vacio">No hay tareas vencidas, alertas abiertas ni riesgos detectados.</p>}
        </div>
        <div className="asesor-chat">
          <h4>¿Qué desea saber?</h4>
          <form className="asesor-pregunta" onSubmit={(e) => { e.preventDefault(); consultar(pregunta); }}>
            <input value={pregunta} onChange={(e) => setPregunta(e.target.value)} placeholder="Ej.: ¿Qué tareas están vencidas?" aria-label="Pregunta para el asesor" />
            <button type="submit" className="plan-btn" aria-label="Consultar"><Send size={16} /></button>
          </form>
          <div className="asesor-sugerencias">
            {CONSULTAS.map((consulta) => <button key={consulta} type="button" onClick={() => consultar(consulta)}>{consulta}</button>)}
          </div>
          {respuesta && (
            <article className="asesor-respuesta" aria-live="polite">
              <small>{respuesta.pregunta}</small>
              <strong>{respuesta.titulo}</strong>
              <p>{respuesta.texto}</p>
              {respuesta.items.length > 0 && <ul>{respuesta.items.slice(0, 6).map((item, indice) => <li key={indice}>{item}</li>)}</ul>}
              {respuesta.accion && <Link to={respuesta.accion.ruta}>{respuesta.accion.texto} →</Link>}
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
