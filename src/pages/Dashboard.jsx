import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";

import StatCard from "../components/common/StatCard";

import {
  Activity,
  AlertTriangle,
  CalendarCheck,
  Weight,
  HeartPulse,
  TrendingDown,
  Bot,
  Syringe,
  Wrench,
  ArrowRight,
  Send,
  Sparkles,
  ShieldAlert,
  ChartNoAxesCombined,
  ClipboardCheck,
  Settings2,
  CircleCheck,
  CircleAlert,
} from "lucide-react";

import {
  obtenerResumenDashboard,
  obtenerActividadesRecientesDashboard,
  obtenerAlertasRecientesDashboard,
} from "../services/dashboardService/dashboardService";

import Modal from "../components/common/Modal";
import SelectorIndicadores from "../components/indicadores/SelectorIndicadores";
import { EVENTO_INDICADORES, calcularIndicadoresNegocio } from "../services/indicadoresNegocioService";
import { datosDelAsesor, estadoGeneral, prioridades, responder } from "../services/asesorService";
import { EVENTO_ESTRATEGIA, diagnosticoEstrategico } from "../services/estrategiaService";
import { EVENTO_PLANIFICACION } from "../services/planificacionService";
import { EVENTO_SINCRONIZACION } from "../services/sincronizacionService";

import "../styles/dashboard.css";

const ICONOS_INDICADOR = {
  inventario: Activity,
  peso: Weight,
  pesoBovino: Weight,
  pesoBufalino: Weight,
  bajoPeso: TrendingDown,
  partos: HeartPulse,
  prenez: HeartPulse,
  nacimientos: CircleCheck,
  mortalidad: TrendingDown,
  vacunacion: Syringe,
  vacunasVencidas: Syringe,
  leche: ChartNoAxesCombined,
  produccionBaja: TrendingDown,
  capturas: ClipboardCheck,
  cumplimiento: CalendarCheck,
  vencidas: CircleAlert,
  alertas: AlertTriangle,
};

/** Cambios de datos que recalculan las prioridades del asesor. */
const EVENTOS_DATOS = [EVENTO_ESTRATEGIA, EVENTO_INDICADORES, EVENTO_PLANIFICACION, EVENTO_SINCRONIZACION, "activos-updated", "field-engine-updated", "ganus-alertas-actualizadas"];

const CONSULTAS_RAPIDAS = [
  { etiqueta: "Requieren atención", texto: "¿Qué animales requieren atención?", icono: ShieldAlert },
  { etiqueta: "Vacunas pendientes", texto: "¿Qué vacunas están pendientes?", icono: Syringe },
  { etiqueta: "Producción promedio", texto: "¿Cuál es la producción promedio?", icono: ChartNoAxesCombined },
  { etiqueta: "Estado operativo", texto: "¿Cómo va la operación?", icono: ClipboardCheck },
];

