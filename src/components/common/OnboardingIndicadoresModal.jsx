import { ChartNoAxesCombined } from "lucide-react";

import SelectorIndicadores from "../indicadores/SelectorIndicadores";

import "./Modal.css";

/**
 * Segundo paso del onboarding del administrador: definir los
 * indicadores del negocio que verá en el Dashboard. Puede elegir
 * los suyos o quedarse con los sugeridos y cambiarlos después.
 */
export default function OnboardingIndicadoresModal({ onCompletado }) {
  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>
            <ChartNoAxesCombined size={20} style={{ verticalAlign: "middle", marginRight: 8 }} />
            Indicadores de su negocio
          </h2>
        </div>
        <div className="modal-body">
          <p style={{ marginTop: 0, color: "#5b6b7f" }}>
            Último paso de la configuración inicial: elija qué quiere medir en su operación.
            Podrá cambiarlo cuando quiera desde el Dashboard u Organización.
          </p>
          <SelectorIndicadores permitirSugeridos textoGuardar="Guardar y empezar" onGuardado={onCompletado} />
        </div>
      </div>
    </div>
  );
}
