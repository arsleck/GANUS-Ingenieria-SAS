import { useMemo, useState } from "react";
import { Filter, Plus, Trash2, Users } from "lucide-react";

import {
  CAMPOS_SEGMENTACION,
  MODOS_SELECCION,
  calcularAlcance,
  opcionesDeCampo,
  universoDeActivos,
} from "../../services/planificacionService";
import { getPublishedTemplateById } from "../../services/fieldEngineService";

/**
 * Condiciones de selección de una tarea masiva (PL-04) y alcance
 * estimado (PL-05). La cantidad se calcula en vivo para que el
 * planificador la vea antes de guardar.
 */
export default function CondicionesMasivas({ tarea, onChange }) {
  const [verDetalle, setVerDetalle] = useState(false);
  const condiciones = tarea.condiciones;
  const universo = useMemo(
    () => universoDeActivos(getPublishedTemplateById(tarea.formularioId), tarea.finca),
    [tarea.formularioId, tarea.finca]
  );
  const alcance = useMemo(() => calcularAlcance(tarea), [tarea]);

  const actualizar = (cambios) => onChange({ condiciones: { ...condiciones, ...cambios } });
  const actualizarFiltro = (indice, cambios) =>
    actualizar({ filtros: condiciones.filtros.map((filtro, i) => (i === indice ? { ...filtro, ...cambios } : filtro)) });
  const camposUsados = new Set(condiciones.filtros.map((filtro) => filtro.campo));
  const siguienteCampo = CAMPOS_SEGMENTACION.find((campo) => !camposUsados.has(campo.id));

  return (
    <div className="plan-condiciones">
      <h4>Condiciones de selección</h4>
      <p className="plan-ayuda">La segmentación ocurre aquí, antes de campo: el operador recibe exactamente esta población.</p>

      <div className="plan-modos">
        {[
          [MODOS_SELECCION.TODOS, "Todos los activos", "Todos los que corresponden al formulario."],
          [MODOS_SELECCION.PORCENTAJE, "Porcentaje / muestra", "Una muestra de los que cumplen las condiciones."],
          [MODOS_SELECCION.FILTROS, "Filtros por campos", "Condiciones sobre las claves y datos del activo."],
        ].map(([modo, titulo, ayuda]) => (
          <label key={modo} className={condiciones.modo === modo ? "activo" : ""}>
            <input type="radio" name="modo" checked={condiciones.modo === modo} onChange={() => actualizar({ modo })} />
            <span><strong>{titulo}</strong><small>{ayuda}</small></span>
          </label>
        ))}
      </div>

      {condiciones.modo === MODOS_SELECCION.PORCENTAJE && (
        <label className="plan-campo plan-campo--corto">
          Porcentaje del total
          <div className="plan-sufijo">
            <input type="number" min="1" max="100" value={condiciones.porcentaje} onChange={(e) => actualizar({ porcentaje: e.target.value })} />
            <span>%</span>
          </div>
        </label>
      )}

      {condiciones.modo !== MODOS_SELECCION.TODOS && (
        <div className="plan-filtros">
          {condiciones.filtros.map((filtro, indice) => {
            const campo = CAMPOS_SEGMENTACION.find((item) => item.id === filtro.campo);
            return (
              <div key={filtro.campo} className="plan-filtro">
                {indice > 0 && <span className="plan-and">Y</span>}
                <select value={filtro.campo} onChange={(e) => actualizarFiltro(indice, { campo: e.target.value, valor: "", min: "", max: "" })}>
                  {CAMPOS_SEGMENTACION.filter((item) => item.id === filtro.campo || !camposUsados.has(item.id)).map((item) => (
                    <option key={item.id} value={item.id}>{item.nombre}</option>
                  ))}
                </select>
                {campo?.tipo === "rango" ? (
                  <>
                    <input type="number" placeholder="Desde" value={filtro.min ?? ""} onChange={(e) => actualizarFiltro(indice, { min: e.target.value })} />
                    <input type="number" placeholder="Hasta" value={filtro.max ?? ""} onChange={(e) => actualizarFiltro(indice, { max: e.target.value })} />
                  </>
                ) : (
                  <select value={filtro.valor ?? ""} onChange={(e) => actualizarFiltro(indice, { valor: e.target.value })}>
                    <option value="">Cualquiera</option>
                    {opcionesDeCampo(filtro.campo, universo).map((opcion) => (
                      <option key={opcion.valor} value={opcion.valor}>{opcion.etiqueta}</option>
                    ))}
                  </select>
                )}
                <button type="button" className="plan-icono" onClick={() => actualizar({ filtros: condiciones.filtros.filter((_, i) => i !== indice) })} aria-label="Quitar condición">
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
          {siguienteCampo && (
            <button type="button" className="plan-btn plan-btn--suave" onClick={() => actualizar({ filtros: [...condiciones.filtros, { campo: siguienteCampo.id, valor: "", min: "", max: "" }] })}>
              <Plus size={15} /> Agregar condición
            </button>
          )}
        </div>
      )}

      <div className="plan-alcance">
        <div>
          <span className="plan-alcance__titulo"><Users size={16} /> Alcance estimado</span>
          <strong>{alcance.poblacion.length} activo(s)</strong>
          <small>
            {alcance.encontrados} de {alcance.universo} cumplen las condiciones
            {condiciones.modo === MODOS_SELECCION.PORCENTAJE && ` · muestra ${condiciones.porcentaje || 0}%`}
            {` · ${alcance.segmentos} segmento(s)`}
          </small>
          {alcance.filtros.length > 0 && (
            <ul className="plan-chips">
              {alcance.filtros.map((texto) => <li key={texto}><Filter size={12} /> {texto}</li>)}
            </ul>
          )}
        </div>
        <button type="button" className="plan-btn plan-btn--suave" onClick={() => setVerDetalle((valor) => !valor)}>
          {verDetalle ? "Ocultar detalle" : "Ver detalle"}
        </button>
      </div>

      {verDetalle && <ListaPoblacion activos={alcance.poblacion} />}
    </div>
  );
}

export function ListaPoblacion({ activos }) {
  if (!activos.length) return <p className="plan-vacio">Ningún activo cumple las condiciones.</p>;
  return (
    <ul className="plan-poblacion">
      {activos.map((activo) => (
        <li key={activo.id}>
          <strong>{activo.nombre}</strong>
          <span>{activo.codigo} · {activo.identificador}</span>
          <small>{[activo.tipo, activo.sexo, activo.ubicacion].filter(Boolean).join(" · ")}</small>
        </li>
      ))}
    </ul>
  );
}
