import { useMemo, useState } from "react";
import {
    Pencil,
    Eye,
    Play,
    Pause,
    ClipboardPlus,
    CheckCircle2,
    CalendarClock,
    XCircle,
} from "lucide-react";

import useMake from "../../../hooks/useMake";
import {
    changeRoutineStatus,
    generateWorkOrder,
    generateWorkOrdersForRoutine,
} from "../../../services/makeService";

import Modal from "../../common/Modal";
import RoutineDetails from "./RoutineDetails";
import RoutineFilters from "./RoutineFilters";

const STATUS_LABELS = {
    draft: "Borrador",
    validated: "Validada",
    scheduled: "Programada",
    active: "En ejecución",
    paused: "Pausada",
    finished: "Completada",
    cancelled: "Cancelada",
};

export default function RoutineTable({ onEdit }) {
    const dashboard = useMake();
    const routines = dashboard.routines || [];
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedRoutine, setSelectedRoutine] = useState(null);

    const filteredRoutines = useMemo(() => {
        const query = search.trim().toLowerCase();
        return routines.filter((routine) => {
            const matchesSearch = !query || String(routine.name || "").toLowerCase().includes(query);
            const matchesStatus = statusFilter === "all" || routine.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [routines, search, statusFilter]);

    const handleChangeStatus = (routineId, status) => {
        try {
            changeRoutineStatus(routineId, status);
        } catch (error) {
            alert(error.message);
        }
    };

    const handleGenerateWorkOrder = (routineId) => {
        try {
            const created = generateWorkOrder(routineId);
            alert(`Orden de trabajo generada correctamente: ${created.code || created.id}.`);
        } catch (error) {
            alert(error.message);
        }
    };

    const handleGenerateRoutineOrders = (routineId) => {
        try {
            const created = generateWorkOrdersForRoutine(routineId);
            alert(`Se generaron ${created.length} órdenes según el alcance y la recurrencia configurados.`);
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <>
            <section className="make-panel">
                <div className="panel-header">
                    <div>
                        <span className="make-kicker">CONTROL DE PLANIFICACIÓN</span>
                        <h3>Rutinas</h3>
                        <p className="make-panel-description">Borrador → Validada → Programada → Disponible para campo → Ejecución.</p>
                    </div>
                </div>

                {routines.length === 0 ? (
                    <div className="make-empty-state">
                        <h4>No hay rutinas registradas.</h4>
                        <p>Crea una rutina a partir de un formulario publicado para comenzar la planificación.</p>
                    </div>
                ) : (
                    <>
                        <RoutineFilters
                            search={search}
                            onSearch={setSearch}
                            status={statusFilter}
                            onStatus={setStatusFilter}
                        />

                        <div className="make-table-scroll">
                            <table className="routine-table">
                                <thead>
                                    <tr>
                                        <th>Rutina</th>
                                        <th>Plantilla</th>
                                        <th>Estado</th>
                                        <th>Prioridad</th>
                                        <th>Operadores</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRoutines.map((routine) => (
                                        <tr key={routine.id}>
                                            <td>
                                                <strong>{routine.name || "Rutina sin nombre"}</strong>
                                                <small>{routine.description || "Sin descripción"}</small>
                                            </td>
                                            <td>{routine.templateName || routine.template?.name || "-"}</td>
                                            <td>
                                                <span className={`status-badge status-${routine.status}`}>
                                                    {STATUS_LABELS[routine.status] || routine.status}
                                                </span>
                                            </td>
                                            <td>{routine.priority || "Media"}</td>
                                            <td>{routine.operators?.length || 0}</td>
                                            <td className="routine-actions">
                                                <button type="button" title="Ver detalle" onClick={() => setSelectedRoutine(routine)}>
                                                    <Eye size={18} />
                                                </button>

                                                {routine.status === "draft" && (
                                                    <button type="button" title="Validar rutina" onClick={() => handleChangeStatus(routine.id, "validated")}>
                                                        <CheckCircle2 size={18} />
                                                    </button>
                                                )}

                                                {routine.status === "validated" && (
                                                    <button type="button" title="Programar rutina" onClick={() => handleChangeStatus(routine.id, "scheduled")}>
                                                        <CalendarClock size={18} />
                                                    </button>
                                                )}

                                                {routine.status === "scheduled" && (
                                                    <button type="button" title="Poner disponible para campo" onClick={() => handleChangeStatus(routine.id, "active")}>
                                                        <Play size={18} />
                                                    </button>
                                                )}

                                                {routine.status === "active" && (
                                                    <>
                                                        <button type="button" title="Generar orden unitaria" onClick={() => handleGenerateWorkOrder(routine.id)}>
                                                            <ClipboardPlus size={18} />
                                                        </button>
                                                        <button type="button" title="Generar paquete por alcance" onClick={() => handleGenerateRoutineOrders(routine.id)}>
                                                            <CalendarClock size={18} />
                                                        </button>
                                                        <button type="button" title="Pausar" onClick={() => handleChangeStatus(routine.id, "paused")}>
                                                            <Pause size={18} />
                                                        </button>
                                                    </>
                                                )}

                                                {routine.status === "paused" && (
                                                    <button type="button" title="Reanudar" onClick={() => handleChangeStatus(routine.id, "active")}>
                                                        <Play size={18} />
                                                    </button>
                                                )}

                                                {!['finished', 'cancelled'].includes(routine.status) && (
                                                    <button type="button" title="Cancelar rutina" onClick={() => handleChangeStatus(routine.id, "cancelled")}>
                                                        <XCircle size={18} />
                                                    </button>
                                                )}

                                                <button type="button" title="Editar rutina" onClick={() => onEdit?.(routine)}>
                                                    <Pencil size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>

            <Modal
                isOpen={!!selectedRoutine}
                titulo="Detalle de la rutina"
                onClose={() => setSelectedRoutine(null)}
            >
                <RoutineDetails routine={selectedRoutine} />
            </Modal>
        </>
    );
}
