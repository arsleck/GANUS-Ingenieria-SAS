import { useState } from "react";
import { X, Plus, RotateCcw } from "lucide-react";

import {
  obtenerTaxonomia,
  agregarRamaTaxonomia,
  restablecerTaxonomia,
} from "../../services/taxonomiaService";

/**
 * Consulta y amplía la taxonomía de activos (IN-02).
 * Una nueva rama reutiliza los niveles existentes, de modo que
 * cualquier activo (un animal o un tractor) sigue la misma lógica.
 */
export default function TaxonomiaModal({ cerrar }) {
  const [taxonomia, setTaxonomia] = useState(() => obtenerTaxonomia());
  const [rama, setRama] = useState({ dominio: "", categoria: "", tipo: "", subtipo: "" });
  const [mensaje, setMensaje] = useState("");

  const cambiar = (e) => setRama((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const agregar = (e) => {
    e.preventDefault();
    try {
      setTaxonomia(agregarRamaTaxonomia(rama));
      setMensaje(`Se agregó ${[rama.dominio, rama.categoria, rama.tipo, rama.subtipo].filter(Boolean).join(" › ")}.`);
      setRama((prev) => ({ ...prev, subtipo: "" }));
    } catch (error) {
      setMensaje(error.message);
    }
  };

  const restablecer = () => {
    if (!window.confirm("¿Restablecer la taxonomía base? Se perderán las ramas agregadas.")) return;
    setTaxonomia(restablecerTaxonomia());
    setMensaje("Taxonomía restablecida.");
  };

  const opciones = (lista, id) => (
    <datalist id={id}>{lista.map((item) => <option key={item} value={item} />)}</datalist>
  );

  return (
    <div className="formularioActivoOverlay">
      <section className="formularioActivo taxonomia-modal">
        <header className="formularioActivoHeader">
          <div className="formularioActivoTitulo">
            <div>
              <span>Inventario maestro</span>
              <h2>Taxonomía de activos</h2>
            </div>
          </div>
          <button type="button" className="cerrarFormularioActivo" onClick={cerrar} title="Cerrar"><X size={22} /></button>
        </header>

        <div className="formularioActivoContenido">
          <form className="taxonomia-agregar" onSubmit={agregar}>
            <input name="dominio" list="tx-dominios" placeholder="Dominio" value={rama.dominio} onChange={cambiar} required />
            <input name="categoria" list="tx-categorias" placeholder="Categoría" value={rama.categoria} onChange={cambiar} required />
            <input name="tipo" list="tx-tipos" placeholder="Tipo" value={rama.tipo} onChange={cambiar} />
            <input name="subtipo" placeholder="Subtipo" value={rama.subtipo} onChange={cambiar} />
            <button type="submit" className="btnGuardarActivo"><Plus size={16} /> Agregar</button>
            {opciones(Object.keys(taxonomia), "tx-dominios")}
            {opciones(Object.keys(taxonomia[rama.dominio] ?? {}), "tx-categorias")}
            {opciones(Object.keys(taxonomia[rama.dominio]?.[rama.categoria] ?? {}), "tx-tipos")}
          </form>
          {mensaje && <p className="taxonomia-mensaje">{mensaje}</p>}

          <div className="taxonomia-arbol">
            {Object.entries(taxonomia).map(([dominio, cats]) => (
              <details key={dominio} open={dominio === rama.dominio}>
                <summary>{dominio}</summary>
                {Object.entries(cats).map(([categoria, tiposCat]) => (
                  <div key={categoria} className="taxonomia-categoria">
                    <strong>{categoria}</strong>
                    <ul>
                      {Object.entries(tiposCat).map(([tipo, subs]) => (
                        <li key={tipo}><span>{tipo}</span>{subs.length > 0 && <em>{subs.join(", ")}</em>}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </details>
            ))}
          </div>

          <footer className="formularioActivoFooter">
            <button type="button" className="btnCancelarActivo" onClick={restablecer}><RotateCcw size={16} /> Restablecer base</button>
            <button type="button" className="btnGuardarActivo" onClick={cerrar}>Listo</button>
          </footer>
        </div>
      </section>
    </div>
  );
}
