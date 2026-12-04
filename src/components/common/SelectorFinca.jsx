import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";

import {
  EVENTO_CONTEXTO,
  fincasDisponibles,
  obtenerFincaContexto,
  puedeCambiarFinca,
  establecerFincaActiva,
} from "../../services/contextoService";

/**
 * Muestra la finca de trabajo del usuario. Si el usuario no tiene
 * una finca fija y su alcance incluye varias, permite elegirla.
 */
export default function SelectorFinca() {
  const [finca, setFinca] = useState(() => obtenerFincaContexto());

  useEffect(() => {
    const actualizar = () => setFinca(obtenerFincaContexto());
    window.addEventListener(EVENTO_CONTEXTO, actualizar);
    return () => window.removeEventListener(EVENTO_CONTEXTO, actualizar);
  }, []);

  if (!finca) return null;

  return (
    <label className="selectorFinca" title="Finca de trabajo">
      <MapPin size={16} />
      {puedeCambiarFinca() ? (
        <select value={finca} onChange={(e) => establecerFincaActiva(e.target.value)} aria-label="Finca de trabajo">
          {fincasDisponibles().map((item) => <option key={item.id} value={item.nombre}>{item.nombre}</option>)}
        </select>
      ) : (
        <span>{finca}</span>
      )}
    </label>
  );
}
