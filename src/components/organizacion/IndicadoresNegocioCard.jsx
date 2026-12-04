/**
 * ==========================================================
 * Componente: IndicadoresNegocioCard
 * Módulo: Organización
 *
 * Responsabilidad:
 * Consultar y editar los indicadores del negocio definidos en
 * el onboarding, con sus metas.
 * ==========================================================
 */

import { useState } from "react";

import PrimaryButton from "../common/PrimaryButton";
import DataTable from "../common/DataTable";
import Modal from "../common/Modal";
import SelectorIndicadores from "../indicadores/SelectorIndicadores";

import { calcularIndicadoresNegocio } from "../../services/indicadoresNegocioService";

import "./GrupoEmpresarialCard.css";

export default function IndicadoresNegocioCard() {
    const [indicadores, setIndicadores] = useState(() => calcularIndicadoresNegocio());
    const [abierto, setAbierto] = useState(false);

    const alGuardar = () => {
        setIndicadores(calcularIndicadoresNegocio());
        setAbierto(false);
    };

    return (
        <section className="grupo-card">
            <div className="grupo-header">
                <div>
                    <h2>Indicadores del negocio</h2>
                    <p>Indicadores que la operación sigue en el Dashboard, con su meta. Se definen en el onboarding y se pueden ajustar aquí.</p>
                </div>
            </div>

            <div className="grupo-toolbar">
                <PrimaryButton onClick={() => setAbierto(true)}>Configurar indicadores</PrimaryButton>
            </div>

            <DataTable
                columns={["Indicador", "Categoría", "Valor actual", "Meta"]}
                rows={indicadores.map((indicador) => ({
                    indicador: indicador.nombre,
                    categoria: indicador.categoria,
                    valor: indicador.valor === null ? "Sin datos" : `${indicador.texto} ${indicador.unidad}`,
                    meta: indicador.textoMeta || "-",
                }))}
            />

            <Modal isOpen={abierto} titulo="Indicadores del negocio" onClose={() => setAbierto(false)}>
                <SelectorIndicadores onGuardado={alGuardar} onCancelar={() => setAbierto(false)} />
            </Modal>
        </section>
    );
}
