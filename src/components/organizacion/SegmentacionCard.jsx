/**
 * ==========================================================
 * Componente: SegmentacionCard
 * Módulo: Organización
 *
 * Responsabilidad:
 * Administrar la segmentación física de cada finca (OR-03).
 * Los tipos de segmento son parametrizables y cada segmento
 * puede depender de otro de la misma finca. Los segmentos
 * activos se ofrecen como ubicación al registrar activos.
 * ==========================================================
 */

import { useState } from "react";
import { Plus } from "lucide-react";

import SearchInput from "../common/SearchInput";
import PrimaryButton from "../common/PrimaryButton";
import DataTable from "../common/DataTable";
import ActionButtons from "../common/ActionButtons";
import Modal from "../common/Modal";
import ConfirmModal from "../common/ConfirmModal";

import { obtenerFincas } from "../../services/organizationService";
import {
    obtenerLotes,
    crearLote,
    actualizarLote,
    desactivarLote,
    obtenerTiposSegmento,
    agregarTipoSegmento,
    rutaSegmento,
} from "../../services/loteService";

import "./GrupoEmpresarialCard.css";
import "./FormularioGrupo.css";

const formularioVacio = { finca: "", nombre: "", tipo: "Lote", padreId: "", capacidad: 0, notas: "", estado: "Activo" };

function FormularioSegmento({ segmento, fincas, segmentos, tipos, onGuardar, onCancelar }) {
    const [formulario, setFormulario] = useState(() => (segmento ? { ...formularioVacio, ...segmento } : formularioVacio));

    const padresPosibles = segmentos.filter((item) =>
        item.finca === formulario.finca && item.estado === "Activo" && item.id !== segmento?.id
    );

    const cambiar = (e) => {
        const { name, value } = e.target;
        setFormulario((prev) => (name === "finca" ? { ...prev, finca: value, padreId: "" } : { ...prev, [name]: value }));
    };

    return (
        <div className="formulario-grupo">
            <form onSubmit={(e) => { e.preventDefault(); onGuardar(formulario); }}>
                <div className="campo">
                    <label>Finca</label>
                    <select name="finca" value={formulario.finca} onChange={cambiar} required disabled={Boolean(segmento)}>
                        <option value="">Seleccione la finca</option>
                        {fincas.map((finca) => <option key={finca.id} value={finca.nombre}>{finca.nombre}</option>)}
                    </select>
                </div>
                <div className="form-grid-2">
                    <div className="campo">
                        <label>Tipo de segmento</label>
                        <select name="tipo" value={formulario.tipo} onChange={cambiar} required>
                            {tipos.map((tipo) => <option key={tipo}>{tipo}</option>)}
                        </select>
                    </div>
                    <div className="campo">
                        <label>Nombre</label>
                        <input name="nombre" value={formulario.nombre} onChange={cambiar} required placeholder="Ej. Potrero 3" />
                    </div>
                </div>
                <div className="form-grid-2">
                    <div className="campo">
                        <label>Ubicado dentro de (opcional)</label>
                        <select name="padreId" value={formulario.padreId} onChange={cambiar} disabled={!formulario.finca}>
                            <option value="">Directamente en la finca</option>
                            {padresPosibles.map((item) => <option key={item.id} value={item.id}>{item.tipo} · {rutaSegmento(item, segmentos)}</option>)}
                        </select>
                    </div>
                    <div className="campo">
                        <label>Capacidad (animales)</label>
                        <input type="number" min="0" name="capacidad" value={formulario.capacidad} onChange={cambiar} />
                    </div>
                </div>
                <div className="campo">
                    <label>Notas</label>
                    <input name="notas" value={formulario.notas} onChange={cambiar} />
                </div>
                <div className="acciones">
                    <button type="button" className="btn-cancelar" onClick={onCancelar}>Cancelar</button>
                    <button type="submit" className="btn-guardar">Guardar segmento</button>
                </div>
            </form>
        </div>
    );
}

