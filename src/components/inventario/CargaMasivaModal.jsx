import { useMemo, useState } from "react";
import { X, Upload, Download, CheckCircle2, AlertTriangle } from "lucide-react";

import {
  CAMPOS_IMPORTACION,
  leerArchivoActivos,
  sugerirMapeo,
  prepararImportacion,
  importarActivos,
  plantillaCsv,
} from "../../services/importacionActivosService";
import { obtenerTaxonomia } from "../../services/taxonomiaService";
import { obtenerFincaContexto } from "../../services/contextoService";

/**
 * Carga masiva de activos (IN-06) en tres pasos:
 * 1. Seleccionar el archivo Excel o CSV.
 * 2. Estandarizar las columnas: asociar cada columna a un campo
 *    GANUS y fijar valores por defecto para la clasificación.
 * 3. Revisar la validación fila por fila e importar.
 */
export default function CargaMasivaModal({ cerrar, alImportar }) {
  const finca = obtenerFincaContexto();
  const taxonomia = obtenerTaxonomia();

  const [archivo, setArchivo] = useState(null);
  const [datos, setDatos] = useState(null);
  const [mapeo, setMapeo] = useState({});
  const [defecto, setDefecto] = useState({ dominio: "Biológico", categoria: "Animal", tipo: "", subtipo: "" });
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState("");

  const cargarArchivo = async (event) => {
    const seleccionado = event.target.files?.[0];
    if (!seleccionado) return;
    setError("");
    setResultado(null);
    try {
      const leido = await leerArchivoActivos(seleccionado);
      setArchivo(seleccionado);
      setDatos(leido);
      setMapeo(sugerirMapeo(leido.columnas));
    } catch (err) {
      setError(err.message || "No fue posible leer el archivo.");
    }
  };

  const preparadas = useMemo(
    () => (datos ? prepararImportacion({ filas: datos.filas, mapeo, valoresPorDefecto: defecto, finca }) : []),
    [datos, mapeo, defecto, finca]
  );
  const validas = preparadas.filter((item) => !item.errores.length).length;

  const descargarPlantilla = () => {
    const url = URL.createObjectURL(new Blob(["\uFEFF" + plantillaCsv()], { type: "text/csv;charset=utf-8" }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "plantilla_activos_ganus.csv";
    enlace.click();
    URL.revokeObjectURL(url);
  };

  const importar = () => {
    const resumen = importarActivos(preparadas);
    setResultado(resumen);
    alImportar?.();
  };

  const categorias = Object.keys(taxonomia[defecto.dominio] ?? {});
  const tipos = Object.keys(taxonomia[defecto.dominio]?.[defecto.categoria] ?? {});
  const subtipos = taxonomia[defecto.dominio]?.[defecto.categoria]?.[defecto.tipo] ?? [];
  const cambiarDefecto = (campo, valor) => setDefecto((prev) => {
    const next = { ...prev, [campo]: valor };
    if (campo === "dominio") { next.categoria = ""; next.tipo = ""; next.subtipo = ""; }
    if (campo === "categoria") { next.tipo = ""; next.subtipo = ""; }
    if (campo === "tipo") next.subtipo = "";
    return next;
  });

  return (
    <div className="formularioActivoOverlay">
      <section className="formularioActivo carga-masiva">
        <header className="formularioActivoHeader">
          <div className="formularioActivoTitulo">
            <div className="formularioActivoIcono"><Upload size={22} /></div>
            <div>
              <span>Inventario maestro · {finca || "Sin finca"}</span>
              <h2>Carga masiva de activos</h2>
            </div>
          </div>
          <button type="button" className="cerrarFormularioActivo" onClick={cerrar} title="Cerrar"><X size={22} /></button>
        </header>

        <div className="formularioActivoContenido">
          <div className="formularioActivoSeccion">
            <div className="formularioActivoSeccionTitulo"><span>01</span><div><h3>Archivo</h3><p>Excel (.xlsx) o CSV. La primera fila debe contener los nombres de las columnas.</p></div></div>
            <div className="carga-masiva__archivo">
              <label className="documentos-upload"><Upload size={17} /> {archivo ? archivo.name : "Seleccionar archivo"}<input type="file" accept=".xlsx,.csv" onChange={cargarArchivo} /></label>
              <button type="button" className="btn-secundario-activo" onClick={descargarPlantilla}><Download size={16} /> Descargar plantilla</button>
            </div>
            {error && <div className="formularioActivoError">{error}</div>}
          </div>

          {datos && !resultado && (
            <>
              <div className="formularioActivoSeccion">
                <div className="formularioActivoSeccionTitulo"><span>02</span><div><h3>Estandarizar columnas</h3><p>{datos.filas.length} filas detectadas. Revise a qué campo GANUS corresponde cada columna.</p></div></div>
                <div className="carga-masiva__mapeo">
                  {CAMPOS_IMPORTACION.map(({ campo, etiqueta, requerido }) => (
                    <label key={campo}>
                      {etiqueta}{requerido ? " *" : ""}
                      <select value={mapeo[campo] ?? ""} onChange={(e) => setMapeo((prev) => ({ ...prev, [campo]: e.target.value }))}>
                        <option value="">{["dominio", "categoria", "tipo", "subtipo"].includes(campo) ? "Usar valor por defecto" : "No importar"}</option>
                        {datos.columnas.map((columna, indice) => <option key={indice} value={String(indice)}>{columna}</option>)}
                      </select>
                    </label>
                  ))}
                </div>
                <p className="carga-masiva__nota">Valores por defecto para la clasificación cuando el archivo no la incluye:</p>
                <div className="carga-masiva__mapeo">
                  <label>Dominio<select value={defecto.dominio} onChange={(e) => cambiarDefecto("dominio", e.target.value)}>{Object.keys(taxonomia).map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label>Categoría<select value={defecto.categoria} onChange={(e) => cambiarDefecto("categoria", e.target.value)}><option value="">Seleccione</option>{categorias.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label>Tipo<select value={defecto.tipo} onChange={(e) => cambiarDefecto("tipo", e.target.value)}><option value="">Seleccione</option>{tipos.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label>Subtipo<select value={defecto.subtipo} onChange={(e) => cambiarDefecto("subtipo", e.target.value)}><option value="">Seleccione</option>{subtipos.map((item) => <option key={item}>{item}</option>)}</select></label>
                </div>
              </div>

              <div className="formularioActivoSeccion">
                <div className="formularioActivoSeccionTitulo"><span>03</span><div><h3>Validación</h3><p>{validas} de {preparadas.length} filas listas para importar. Las filas con errores se omiten.</p></div></div>
                <div className="carga-masiva__tabla">
                  <table>
                    <thead><tr><th>Fila</th><th>Nombre</th><th>Clasificación</th><th>Identificador</th><th>Ubicación</th><th>Resultado</th></tr></thead>
                    <tbody>
                      {preparadas.slice(0, 200).map((item) => (
                        <tr key={item.fila} className={item.errores.length ? "con-error" : ""}>
                          <td>{item.fila}</td>
                          <td>{item.activo.nombre || "-"}</td>
                          <td>{[item.activo.tipo, item.activo.subtipo].filter(Boolean).join(" · ") || "-"}</td>
                          <td>{item.activo.identificador || "-"}</td>
                          <td>{item.activo.ubicacion || "-"}</td>
                          <td>{item.errores.length ? <span className="carga-error"><AlertTriangle size={14} /> {item.errores.join("; ")}</span> : <span className="carga-ok"><CheckCircle2 size={14} /> Lista</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {resultado && (
            <div className="formularioActivoSeccion">
              <div className="formularioActivoSeccionTitulo"><span>✓</span><div><h3>Importación finalizada</h3><p>{resultado.importados.length} activos importados con código automático. {resultado.omitidos.length} filas omitidas.</p></div></div>
              {resultado.omitidos.length > 0 && (
                <ul className="carga-masiva__omitidos">
                  {resultado.omitidos.map((item) => <li key={item.fila}>Fila {item.fila}: {item.errores.join("; ")}</li>)}
                </ul>
              )}
            </div>
          )}

          <footer className="formularioActivoFooter">
            <button type="button" className="btnCancelarActivo" onClick={cerrar}>{resultado ? "Cerrar" : "Cancelar"}</button>
            {datos && !resultado && (
              <button type="button" className="btnGuardarActivo" onClick={importar} disabled={!validas || !finca}>
                <Upload size={18} /> Importar {validas} activos
              </button>
            )}
          </footer>
        </div>
      </section>
    </div>
  );
}
