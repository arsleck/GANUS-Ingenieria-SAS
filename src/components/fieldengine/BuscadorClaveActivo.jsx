import { useState } from "react";
import { KeyRound, Search, X } from "lucide-react";

import { SEARCH_KEYS } from "../../constants/fieldEngineConstants";
import { buscarPorClaves } from "../../services/precargaService";

/**
 * Localiza el activo de la captura usando las claves de búsqueda
 * de la plantilla (FE-05). Los resultados funcionan como lista de
 * selección; al elegir un activo se dispara la precarga (FE-06).
 */
export default function BuscadorClaveActivo({ claves, activo, onSeleccionar, universo, autoFocus = false }) {
  const [termino, setTermino] = useState("");
  const resultados = termino.trim() ? buscarPorClaves(termino, claves, { universo }) : [];
  const nombresClaves = SEARCH_KEYS.filter((item) => claves?.includes(item.id)).map((item) => item.name);

  const seleccionar = (item) => {
    onSeleccionar(item);
    setTermino("");
  };

  if (activo) {
    return (
      <div className="buscador-clave buscador-clave--seleccionado">
        <KeyRound size={18} />
        <div>
          <strong>{activo.nombre}</strong>
          <span>{activo.codigo} · {[activo.tipo, activo.raza, activo.ubicacion].filter(Boolean).join(" · ")}</span>
        </div>
        <button type="button" onClick={() => onSeleccionar(null)} aria-label="Cambiar activo"><X size={16} /></button>
      </div>
    );
  }

  return (
    <div className="buscador-clave">
      <label>
        <Search size={17} />
        <input
          value={termino}
          onChange={(e) => setTermino(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && resultados.length) {
              e.preventDefault();
              seleccionar(resultados[0]);
            }
          }}
          placeholder={`Buscar por ${nombresClaves.join(", ") || "clave"}`}
          autoFocus={autoFocus}
          aria-label="Clave de búsqueda del activo"
        />
      </label>
      {termino.trim() && (
        <ul className="buscador-clave__resultados">
          {resultados.length ? resultados.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => seleccionar(item)}>
                <strong>{item.nombre}</strong>
                <span>{item.codigo} · {item.identificador}</span>
              </button>
            </li>
          )) : <li className="buscador-clave__vacio">Sin coincidencias para esta clave.</li>}
        </ul>
      )}
    </div>
  );
}
