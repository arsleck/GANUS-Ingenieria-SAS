import { CalendarDays, ChevronLeft, ChevronRight, Repeat, Users } from "lucide-react";

import { fechaLocal, inicioDeSemana, proyectarOcurrencias } from "../../services/planificacionService";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const DIAS_LARGOS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const corto = (mes) => MESES[mes].slice(0, 3);

const VISTAS = [
  { id: "dia", nombre: "Día" },
  { id: "semana", nombre: "Semana" },
  { id: "mes", nombre: "Mes" },
];

const claseEstado = (tarea) => (tarea.vencida ? "vencida" : tarea.estado.split(" ")[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
const clave = (fecha) => fechaLocal(fecha).slice(0, 10);
const sumarDias = (fecha, dias) => {
  const nueva = new Date(fecha);
  nueva.setDate(nueva.getDate() + dias);
  return nueva;
};

/** Días visibles según la vista: 1, 7 o las semanas completas del mes. */
function diasDeVista(vista, fecha) {
  if (vista === "dia") {
    const dia = new Date(fecha);
    dia.setHours(0, 0, 0, 0);
    return [dia];
  }
  if (vista === "semana") return Array.from({ length: 7 }, (_, i) => sumarDias(inicioDeSemana(fecha), i));
  const primero = new Date(fecha.getFullYear(), fecha.getMonth(), 1);
  const ultimo = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0);
  const inicio = inicioDeSemana(primero);
  const semanas = Math.ceil((((primero.getDay() + 6) % 7) + ultimo.getDate()) / 7);
  return Array.from({ length: semanas * 7 }, (_, i) => sumarDias(inicio, i));
}

function tituloDeVista(vista, fecha, dias) {
  if (vista === "dia") return `${DIAS_LARGOS[fecha.getDay()]} ${fecha.getDate()} de ${MESES[fecha.getMonth()]} ${fecha.getFullYear()}`;
  if (vista === "mes") return `${MESES[fecha.getMonth()][0].toUpperCase()}${MESES[fecha.getMonth()].slice(1)} ${fecha.getFullYear()}`;
  const [inicio, fin] = [dias[0], dias.at(-1)];
  return `${inicio.getDate()} ${corto(inicio.getMonth())} – ${fin.getDate()} ${corto(fin.getMonth())} ${fin.getFullYear()}`;
}

function Evento({ tarea, onSeleccionar, detalle = false }) {
  return (
    <button
      type="button"
      className={`plan-evento plan-evento--${tarea.prioridad} plan-evento--${claseEstado(tarea)} ${tarea.proyectada ? "plan-evento--proyectada" : ""}`}
      onClick={() => onSeleccionar(tarea)}
      title={tarea.proyectada ? `Repetición proyectada de ${tarea.codigo}` : `${tarea.codigo} · ${tarea.estado}`}
    >
      <strong>{tarea.proyectada && <Repeat size={11} />} {tarea.nombre}</strong>
      <span>{tarea.fechaInicio.slice(11)} – {tarea.fechaFin.slice(11)}{detalle && ` · ${tarea.formularioNombre ?? ""}`}</span>
      <span>{tarea.recursoNombre || "Sin recurso"}</span>
      {detalle && !tarea.proyectada && (
        <span className="plan-evento__barra"><i style={{ width: `${tarea.avance.porcentaje}%` }} /></span>
      )}
      <small>
        <Users size={11} /> {tarea.avance.ejecutados}/{tarea.avance.total} · {tarea.proyectada ? "Proyectada" : tarea.vencida ? "Vencida" : tarea.estado}
      </small>
    </button>
  );
}

/**
 * Calendario de Planificación (PL-01) con vistas de día, semana y
 * mes. Muestra las tareas asignadas a los recursos; una tarea de
 * varios días aparece en cada uno. Las repeticiones futuras de las
 * tareas periódicas se ven como "proyectadas" (borde punteado).
 */
export default function CalendarioPlanificacion({ tareas, vista, fecha, onCambiarVista, onCambiarFecha, onSeleccionar }) {
  const dias = diasDeVista(vista, fecha);
  const hoy = clave(new Date());
  const todas = [...tareas, ...proyectarOcurrencias(tareas, dias.at(-1))];

  const tareasDelDia = (dia) => {
    const k = clave(dia);
    return todas
      .filter((tarea) => tarea.fechaInicio.slice(0, 10) <= k && tarea.fechaFin.slice(0, 10) >= k)
      .sort((a, b) => a.fechaInicio.slice(11).localeCompare(b.fechaInicio.slice(11)));
  };

  const mover = (sentido) => {
    if (vista === "mes") return onCambiarFecha(new Date(fecha.getFullYear(), fecha.getMonth() + sentido, 1));
    return onCambiarFecha(sumarDias(fecha, sentido * (vista === "dia" ? 1 : 7)));
  };

  const abrirDia = (dia) => {
    onCambiarFecha(dia);
    onCambiarVista("dia");
  };

  const delDiaActual = vista === "dia" ? tareasDelDia(dias[0]) : [];

  return (
    <section className="plan-card plan-calendario">
      <header className="plan-calendario__barra">
        <div className="plan-segmento" role="tablist" aria-label="Vista del calendario">
          {VISTAS.map(({ id, nombre }) => (
            <button key={id} type="button" role="tab" aria-selected={vista === id} className={vista === id ? "activo" : ""} onClick={() => onCambiarVista(id)}>
              {nombre}
            </button>
          ))}
        </div>
        <button type="button" className="plan-icono" onClick={() => mover(-1)} aria-label="Anterior"><ChevronLeft size={18} /></button>
        <span><CalendarDays size={16} /> {tituloDeVista(vista, fecha, dias)}</span>
        <button type="button" className="plan-icono" onClick={() => mover(1)} aria-label="Siguiente"><ChevronRight size={18} /></button>
        <button type="button" className="plan-btn plan-btn--suave" onClick={() => onCambiarFecha(new Date())}>Hoy</button>
      </header>

      {vista === "dia" && (
        <div className="plan-agenda">
          {delDiaActual.length ? delDiaActual.map((tarea) => (
            <div key={tarea.id} className="plan-agenda__fila">
              <time>{tarea.fechaInicio.slice(0, 10) < clave(dias[0]) ? "Continúa" : tarea.fechaInicio.slice(11)}</time>
              <Evento tarea={tarea} onSeleccionar={onSeleccionar} detalle />
            </div>
          )) : (
            <p className="plan-vacio">No hay tareas para este día. Use <strong>Crear tarea</strong> para programar una.</p>
          )}
        </div>
      )}

      {vista === "semana" && (
        <div className="plan-semana">
          {dias.map((dia, i) => {
            const k = clave(dia);
            const delDia = tareasDelDia(dia);
            return (
              <div key={k} className={`plan-dia ${k === hoy ? "plan-dia--hoy" : ""}`}>
                <button type="button" className="plan-dia__titulo" onClick={() => abrirDia(dia)} title="Ver el día">
                  {DIAS[i]} <strong>{dia.getDate()}</strong>
                </button>
                {delDia.map((tarea) => <Evento key={tarea.id} tarea={tarea} onSeleccionar={onSeleccionar} />)}
                {!delDia.length && <span className="plan-dia__vacio">—</span>}
              </div>
            );
          })}
        </div>
      )}

      {vista === "mes" && (
        <div className="plan-mes">
          {DIAS.map((dia) => <div key={dia} className="plan-mes__cabecera">{dia}</div>)}
          {dias.map((dia) => {
            const k = clave(dia);
            const delDia = tareasDelDia(dia);
            const fuera = dia.getMonth() !== fecha.getMonth();
            return (
              <div key={k} className={`plan-mes__celda ${fuera ? "fuera" : ""} ${k === hoy ? "hoy" : ""}`}>
                <button type="button" className="plan-mes__numero" onClick={() => abrirDia(dia)} title="Ver el día">{dia.getDate()}</button>
                {delDia.slice(0, 3).map((tarea) => (
                  <button
                    type="button"
                    key={tarea.id}
                    className={`plan-chip plan-chip--${claseEstado(tarea)} ${tarea.proyectada ? "plan-chip--proyectada" : ""}`}
                    onClick={() => onSeleccionar(tarea)}
                    title={`${tarea.nombre} · ${tarea.proyectada ? "Proyectada" : tarea.vencida ? "Vencida" : tarea.estado}`}
                  >
                    <i className={`plan-punto plan-punto--${tarea.prioridad}`} />{tarea.nombre}
                  </button>
                ))}
                {delDia.length > 3 && (
                  <button type="button" className="plan-mes__mas" onClick={() => abrirDia(dia)}>+{delDia.length - 3} más</button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <footer className="plan-leyenda">
        {["Crítica", "Alta", "Media", "Baja"].map((p) => <span key={p}><i className={`plan-punto plan-punto--${p}`} />{p}</span>)}
        <span><i className="plan-punto plan-punto--borrador" />Borrador</span>
        <span><i className="plan-punto plan-punto--completada" />Completada</span>
        <span><i className="plan-punto plan-punto--vencida" />Vencida</span>
        <span><Repeat size={11} /> Repetición proyectada</span>
      </footer>
    </section>
  );
}
