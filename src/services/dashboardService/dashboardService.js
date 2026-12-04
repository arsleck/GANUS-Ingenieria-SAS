/**
 * ==========================================================
 * Servicio: Dashboard
 * Módulo: Dashboard
 *
 * Responsabilidad:
 * Centralizar toda la información utilizada por el Dashboard.
 * ==========================================================
 */

import { obtenerResumenOrganizacion } from "../organizationService";
import { obtenerActivos } from "../activosService";
import { obtenerAlertas } from "../alertasService";
import { obtenerActividades } from "../actividadesService/actividadesService";
import { obtenerResumenAdvisory } from "../knowledgeEngineService";
import { obtenerIndicadoresMotor } from "../knowledgeEngineService";
import { obtenerTareasPlanificadas } from "../planificacionService";
import { indicadoresSeguimiento, tareasEnSeguimiento } from "../seguimientoService";
import { obtenerFincaContexto } from "../contextoService";

/**
 * ==========================================================
 * Resumen Ejecutivo
 * ==========================================================
 */
export function obtenerResumenDashboard() {
    const organizacion = obtenerResumenOrganizacion();
    const finca = obtenerFincaContexto();
    const activos = obtenerActivos().filter((activo) => activo.estado !== "Inactivo" && (!finca || activo.finca === finca));
    const alertas = obtenerAlertas();
    const actividades = obtenerActividades();
    const tareas = tareasEnSeguimiento(obtenerTareasPlanificadas()).filter((tarea) => !finca || tarea.finca === finca);
    const operacion = indicadoresSeguimiento(tareas);

    return {
        grupos: organizacion.grupos,
        fincas: organizacion.fincas,
        usuarios: organizacion.usuarios,
        roles: organizacion.roles,
        finca,
        activos: activos.length,
        animales: activos.filter((activo) => activo.dominio === "Biológico").length,
        actividadesHoy: actividades.length,
        alertasActivas: alertas.filter((alerta) => !alerta.archivada && alerta.estado === "Pendiente").length,
        tareas: operacion.total,
        tareasPendientes: operacion.pendientes + operacion.enCurso,
        cumplimiento: operacion.cumplimiento,
        completadas: operacion.completadas,
        vencidas: operacion.vencidas,
        criticas: operacion.criticas,
    };
}

/**
 * ==========================================================
 * Actividades recientes
 * ==========================================================
 */
export function obtenerActividadesRecientesDashboard() {

    const actividades = obtenerActividades();

    return actividades

        .slice()

        .reverse()

        .slice(0, 5);

}

/**
 * ==========================================================
 * Alertas recientes
 * ==========================================================
 */
export function obtenerAlertasRecientesDashboard() {

    const alertas = obtenerAlertas();

    return alertas

        .slice()

        .reverse()

        .slice(0, 5);

}


/**
 * ==========================================================
 * Advisory Dashboard
 * ==========================================================
 */

export function obtenerAdvisoryDashboard() {

    const resumen = obtenerResumenAdvisory();

    return [

        {
            id: crypto.randomUUID(),

            tipo: "asistente",

            categoria: "operacion",

            titulo: "Resumen de la operación",

            texto:
                "He revisado la información disponible en GANUS. La operación se mantiene estable, aunque existe una alerta crítica que conviene atender con prioridad.",

            puntos: [

                `${resumen.areasSeguimiento} alertas activas registradas`,

                `${resumen.prioridadOperativa} evento clasificado como crítico`,

                `${resumen.areasSeguimiento + 3} tareas pendientes de seguimiento`,

            ],

            recomendacion:
                "Priorizar la revisión del bajo consumo de alimento en el lote 4.",

        },

    ];

}

/**
 * ==========================================================
 * Knowledge Dashboard
 * ==========================================================
 */

export function obtenerKnowledgeDashboard() {
    return obtenerIndicadoresMotor();
}