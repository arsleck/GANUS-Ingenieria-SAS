import { Check, KeyRound } from "lucide-react";
import { SEARCH_KEYS } from "../../constants/fieldEngineConstants";

export default function SearchKeysPanel({ template, onChange }) {
  const selected = template.searchKeys || [];

  const toggle = (keyId) => {
    const next = selected.includes(keyId)
      ? selected.filter((item) => item !== keyId)
      : [...selected, keyId];
    onChange("searchKeys", next);
  };

  return (
    <section className="fe-panel fe-config-card">
      <div className="fe-panel__heading">
        <div className="fe-panel__heading-icon">
          <KeyRound size={19} />
        </div>
        <div>
          <h2>Claves de búsqueda</h2>
          <p>Selecciona las claves que permitirán localizar activos y precargar información relacionada durante la operación.</p>
        </div>
      </div>

      <div className="fe-search-keys-grid">
        {SEARCH_KEYS.map((item) => {
          const active = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className={`fe-search-key ${active ? "fe-search-key--selected" : ""}`}
              onClick={() => toggle(item.id)}
              aria-pressed={active}
            >
              <span className="fe-search-key__check">{active && <Check size={15} />}</span>
              <span>
                <strong>{item.name}</strong>
                <small>{item.description}</small>
              </span>
            </button>
          );
        })}
      </div>
      <div className="fe-search-keys-footnote">
        {selected.length ? `${selected.length} clave(s) seleccionada(s)` : "Selecciona al menos una clave antes de publicar."}
      </div>
    </section>
  );
}
