import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";

import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import PageHeader from "../components/common/PageHeader";
import Modal from "../components/common/Modal";
import FieldEngineResponseDetail from "../components/fieldengine/FieldEngineResponseDetail";
import AsistenteTarea from "../components/planificacion/AsistenteTarea";
import CalendarioPlanificacion from "../components/planificacion/CalendarioPlanificacion";
import DetalleTarea from "../components/planificacion/DetalleTarea";
import ReglasAlertaPanel from "../components/planificacion/ReglasAlertaPanel";
import { AlertasCampoPanel, ResumenPlanificacion } from "../components/planificacion/PanelesPlanificacion";

import { EVENTO_ALERTAS_ACTUALIZADAS, atenderAlerta, obtenerAlertas, obtenerAlertasPendientes } from "../services/alertasService";
import { obtenerActivos } from "../services/activosService";
import { EVENTO_CONTEXTO, obtenerFincaContexto } from "../services/contextoService";
import {
  ESTADOS,
  EVENTO_PLANIFICACION,
  obtenerRecursos,
  obtenerTareasPlanificadas,
  resumenPlanificacion,
  tareaNueva,
} from "../services/planificacionService";

import { permisosDeSesion } from "../services/permissionGuard";

import "../styles/planificacion.css";

const CLAVE_VISTA = "ganus_planificacion_vista";
const PRIORIDAD_ALERTA = { Crítica: "Crítica", Alta: "Alta", Media: "Media", Baja: "Baja" };

/** Tarea unitaria prellenada a partir de una alerta de campo. */
const asistenteDesdeAlerta = (alerta, finca) => ({
  inicial: tareaNueva(finca, {
    tipo: "Unitaria",
    nombre: `Atender: ${alerta.titulo}`,
    activoId: alerta.activoId ?? "",
    prioridad: PRIORIDAD_ALERTA[alerta.prioridad] ?? "Alta",
    descripcion: alerta.descripcion ?? "",
    origenAlertaId: alerta.id,
  }),
});

/**
 * Planificación operativa: centro de generación de tareas
 * unitarias y masivas, su calendario y la gestión de alertas.
 */