export default function Dashboard() {
    const navigate = useNavigate();

  const obtenerInformacionInicial = () => {

    const resumenDashboard =
  obtenerResumenDashboard();

const actividadesLocales =
  obtenerActividadesRecientesDashboard();


return {
  resumenInicial: resumenDashboard,

  actividadesIniciales: actividadesLocales
    .reverse()
    .slice(0, 4),
};
  };

  const [informacionInicial] = useState(
    obtenerInformacionInicial
  );

  

  const [resumen] = useState(
    informacionInicial.resumenInicial
  );

  const [actividadesRecientes] = useState(
    informacionInicial.actividadesIniciales
  );

  // Indicadores del negocio definidos en el onboarding.
  // Al guardar la configuración se fuerza un nuevo render.
  const [, setVersionIndicadores] = useState(0);
  const [configurandoIndicadores, setConfigurandoIndicadores] = useState(false);
  useEffect(() => {
    const refrescar = () => setVersionIndicadores((v) => v + 1);
    window.addEventListener(EVENTO_INDICADORES, refrescar);
    return () => window.removeEventListener(EVENTO_INDICADORES, refrescar);
  }, []);

  // GANUS Advisory: prioridades y respuestas con los datos reales.
  const [consulta, setConsulta] = useState("");
  const [versionDatos, setVersionDatos] = useState(0);
  useEffect(() => {
    const refrescar = () => setVersionDatos((v) => v + 1);
    EVENTOS_DATOS.forEach((evento) => window.addEventListener(evento, refrescar));
    return () => EVENTOS_DATOS.forEach((evento) => window.removeEventListener(evento, refrescar));
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const prioridadesAsesor = useMemo(() => prioridades(datosDelAsesor()), [versionDatos]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const diagnostico = useMemo(() => diagnosticoEstrategico(), [versionDatos]);
  const estadoAsesor = estadoGeneral(prioridadesAsesor);

  const [mensajesAdvisory, setMensajesAdvisory] = useState(() => {
    const lista = prioridades(datosDelAsesor());
    return [{
      id: crypto.randomUUID(),
      tipo: "asistente",
      titulo: estadoGeneral(lista).texto,
      texto: lista.length ? "Esto es lo primero que conviene atender:" : "No hay tareas vencidas, alertas abiertas ni riesgos detectados.",
      puntos: lista.slice(0, 3).map((item) => item.titulo),
      accion: lista[0]?.accion ?? null,
    }];
  });

  const advisoryMensajesRef = useRef(null);
  useEffect(() => {
    if (advisoryMensajesRef.current) {
      advisoryMensajesRef.current.scrollTop = advisoryMensajesRef.current.scrollHeight;
    }
  }, [mensajesAdvisory]);

  const indicadores = calcularIndicadoresNegocio().map((indicador) => ({
    titulo: indicador.nombre,
    valor: indicador.valor !== null && indicador.unidad === "%" ? `${indicador.texto}%` : indicador.texto,
    unidad: indicador.valor === null || indicador.unidad === "%" ? "" : indicador.unidad,
    variacion: indicador.detalle,
    meta: indicador.textoMeta,
    estado: indicador.estado,
    icono: ICONOS_INDICADOR[indicador.id] ?? Activity,
  }));

  const alertasRecientes = obtenerAlertasRecientesDashboard();

  const enviarConsultaAdvisory = (mensajeDirecto = "") => {
    const mensaje = (typeof mensajeDirecto === "string" && mensajeDirecto.trim()) || consulta.trim();
    if (!mensaje) return;
    const respuesta = responder(mensaje);
    setMensajesAdvisory((actuales) => [
      ...actuales,
      { id: crypto.randomUUID(), tipo: "usuario", texto: mensaje },
      { id: crypto.randomUUID(), tipo: "asistente", titulo: respuesta.titulo, texto: respuesta.texto, puntos: respuesta.items, accion: respuesta.accion },
    ].slice(-12));
    setConsulta("");
  };

  const manejarSubmitAdvisory = (event) => {
    event.preventDefault();
    enviarConsultaAdvisory();
  };

  return (
    <>
      <Sidebar />

      <Navbar />

      <main className="dashboard">
        <div className="inicio-layout">
          <div className="inicio-contenido">
            <section className="inicio-seccion">
              <div className="inicio-seccion-titulo">
                <div>
                  <h2>Resumen táctico</h2>

                  <p>
                    Estado general de la operación registrada.
                  </p>
                </div>
              </div>

              <div className="resumen-grid">
                <StatCard
                  title="Activos Totales"
                  value={resumen.activos}
                  subtitle={`${resumen.animales} animales${resumen.finca ? ` · ${resumen.finca}` : ""}`}
                />

                <StatCard
                  title="Cumplimiento de actividades"
                  value={`${resumen.cumplimiento}%`}
                  subtitle={`${resumen.completadas} de ${resumen.tareas} tareas ejecutadas`}
                />

                <StatCard
                  title="Actividades vencidas"
                  value={resumen.vencidas}
                  subtitle={`${resumen.tareasPendientes} tareas pendientes o en curso`}
                />

                <StatCard
                  title="Actividades críticas"
                  value={resumen.criticas}
                  subtitle={`${resumen.alertasActivas} alertas de campo pendientes`}
                />
              </div>
            </section>

            <section className="inicio-seccion">
              <div className="inicio-seccion-titulo">
                <div>
                  <h2>Indicadores clave de negocio</h2>

                <div className="dashboard-engine-info">
                  <span>Objetivos en riesgo: {diagnostico.resumen.enRiesgo}</span>
                  <span>Riesgos: {diagnostico.resumen.riesgos}</span>
                  <span>Oportunidades: {diagnostico.resumen.oportunidades}</span>
                </div>

                  <p>
                    Indicadores del negocio definidos en el onboarding.
                  </p>
                </div>
                <button
                  type="button"
                  className="indicadores-configurar"
                  onClick={() => setConfigurandoIndicadores(true)}
                >
                  <Settings2 size={16} aria-hidden="true" /> Configurar
                </button>
              </div>

                            <div className="indicadores-grid">
                {indicadores.map((indicador) => {
                  const Icono = indicador.icono;

                  return (
                    <article
                      key={indicador.titulo}
                      className={`indicador-card ${indicador.estado ? `indicador-card--${indicador.estado}` : ""}`}
                    >
                      <div className="indicador-contenido">
                        <div className="indicador-card-header">
                          <h3>{indicador.titulo}</h3>

                          <div className="indicador-card-icono">
  <Icono
    size={24}
    aria-hidden="true"
  />
</div>
                        </div>

                        <div className="indicador-valor">
                          <strong>{indicador.valor}</strong>

                          {indicador.unidad && (
                            <span>{indicador.unidad}</span>
                          )}
                        </div>

                        <p className="indicador-variacion">
                          {indicador.variacion}
                        </p>

                        {indicador.meta && (
                          <span className="indicador-meta">
                            {indicador.estado === "ok" ? "✓" : "!"} {indicador.meta}
                          </span>
                        )}
                      </div>

                      <div
                        className="indicador-linea"
                        aria-hidden="true"
                      >
                        <span />
                        <span />
                        <span />
                        <span />
                        <span />
                        <span />
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="inicio-operacion-grid">
              <article className="inicio-panel">
                <div className="inicio-panel-header">
                  <div>
                    <h2>Actividades Recientes</h2>

                    <p>
                      Últimos registros operativos realizados.
                    </p>
                  </div>

                  <Activity size={22} />
                </div>

                <div className="actividad-lista">
                  {actividadesRecientes.length > 0 ? (
                    actividadesRecientes.map((actividad) => {
                      let Icono = Wrench;

                      if (actividad.tipo === "Pesaje") {
                        Icono = Weight;
                      }

                      if (actividad.tipo === "Vacunación") {
                        Icono = Syringe;
                      }

                      return (
                        <div
                          key={actividad.id}
                          className="actividad-item"
                        >
                          <div className="actividad-icono">
                            <Icono size={19} />
                          </div>

                          <div className="actividad-informacion">
                            <strong>{actividad.tipo}</strong>

                            <span>
                              {actividad.descripcion}
                            </span>
                          </div>

                          <div className="actividad-meta">
                            <span>
                              {actividad.responsable}
                            </span>

                            <small>{actividad.momento}</small>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="inicio-vacio">
                      <CalendarCheck size={30} />

                      <strong>
                        No existen actividades recientes.
                      </strong>

                      <span>
                        Los nuevos registros operativos
                        aparecerán en esta sección.
                      </span>
                    </div>
                  )}
                </div>
              </article>

              <article className="inicio-panel">
                <div className="inicio-panel-header">
                  <div>
                    <h2>Alertas Recientes</h2>

                    <p>
                      Eventos que requieren seguimiento.
                    </p>
                  </div>

                  <AlertTriangle size={22} />
                </div>

                <div className="alertas-lista">
                  {alertasRecientes.map((alerta) => {
                    const Icono =
  alerta.prioridad === "Crítica"
    ? ShieldAlert
    : alerta.prioridad === "Alta"
    ? AlertTriangle
    : CircleAlert;

                    return (
                      <div
                        key={alerta.id}
                        className="alerta-item"
                      >
                        <div className="alerta-icono">
                          <Icono size={19} />
                        </div>

                        <div className="alerta-informacion">
                          <strong>{alerta.titulo}</strong>

                          <div>
                            <span>{alerta.prioridad}</span>

                            <small>{alerta.fecha}</small>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
  type="button"
  className="inicio-ver-mas"
  onClick={() => navigate("/alertas")}
>
  Ver todas las alertas

  <ArrowRight size={17} />
</button>
              </article>
            </section>
          </div>

          <aside className="advisory-demo">
            <div className="advisory-demo-header">
              <div className="advisory-demo-brand">
                <span className="advisory-demo-brand-icon">
                  <Sparkles size={17} />
                </span>

                <div>
                  <h2>GANUS Advisory</h2>

                  <span>Asesor operativo</span>
                </div>
              </div>

              <span className={`advisory-demo-estado ${estadoAsesor.clase}`}>
                <i />
                {estadoAsesor.texto}
              </span>
            </div>

            <div className="advisory-demo-contexto">
              <span>Contexto actual</span>
              <strong>{resumen.finca ?? "Todas las fincas"}</strong>
              <p>
                {prioridadesAsesor.length
                  ? `${prioridadesAsesor.length} asuntos priorizados con tareas, alertas, indicadores y objetivos.`
                  : "Sin tareas vencidas, alertas abiertas ni riesgos detectados."}
              </p>
            </div>

            <div
              ref={advisoryMensajesRef}
              className="advisory-demo-conversacion"
            >
              {mensajesAdvisory.map((mensaje) => {
                if (mensaje.tipo === "usuario") {
                  return (
                    <div
                      key={mensaje.id}
                      className="advisory-demo-chat advisory-demo-chat--usuario"
                    >
                      <div className="advisory-demo-chat-burbuja">
                        <span className="advisory-demo-chat-autor">Tú</span>
                        <p>{mensaje.texto}</p>
                      </div>
                    </div>
                  );
                }

                return (
                  <article key={mensaje.id} className="advisory-respuesta">
                    <div className="advisory-respuesta__header">
                      <span className="advisory-respuesta__icon">
                        <Bot size={15} />
                      </span>
                      <div>
                        <strong>GANUS Advisory</strong>
                        <small>Datos actuales de la operación</small>
                      </div>
                    </div>

                    <div className="advisory-respuesta__contenido">
                      <h3>{mensaje.titulo}</h3>
                      <p>{mensaje.texto}</p>

                      {mensaje.puntos?.length > 0 && (
                        <div className="advisory-respuesta__puntos">
                          {mensaje.puntos.map((punto, indice) => (
                            <div key={indice}>
                              <CircleCheck size={13} />
                              <span>{punto}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {mensaje.accion && (
                        <div className="advisory-respuesta__recomendacion">
                          <button type="button" className="advisory-respuesta__accion" onClick={() => navigate(mensaje.accion.ruta)}>
                            <Sparkles size={13} /> {mensaje.accion.texto}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="advisory-demo-opciones">
              <span className="advisory-demo-opciones-titulo">
                Consultas sugeridas
              </span>

              <div className="advisory-demo-opciones-grid">
                {CONSULTAS_RAPIDAS.map(({ texto, etiqueta, icono: Icono }) => (
                  <button key={etiqueta} type="button" onClick={() => enviarConsultaAdvisory(texto)}>
                    <Icono size={15} />
                    {etiqueta}
                  </button>
                ))}
              </div>
            </div>

            <form className="advisory-demo-input" onSubmit={manejarSubmitAdvisory}>
              <input
                type="text"
                value={consulta}
                onChange={(event) => setConsulta(event.target.value)}
                placeholder="Consulta a GANUS Advisory..."
                autoComplete="off"
              />
              <button type="submit" disabled={!consulta.trim()} aria-label="Enviar consulta">
                <Send size={18} />
              </button>
            </form>

            <p className="advisory-demo-nota">
              Las respuestas se calculan en el dispositivo con los datos
              registrados en GANUS. <button type="button" onClick={() => navigate("/advisory")}>Abrir Advisory completo</button>
            </p>
          </aside>
        </div>
      </main>

      <Modal
        isOpen={configurandoIndicadores}
        titulo="Indicadores del negocio"
        onClose={() => setConfigurandoIndicadores(false)}
      >
        <SelectorIndicadores
          onGuardado={() => setConfigurandoIndicadores(false)}
          onCancelar={() => setConfigurandoIndicadores(false)}
        />
      </Modal>
    </>
  );
}