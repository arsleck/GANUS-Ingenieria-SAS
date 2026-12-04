/**
 * Alertas iniciales basadas en los eventos de alerta del dataset
 * de pruebas (hoja ALERTA_EVENTO).
 */
const alertasIniciales = [
  {
    id: 1,
    activoId: "ACT-001",
    tipoAlerta: "SEGUIMIENTO",
    prioridad: "Media",
    titulo: "Animal bajo peso",
    descripcion: "Vaca 1 registra el menor peso del hato. Revisar la evolución del último pesaje.",
    fechaGeneracion: "2026-07-05",
    estado: "Pendiente",
  },
  {
    id: 2,
    activoId: "ACT-003",
    tipoAlerta: "SANIDAD",
    prioridad: "Alta",
    titulo: "Vacuna pendiente",
    descripcion: "Vaca 3 está gestante y tiene pendiente el refuerzo de vacunación.",
    fechaGeneracion: "2026-07-05",
    estado: "Pendiente",
  },
  {
    id: 3,
    activoId: "ACT-018",
    tipoAlerta: "REPRODUCCION",
    prioridad: "Baja",
    titulo: "Próximo parto",
    descripcion: "Búfala 3 se acerca a la fecha estimada de parto.",
    fechaGeneracion: "2026-07-06",
    estado: "Pendiente",
  },
];

export default alertasIniciales;
