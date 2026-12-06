import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Boxes, ClipboardList, Download, FileSpreadsheet, Printer, Target } from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import PageHeader from "../components/common/PageHeader";

import { EVENTO_CONTEXTO, obtenerFincaContexto } from "../services/contextoService";
import { getPublishedFieldEngineTemplates } from "../services/fieldEngineService";
import { permisosDeSesion } from "../services/permissionGuard";
import { EVENTO_PLANIFICACION } from "../services/planificacionService";
import { TIPOS_REPORTE, generarReporte, nombreArchivo, reporteACsv } from "../services/reportesService";
import { EVENTO_SINCRONIZACION } from "../services/sincronizacionService";

import "../styles/planificacion.css";
import "../styles/estrategia.css";

const ICONOS = { tareas: ClipboardList, capturas: FileSpreadsheet, inventario: Boxes, alertas: AlertTriangle, estrategico: Target };
const EVENTOS = [EVENTO_PLANIFICACION, EVENTO_SINCRONIZACION, "activos-updated", "field-engine-updated", "ganus-alertas-actualizadas", "ganus-estrategia-updated"];
const FILAS_EN_PANTALLA = 200;
const esAppNativa = () => Boolean(window.Capacitor?.isNativePlatform?.());

const inicioDeMes = () => {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-01`;
};

/**
 * Reportes (fase 2): consolidación de tareas, registros de campo,
 * inventario, alertas e indicadores, con filtros por periodo y
 * descarga a Excel (CSV) o impresión en PDF.
 */
export default function Reportes() {
  const permisos = permisosDeSesion("Reportes");
  const [version, setVersion] = useState(0);
  const [finca, setFinca] = useState(() => obtenerFincaContexto());
  const [tipo, setTipo] = useState("tareas");
  const [desde, setDesde] = useState(inicioDeMes);
  const [hasta, setHasta] = useState("");
  const [formularioId, setFormularioId] = useState("");

  useEffect(() => {
    const refrescar = () => setVersion((v) => v + 1);
    const cambiarFinca = () => {
      setFinca(obtenerFincaContexto());
      refrescar();
    };
    EVENTOS.forEach((evento) => window.addEventListener(evento, refrescar));
    window.addEventListener(EVENTO_CONTEXTO, cambiarFinca);
    return () => {
      EVENTOS.forEach((evento) => window.removeEventListener(evento, refrescar));
      window.removeEventListener(EVENTO_CONTEXTO, cambiarFinca);
    };
  }, []);

  const definicion = TIPOS_REPORTE.find((item) => item.id === tipo);
  const formularios = useMemo(() => getPublishedFieldEngineTemplates(), []);
  const reporte = useMemo(
    () => generarReporte(tipo, { desde: definicion.porFecha ? desde : "", hasta: definicion.porFecha ? hasta : "", formularioId: tipo === "capturas" ? formularioId : "" }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tipo, desde, hasta, formularioId, version, finca]
  );

  const descargar = () => {
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(new Blob([reporteACsv(reporte)], { type: "text/csv;charset=utf-8" }));
    enlace.download = nombreArchivo(reporte);
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
  };

  const imprimir = () => {
    document.body.classList.add("imprimiendo-reporte");
    const terminar = () => {
      document.body.classList.remove("imprimiendo-reporte");
      window.removeEventListener("afterprint", terminar);
    };
    window.addEventListener("afterprint", terminar);
    window.print();
  };

  const periodo = definicion.porFecha
    ? `${definicion.porFecha}: ${desde || "inicio"} a ${hasta || "hoy"}`
    : "Estado actual";

  return (
    <>
      <Sidebar />
      <Navbar />
      <main className="planificacion estrategia">
        <PageHeader
          title="Reportes"
          description={`Información consolidada de la operación${finca ? ` · ${finca}` : ""}, lista para Excel o PDF`}
        />

        <div className="reporte-tipos" role="tablist" aria-label="Tipo de reporte">
          {TIPOS_REPORTE.map((item) => {
            const Icono = ICONOS[item.id];
            return (
              <button key={item.id} type="button" role="tab" aria-selected={tipo === item.id} className={`reporte-tipo ${tipo === item.id ? "activo" : ""}`} onClick={() => setTipo(item.id)}>
                <Icono size={20} />
                <strong>{item.nombre}</strong>
                <small>{item.descripcion}</small>
              </button>
            );
          })}
        </div>

        <section className="plan-card plan-tabla reporte-tabla">
          <div className="reporte-impresion">
            <h2>GANUS · {reporte.titulo}</h2>
            <p>{finca ?? "Todas las fincas"} · {periodo} · Generado {new Date(reporte.generado).toLocaleString("es-CO")}</p>
          </div>

          <div className="reporte-barra">
            {definicion.porFecha && (
              <>
                <label>Desde<input type="date" value={desde} max={hasta || undefined} onChange={(e) => setDesde(e.target.value)} /></label>
                <label>Hasta<input type="date" value={hasta} min={desde || undefined} onChange={(e) => setHasta(e.target.value)} /></label>
              </>
            )}
            {tipo === "capturas" && (
              <label>Formulario
                <select value={formularioId} onChange={(e) => setFormularioId(e.target.value)}>
                  <option value="">Todos (valores resumidos)</option>
                  {formularios.map((formulario) => <option key={formulario.id} value={formulario.id}>{formulario.name}</option>)}
                </select>
              </label>
            )}
            {!definicion.porFecha && <span className="reporte-nota">Este reporte muestra el estado actual; no depende de un periodo.</span>}
            <div className="reporte-acciones">
              {permisos.exportar && !esAppNativa() && (
                <>
                  <button type="button" className="plan-btn plan-btn--suave" onClick={imprimir} disabled={!reporte.filas.length}><Printer size={16} /> Imprimir / PDF</button>
                  <button type="button" className="plan-btn" onClick={descargar} disabled={!reporte.filas.length}><Download size={16} /> Descargar Excel</button>
                </>
              )}
            </div>
          </div>

          <div className="reporte-resumen">
            {reporte.resumen.map((texto) => <span key={texto}>{texto}</span>)}
          </div>

          {reporte.filas.length ? (
            <div className="plan-tabla__scroll">
              <table>
                <thead><tr>{reporte.columnas.map((columna) => <th key={columna}>{columna}</th>)}</tr></thead>
                <tbody>
                  {reporte.filas.slice(0, FILAS_EN_PANTALLA).map((fila, indice) => (
                    <tr key={indice}>{fila.map((celda, columna) => <td key={columna} title={String(celda)}>{String(celda)}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="plan-vacio">No hay datos para los filtros elegidos.</p>}

          {reporte.filas.length > FILAS_EN_PANTALLA && (
            <p className="reporte-nota">Se muestran {FILAS_EN_PANTALLA} de {reporte.filas.length} filas; la descarga incluye todas.</p>
          )}
          {!permisos.exportar && <p className="reporte-nota">Su rol permite consultar los reportes, no descargarlos.</p>}
          {permisos.exportar && esAppNativa() && <p className="reporte-nota">La descarga a Excel y la impresión están disponibles en la versión web.</p>}
        </section>
      </main>
    </>
  );
}
