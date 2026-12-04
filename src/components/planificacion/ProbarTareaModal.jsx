import { useMemo, useState } from "react";
import { CheckCircle2, FlaskConical, KeyRound } from "lucide-react";

import Modal from "../common/Modal";
import DynamicFormRenderer from "../fieldengine/DynamicFormRenderer";
import { SEARCH_KEYS } from "../../constants/fieldEngineConstants";
import { getFieldEngineCatalogs, getPublishedTemplateById } from "../../services/fieldEngineService";
import { ATRIBUTOS_PRECARGA, precargarValores, valoresDeClave } from "../../services/precargaService";
import { calcularAlcance } from "../../services/planificacionService";

/**
 * Probar tarea (PL-06): simula cómo llegará la tarea al operador
 * con un activo de ejemplo, sus datos precargados, la clave de
 * búsqueda y los campos a capturar. No registra nada.
 */
export default function ProbarTareaModal({ tarea, onClose }) {
  const formulario = getPublishedTemplateById(tarea.formularioId);
  const poblacion = useMemo(() => calcularAlcance(tarea).poblacion, [tarea]);
  const [indice, setIndice] = useState(0);
  const [simulado, setSimulado] = useState(false);
  const activo = poblacion[indice] ?? null;
  const precargados = useMemo(() => precargarValores(formulario, activo), [formulario, activo]);
  const catalogos = useMemo(() => getFieldEngineCatalogs(), []);
  const claves = SEARCH_KEYS.filter((clave) => tarea.clavesBusqueda?.includes(clave.id) || formulario?.searchKeys?.includes(clave.id));
  const nombreAtributo = (campoKey) => {
    const campo = formulario?.sections.flatMap((s) => s.fields).find((f) => f.key === campoKey);
    return campo?.name ?? ATRIBUTOS_PRECARGA.find((a) => a.id === campoKey)?.nombre ?? campoKey;
  };

  return (
    <Modal isOpen titulo="Probar tarea" onClose={onClose}>
      <div className="plan-prueba">
        <p className="plan-ayuda"><FlaskConical size={15} /> Simulación de la ejecución en campo. Nada de lo que capture aquí se guarda.</p>

        {!formulario || !activo ? (
          <p className="plan-vacio">Seleccione un formulario y al menos un activo para probar la tarea.</p>
        ) : (
          <>
            <div className="plan-prueba__paso">
              <span>1. Activo de ejemplo</span>
              <div className="plan-prueba__activo">
                <strong>{activo.nombre}</strong>
                <small>{activo.codigo} · {activo.ubicacion}</small>
                {poblacion.length > 1 && (
                  <select value={indice} onChange={(e) => { setIndice(Number(e.target.value)); setSimulado(false); }}>
                    {poblacion.map((item, i) => <option key={item.id} value={i}>{item.nombre} ({item.codigo})</option>)}
                  </select>
                )}
              </div>
            </div>

            <div className="plan-prueba__paso">
              <span>2. Clave de búsqueda</span>
              <ul className="plan-chips">
                {claves.map((clave) => <li key={clave.id}><KeyRound size={12} /> {clave.name}</li>)}
              </ul>
              <small>El operador identificará el activo con: {valoresDeClave(activo, formulario.searchKeys).join(" · ") || "—"}</small>
            </div>

            <div className="plan-prueba__paso">
              <span>3. Datos precargados</span>
              {Object.keys(precargados).length ? (
                <dl className="plan-precarga">
                  {Object.entries(precargados).map(([clave, valor]) => (
                    <div key={clave}><dt>{nombreAtributo(clave)}</dt><dd>{valor}</dd></div>
                  ))}
                </dl>
              ) : <small>El formulario no precarga datos del activo.</small>}
            </div>

            <div className="plan-prueba__paso">
              <span>4. Formulario asignado: {formulario.name} v{formulario.version}</span>
              {simulado && <p className="plan-ok"><CheckCircle2 size={16} /> La captura cumple las validaciones del formulario.</p>}
              <DynamicFormRenderer
                key={activo.id}
                template={formulario}
                catalogs={catalogos}
                valoresIniciales={precargados}
                submitLabel="Simular guardado"
                onSubmit={() => setSimulado(true)}
              />
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
