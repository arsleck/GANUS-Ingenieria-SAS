/**
 * ==========================================================
 * Datos: Procesos, actividades y ciclos de vida base
 * Módulo: Organización
 *
 * Catálogo inicial para una operación ganadera. El cliente
 * puede ajustarlo desde Organización; los formularios de
 * Field Engine se vinculan a cada proceso al publicarse.
 * ==========================================================
 */

import { formulariosPorProceso } from "./formulariosBase";

export const procesosBase = [
  { id: "PRC-SAN", code: "PRC-0001", name: "Sanidad animal", description: "Vacunación, desparasitación, tratamientos y eventos sanitarios." },
  { id: "PRC-REP", code: "PRC-0002", name: "Reproducción", description: "Inseminación, diagnóstico de preñez y partos." },
  { id: "PRC-NUT", code: "PRC-0003", name: "Nutrición y crecimiento", description: "Control de peso y ciclos de ceba." },
  { id: "PRC-INV", code: "PRC-0004", name: "Gestión del hato", description: "Registro, compra, venta y mortalidad de animales." },
  { id: "PRC-BIE", code: "PRC-0005", name: "Bienestar animal", description: "Inspecciones de bienestar y condiciones del entorno." },
].map((proceso) => ({ ...proceso, formIds: formulariosPorProceso[proceso.id] ?? [], active: true }));

export const actividadesBase = [
  { id: "ACT-VAC", code: "ACT-0001", name: "Vacunación", processIds: ["PRC-SAN"] },
  { id: "ACT-DES", code: "ACT-0002", name: "Desparasitación", processIds: ["PRC-SAN"] },
  { id: "ACT-TRA", code: "ACT-0003", name: "Tratamiento médico", processIds: ["PRC-SAN"] },
  { id: "ACT-INS", code: "ACT-0004", name: "Inseminación", processIds: ["PRC-REP"] },
  { id: "ACT-PRE", code: "ACT-0005", name: "Diagnóstico de preñez", processIds: ["PRC-REP"] },
  { id: "ACT-PAR", code: "ACT-0006", name: "Atención de parto", processIds: ["PRC-REP", "PRC-INV"] },
  { id: "ACT-PES", code: "ACT-0007", name: "Pesaje", processIds: ["PRC-NUT", "PRC-INV"] },
  { id: "ACT-COM", code: "ACT-0008", name: "Compra y venta", processIds: ["PRC-INV"] },
  { id: "ACT-INP", code: "ACT-0009", name: "Inspección de bienestar", processIds: ["PRC-BIE", "PRC-SAN"] },
].map((actividad) => ({ ...actividad, processId: actividad.processIds[0], description: "", active: true }));

export const ciclosVidaBase = [
  {
    id: "CV-CEBA",
    code: "CV-0001",
    nombre: "Ciclo de ceba bovina",
    categoria: "Bovino",
    activo: true,
    etapas: [
      { nombre: "Cría", duracionDias: 240, tratamiento: "Vacunación de terneros y destete" },
      { nombre: "Levante", duracionDias: 180, tratamiento: "Desparasitación trimestral y pesaje mensual" },
      { nombre: "Ceba", duracionDias: 120, tratamiento: "Suplementación y pesaje quincenal" },
    ],
  },
];
