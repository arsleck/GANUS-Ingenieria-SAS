import { useState } from "react";
import { Check, Target } from "lucide-react";

import {
  CATALOGO_INDICADORES,
  SELECCION_SUGERIDA,
  guardarConfiguracionIndicadores,
  obtenerConfiguracionIndicadores,
} from "../../services/indicadoresNegocioService";

import "./SelectorIndicadores.css";

const CATEGORIAS = [...new Set(CATALOGO_INDICADORES.map((indicador) => indicador.categoria))];

/**
 * Selección de los indicadores del negocio y sus metas. Se usa en
 * el onboarding del administrador y para editarlos después desde
 * Organización o el Dashboard.
 */
export default function SelectorIndicadores({ onGuardado, onCancelar, textoGuardar = "Guardar indicadores", permitirSugeridos = false }) {
  const [configuracion] = useState(() => obtenerConfiguracionIndicadores());
  const [seleccion, setSeleccion] = useState(() => configuracion?.seleccion ?? SELECCION_SUGERIDA);
  const [metas, setMetas] = useState(() => configuracion?.metas ?? {});
  const [error, setError] = useState("");

  const alternar = (id) => {
    setError("");
    setSeleccion((actual) => (actual.includes(id) ? actual.filter((item) => item !== id) : [...actual, id]));
  };

  const guardar = (ids = seleccion, metasGuardar = metas) => {
    try {
      onGuardado?.(guardarConfiguracionIndicadores(ids, metasGuardar));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="selector-indicadores">
      <p className="selector-indicadores__ayuda">
        Marque los indicadores que quiere seguir en el Dashboard. Si define una meta, el indicador se verá en
        <span className="selector-indicadores__ok"> verde</span> cuando la cumpla y en
        <span className="selector-indicadores__alerta"> rojo</span> cuando no.
      </p>

      {CATEGORIAS.map((categoria) => (
        <fieldset key={categoria} className="selector-indicadores__grupo">
          <legend>{categoria}</legend>
          {CATALOGO_INDICADORES.filter((indicador) => indicador.categoria === categoria).map((indicador) => {
            const activo = seleccion.includes(indicador.id);
            return (
              <div key={indicador.id} className={`selector-indicadores__item ${activo ? "activo" : ""}`}>
                <button type="button" className="selector-indicadores__toggle" onClick={() => alternar(indicador.id)} aria-pressed={activo}>
                  <span className="selector-indicadores__check">{activo && <Check size={14} />}</span>
                  <span>
                    <strong>{indicador.nombre}</strong>
                    <small>{indicador.descripcion}</small>
                  </span>
                </button>
                {activo && (
                  <label className="selector-indicadores__meta">
                    <Target size={14} />
                    Meta {indicador.mejor === "bajo" ? "máx." : "mín."}
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={metas[indicador.id] ?? ""}
                      placeholder="Opcional"
                      onChange={(e) => setMetas({ ...metas, [indicador.id]: e.target.value })}
                    />
                    <span>{indicador.unidad}</span>
                  </label>
                )}
              </div>
            );
          })}
        </fieldset>
      ))}

      {error && <p className="selector-indicadores__error">{error}</p>}

      <div className="selector-indicadores__acciones">
        <span>{seleccion.length} indicador(es) seleccionado(s)</span>
        {permitirSugeridos && (
          <button type="button" className="btn-cancelar" onClick={() => guardar(SELECCION_SUGERIDA, {})}>Usar los sugeridos</button>
        )}
        {onCancelar && <button type="button" className="btn-cancelar" onClick={onCancelar}>Cancelar</button>}
        <button type="button" className="btn-guardar" onClick={() => guardar()}>{textoGuardar}</button>
      </div>
    </div>
  );
}
