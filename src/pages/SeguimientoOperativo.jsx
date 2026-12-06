import { useEffect, useMemo, useState } from "react";

import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import PageHeader from "../components/common/PageHeader";
import Modal from "../components/common/Modal";
import DetalleTarea from "../components/planificacion/DetalleTarea";
import FieldEngineResponseDetail from "../components/fieldengine/FieldEngineResponseDetail";
import GraficasSeguimiento from "../components/seguimiento/GraficasSeguimiento";
import TendenciaCumplimiento from "../components/seguimiento/TendenciaCumplimiento";
import AsesorOperacional from "../components/seguimiento/AsesorOperacional";
import { CumplimientoRecursos, KanbanTareas, TarjetasSeguimiento } from "../components/seguimiento/TableroSeguimiento";

import { EVENTO_CONTEXTO, obtenerFincaContexto } from "../services/contextoService";
import { obtenerProcesos, obtenerTiposActividad } from "../services/organizationService";
import { obtenerLotesPorFinca, rutaSegmento } from "../services/loteService";
import { ESTADOS, EVENTO_PLANIFICACION, PRIORIDADES, TIPOS_TAREA, obtenerRecursos, obtenerTareasPlanificadas } from "../services/planificacionService";
import {
  VENCIMIENTOS,
  cumplimientoPorRecurso,
  distribuciones,
  filtrarTareas,
  indicadoresSeguimiento,
  tareasEnSeguimiento,
  tendenciaCumplimiento,
} from "../services/seguimientoService";

import "../styles/planificacion.css";
import "../styles/estrategia.css";
import "../styles/seguimiento.css";

const FILTROS_VACIOS = { estado: "", tipo: "", vencimiento: "", recursoId: "", prioridad: "", procesoId: "", actividadId: "", segmentoId: "" };

/**
 * Seguimiento operativo: consulta del administrador sobre el avance
 * y estado de cada tarea (vencida, en curso, completada).
 */
export default function SeguimientoOperativo() {
  const [version, setVersion] = useState(0);
  const [finca, setFinca] = useState(() => obtenerFincaContexto());
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [seleccionada, setSeleccionada] = useState(null);
  const [respuesta, setRespuesta] = useState(null);

  useEffect(() => {
    const refrescar = () => setVersion((v) => v + 1);
    const cambiarFinca = () => { setFinca(obtenerFincaContexto()); refrescar(); };
    window.addEventListener(EVENTO_PLANIFICACION, refrescar);
    window.addEventListener(EVENTO_CONTEXTO, cambiarFinca);
    return () => {
      window.removeEventListener(EVENTO_PLANIFICACION, refrescar);
      window.removeEventListener(EVENTO_CONTEXTO, cambiarFinca);
    };
  }, []);

  const tareas = useMemo(
    () => tareasEnSeguimiento(obtenerTareasPlanificadas()).filter((t) => !finca || t.finca === finca),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finca, version]
  );
  const visibles = useMemo(() => filtrarTareas(tareas, filtros), [tareas, filtros]);
  const recursos = useMemo(() => obtenerRecursos(), []);
  const procesos = useMemo(() => obtenerProcesos(), []);
  const actividades = useMemo(
    () => obtenerTiposActividad().filter((a) => a.active !== false && (!filtros.procesoId || (a.processIds ?? [a.processId]).includes(filtros.procesoId))),
    [filtros.procesoId]
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const segmentos = useMemo(() => obtenerLotesPorFinca(finca).filter((l) => l.estado === "Activo"), [finca, version]);

  const selector = (campo, etiqueta, opciones) => (
    <label>
      {etiqueta}
      <select value={filtros[campo]} onChange={(e) => setFiltros({ ...filtros, [campo]: e.target.value })}>
        <option value="">Todos</option>
        {opciones.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
      </select>
    </label>
  );

  return (
    <>
      <Sidebar />
      <Navbar />
      <main className="planificacion seguimiento">
        <PageHeader
          title="Seguimiento operativo"
          description={`Avance y estado de las tareas enviadas a campo${finca ? ` · ${finca}` : ""}`}
        />

        <div className="plan-filtros-barra">
          {selector("estado", "Estado", [ESTADOS.PROGRAMADA, ESTADOS.DISPONIBLE, ESTADOS.EN_EJECUCION, ESTADOS.COMPLETADA, "Vencida"].map((e) => [e, e]))}
          {selector("tipo", "Tipo", TIPOS_TAREA.map((t) => [t, t]))}
          {selector("vencimiento", "Vencimiento", Object.values(VENCIMIENTOS).map((v) => [v, v]))}
          {selector("recursoId", "Recurso", recursos.map((r) => [r.id, r.nombre]))}
          {selector("prioridad", "Prioridad", PRIORIDADES.map((p) => [p, p]))}
          {selector("procesoId", "Proceso", procesos.map((p) => [p.id, p.name]))}
          {selector("actividadId", "Actividad", actividades.map((a) => [a.id, a.name]))}
          {selector("segmentoId", "Segmento geográfico", segmentos.map((s) => [s.id, rutaSegmento(s)]))}
          {Object.values(filtros).some(Boolean) && (
            <button type="button" className="plan-btn plan-btn--texto" onClick={() => setFiltros(FILTROS_VACIOS)}>Limpiar filtros</button>
          )}
        </div>

        <TarjetasSeguimiento indicadores={indicadoresSeguimiento(visibles)} />
        <TendenciaCumplimiento semanas={tendenciaCumplimiento(visibles)} />
        <GraficasSeguimiento datos={distribuciones(visibles)} />
        <KanbanTareas tareas={visibles} onSeleccionar={setSeleccionada} />
        <CumplimientoRecursos filas={cumplimientoPorRecurso(visibles)} />
        <AsesorOperacional version={version} />
      </main>

      {seleccionada && (
        <DetalleTarea
          soloConsulta
          tarea={tareas.find((t) => t.id === seleccionada.id) ?? seleccionada}
          onClose={() => setSeleccionada(null)}
          onVerRespuesta={setRespuesta}
        />
      )}
      {respuesta && (
        <Modal isOpen titulo={`Registro ${respuesta.context?.recordCode ?? ""}`} onClose={() => setRespuesta(null)}>
          <FieldEngineResponseDetail response={respuesta} />
        </Modal>
      )}
    </>
  );
}