export default function SegmentacionCard() {
    const [segmentos, setSegmentos] = useState(() => obtenerLotes());
    const [tipos, setTipos] = useState(() => obtenerTiposSegmento());
    const [busqueda, setBusqueda] = useState("");
    const [fincaFiltro, setFincaFiltro] = useState("");
    const [editando, setEditando] = useState(null);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [desactivando, setDesactivando] = useState(null);
    const [nuevoTipo, setNuevoTipo] = useState("");

    const fincas = obtenerFincas().filter((finca) => finca.estado === "Activo");

    const recargar = () => setSegmentos(obtenerLotes());
    const cerrar = () => { setMostrarFormulario(false); setEditando(null); };

    const guardar = (datos) => {
        try {
            if (editando) actualizarLote(editando.id, datos);
            else crearLote(datos);
            recargar();
            cerrar();
        } catch (error) {
            alert(error.message);
        }
    };

    const agregarTipo = () => {
        try {
            setTipos(agregarTipoSegmento(nuevoTipo));
            setNuevoTipo("");
        } catch (error) {
            alert(error.message);
        }
    };

    const texto = busqueda.trim().toLowerCase();
    const filtrados = segmentos.filter((item) =>
        (!fincaFiltro || item.finca === fincaFiltro)
        && `${item.id} ${item.nombre} ${item.tipo} ${item.finca}`.toLowerCase().includes(texto)
    );

    return (
        <section className="grupo-card">
            <div className="grupo-header">
                <div>
                    <h2>Segmentación física</h2>
                    <p>Defina lotes, parcelas, potreros, corrales u otros niveles de cada finca. Estas ubicaciones se asignan a los activos en Inventario.</p>
                </div>
            </div>

            <div className="grupo-toolbar">
                <SearchInput placeholder="Buscar segmento..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
                <select className="fincas-grupo-filtro" value={fincaFiltro} onChange={(e) => setFincaFiltro(e.target.value)} aria-label="Filtrar por finca">
                    <option value="">Todas las fincas</option>
                    {fincas.map((finca) => <option key={finca.id} value={finca.nombre}>{finca.nombre}</option>)}
                </select>
                <PrimaryButton onClick={() => { setEditando(null); setMostrarFormulario(true); }}>Nuevo segmento</PrimaryButton>
            </div>

            <div className="segmentacion-tipos">
                <span>Tipos disponibles:</span>
                {tipos.map((tipo) => <span key={tipo} className="segmentacion-tipo">{tipo}</span>)}
                <input value={nuevoTipo} onChange={(e) => setNuevoTipo(e.target.value)} placeholder="Nuevo tipo (ej. Bodega)" aria-label="Nuevo tipo de segmento" />
                <button type="button" onClick={agregarTipo} disabled={!nuevoTipo.trim()}><Plus size={14} /> Agregar tipo</button>
            </div>

            <DataTable
                columns={["Código", "Finca", "Tipo", "Ubicación", "Capacidad", "Estado", "Acciones"]}
                rows={filtrados.map((item) => ({
                    codigo: item.id,
                    finca: item.finca,
                    tipo: item.tipo,
                    ubicacion: rutaSegmento(item, segmentos),
                    capacidad: item.capacidad || "-",
                    estado: item.estado,
                    acciones: (
                        <ActionButtons
                            onEdit={() => { setEditando(item); setMostrarFormulario(true); }}
                            onDelete={item.estado === "Activo" ? () => setDesactivando(item) : undefined}
                        />
                    ),
                }))}
            />

            <Modal isOpen={mostrarFormulario} titulo={editando ? "Editar segmento" : "Nuevo segmento"} onClose={cerrar}>
                <FormularioSegmento
                    segmento={editando}
                    fincas={fincas}
                    segmentos={segmentos}
                    tipos={tipos}
                    onGuardar={guardar}
                    onCancelar={cerrar}
                />
            </Modal>

            <ConfirmModal
                isOpen={Boolean(desactivando)}
                titulo="Confirmar desactivación"
                mensaje={desactivando ? `¿Desactivar el segmento "${desactivando.nombre}"?` : ""}
                textoBoton="Desactivar"
                onConfirm={() => { desactivarLote(desactivando.id); setDesactivando(null); recargar(); }}
                onCancel={() => setDesactivando(null)}
            />
        </section>
    );
}
