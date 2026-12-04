import { useMemo } from "react";
import { ClipboardCheck, FileText } from "lucide-react";

import { getFieldEngineResponses } from "../../services/fieldEngineResponseService";

/**
 * Historial de formularios capturados sobre el activo.
 *
 * Inventario solo consulta lo registrado: la asignación de
 * formularios a activos se hace en Planificación y la captura
 * en la operación de campo.
 */
export default function FormulariosDinamicosActivo({ activo }) {
  const respuestas = useMemo(
    () => getFieldEngineResponses()
      .filter((response) => response.context?.primaryAsset === activo.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [activo.id]
  );

  return (
    <section className="formulariosDinamicosActivo">
      <div className="formulariosDinamicosActivoHeader">
        <div>
          <span>Registros de formularios</span>
          <p>Capturas realizadas en campo sobre este activo.</p>
        </div>
      </div>

      {respuestas.length > 0 ? (
        <div className="formulariosDinamicosActivoLista">
          {respuestas.slice(0, 20).map((response) => (
            <article key={response.id} className="formularioDinamicoActivoItem">
              <div className="formularioDinamicoActivoIcono">
                <ClipboardCheck size={17} />
              </div>
              <div className="formularioDinamicoActivoInformacion">
                <div className="formularioDinamicoActivoTitulo">
                  <strong>{response.templateName}</strong>
                  <span>{response.context?.recordCode}</span>
                </div>
                <small>
                  {new Date(response.createdAt).toLocaleString("es-CO")}
                  {response.context?.responsible ? ` · ${response.context.responsible}` : ""}
                  {` · versión ${response.templateVersion || 1}`}
                </small>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="formulariosDinamicosActivoVacio">
          <FileText size={20} />
          <p>Aún no hay formularios capturados para este activo.</p>
        </div>
      )}
    </section>
  );
}