export default function Planificacion() {
  const [version, setVersion] = useState(0);
  const [finca, setFinca] = useState(() => obtenerFincaContexto());
  const [fecha, setFecha] = useState(() => new Date());
  // La vista del calendario (día, semana o mes) se recuerda entre visitas.
  const [vista, setVista] = useState(() => localStorage.getItem(CLAVE_VISTA) || "semana");
  const [filtros, setFiltros] = useState({ recursoId: "", estado: "" });
  const [parametros, setParametros] = useSearchParams();
  // Desde el módulo de Alertas se llega con ?alerta=<id> para crear su tarea.
  const [asistente, setAsistente] = useState(() => {
    const alerta = obtenerAlertas().find((item) => String(item.id) === parametros.get("alerta"));
    return alerta ? asistenteDesdeAlerta(alerta, obtenerFincaContexto()) : null;
  });
  const [seleccionada, setSeleccionada] = useState(null);
  const [respuesta, setRespuesta] = useState(null);
  // Planifican el Supervisor y el Administrador; otros roles con acceso solo consultan.
  const permisos = permisosDeSesion("Planificación");

  useEffect(() => {
    const refrescar = () => setVersion((v) => v + 1);
    const cambiarFinca = () => { setFinca(obtenerFincaContexto()); refrescar(); };
    window.addEventListener(EVENTO_PLANIFICACION, refrescar);
    window.addEventListener(EVENTO_ALERTAS_ACTUALIZADAS, refrescar);
    window.addEventListener(EVENTO_CONTEXTO, cambiarFinca);
    return () => {
      window.removeEventListener(EVENTO_PLANIFICACION, refrescar);
      window.removeEventListener(EVENTO_ALERTAS_ACTUALIZADAS, refrescar);
      window.removeEventListener(EVENTO_CONTEXTO, cambiarFinca);
    };
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const tareasFinca = useMemo(() => obtenerTareasPlanificadas().filter((t) => !finca || t.finca === finca), [finca, version]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const activos = useMemo(() => obtenerActivos(), [version]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const alertas = useMemo(() => obtenerAlertasPendientes().filter((a) => (a.activoId ? activos.some((x) => x.id === a.activoId && (!finca || x.finca === finca)) : !finca || !a.finca || a.finca === finca)), [activos, finca, version]);
  const recursos = useMemo(() => obtenerRecursos(), []);

  const visibles = tareasFinca.filter((tarea) =>
    (!filtros.recursoId || tarea.recursoId === filtros.recursoId)
    && (!filtros.estado || (filtros.estado === "Vencida" ? tarea.vencida : tarea.estado === filtros.estado)));

  const cambiarVista = (nueva) => {
    localStorage.setItem(CLAVE_VISTA, nueva);
    setVista(nueva);
  };

  // Una repetición proyectada abre la tarea que la origina.
  const seleccionarDelCalendario = (tarea) => setSeleccionada(tarea.proyectada ? tareasFinca.find((t) => t.id === tarea.origenId) ?? null : tarea);

  const generarDesdeAlerta = (alerta) => setAsistente(asistenteDesdeAlerta(alerta, finca));

  const cerrarAsistente = () => {
    setAsistente(null);
    if (parametros.has("alerta")) setParametros({}, { replace: true });
  };

  const paraEditar = (tarea) => {
    const base = tareaNueva(finca);
    const copia = structuredClone(tarea);
    return { ...base, ...copia, condiciones: copia.condiciones ?? base.condiciones, periodicidad: { ...base.periodicidad, ...copia.periodicidad } };
  };

  const alGuardar = (tarea) => {
    if (tarea.origenAlertaId) atenderAlerta(tarea.origenAlertaId);
    cerrarAsistente();
    setVersion((v) => v + 1);
  };

  return (
    <>
      <Sidebar />
      <Navbar />
      <main className="planificacion">
        <PageHeader
          title="Planificación operativa"
          description={`Centro de generación de tareas y actividades${finca ? ` · ${finca}` : ""}`}
          actions={permisos.crear && (
            <button type="button" className="plan-btn plan-btn--grande" onClick={() => setAsistente({ inicial: tareaNueva(finca) })}>
              <Plus size={18} /> Crear tarea
            </button>
          )}
        />

        <ResumenPlanificacion resumen={resumenPlanificacion(tareasFinca)} />

        <div className="plan-filtros-barra">
          <label>
            Recurso
            <select value={filtros.recursoId} onChange={(e) => setFiltros({ ...filtros, recursoId: e.target.value })}>
              <option value="">Todos los recursos</option>
              {recursos.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
            </select>
          </label>
          <label>
            Estado
            <select value={filtros.estado} onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}>
              <option value="">Todos los estados</option>
              {[...Object.values(ESTADOS), "Vencida"].map((estado) => <option key={estado}>{estado}</option>)}
            </select>
          </label>
        </div>

        <div className="plan-layout">
          <div className="plan-columna">
            <AlertasCampoPanel alertas={alertas} activos={activos} onGenerarTarea={permisos.crear ? generarDesdeAlerta : null} />
            {permisos.crear && <ReglasAlertaPanel />}
          </div>
          <CalendarioPlanificacion
            tareas={visibles}
            vista={vista}
            fecha={fecha}
            onCambiarVista={cambiarVista}
            onCambiarFecha={setFecha}
            onSeleccionar={seleccionarDelCalendario}
          />
        </div>

        <section className="plan-card plan-tabla">
          <header><h3>Tareas planificadas</h3><span>{visibles.length} tarea(s)</span></header>
          <div className="plan-tabla__scroll">
            <table>
              <thead>
                <tr><th>Código</th><th>Tarea</th><th>Tipo</th><th>Recurso</th><th>Periodo</th><th>Prioridad</th><th>Activos</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {[...visibles].sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio)).map((tarea) => (
                  <tr key={tarea.id} onClick={() => setSeleccionada(tarea)}>
                    <td>{tarea.codigo}</td>
                    <td><strong>{tarea.nombre}</strong><small>{tarea.formularioNombre}</small></td>
                    <td>{tarea.tipo}</td>
                    <td>{tarea.recursoNombre || "—"}</td>
                    <td>{tarea.fechaInicio.slice(0, 10)} → {tarea.fechaFin.slice(0, 10)}</td>
                    <td><span className={`plan-prioridad plan-prioridad--${tarea.prioridad}`}>{tarea.prioridad}</span></td>
                    <td>{tarea.avance.ejecutados}/{tarea.avance.total}</td>
                    <td><span className={`plan-estado plan-estado--${tarea.vencida ? "vencida" : "normal"}`}>{tarea.vencida ? "Vencida" : tarea.estado}</span></td>
                  </tr>
                ))}
                {!visibles.length && <tr><td colSpan={8} className="plan-vacio">No hay tareas con estos filtros. Use “Crear tarea” para planificar la primera.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {asistente && permisos.crear && (
        <AsistenteTarea inicial={asistente.inicial} tareaId={asistente.tareaId} onClose={cerrarAsistente} onGuardada={alGuardar} />
      )}
      {seleccionada && (
        <DetalleTarea
          tarea={tareasFinca.find((t) => t.id === seleccionada.id) ?? seleccionada}
          onClose={() => setSeleccionada(null)}
          onEditar={(tarea) => { setSeleccionada(null); setAsistente({ inicial: paraEditar(tarea), tareaId: tarea.id }); }}
          onVerRespuesta={setRespuesta}
          soloConsulta={!permisos.editar}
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
