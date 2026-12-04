/**
 * ==========================================================
 * Componente: FincasCard
 * Módulo: Organización
 *
 * Responsabilidad:
 * Administrar las fincas registradas en GANUS.
 *
 * Desde aquí se podrá:
 * - Buscar fincas.
 * - Crear fincas.
 * - Ver fincas.
 * - Editar fincas.
 * - Desactivar fincas.
 *
 * Por ahora todo funciona con datos locales.
 * ==========================================================
 */

import { useState } from "react";

import SearchInput from "../common/SearchInput";
import PrimaryButton from "../common/PrimaryButton";
import DataTable from "../common/DataTable";
import ActionButtons from "../common/ActionButtons";
import Modal from "../common/Modal";
import ConfirmModal from "../common/ConfirmModal";

import FormularioFinca from "./FormularioFinca";
import VistaFinca from "./VistaFinca";

import {
    obtenerGrupos,
    obtenerFincas,
    crearFinca,
    actualizarFinca,
    desactivarFinca as desactivarFincaService,
} from "../../services/organizationService";

import { describirClasificacion } from "../../data/clasificacionNegocio";

import "./GrupoEmpresarialCard.css";

    export default function FincasCard() {

    // ======================================================
    // Estado principal
    // ======================================================

    const [fincas, setFincas] = useState(() => {

    return obtenerFincas();

});
    // ======================================================
    // Buscador
    // ======================================================

    const [busqueda, setBusqueda] = useState("");

    const [grupoFiltro, setGrupoFiltro] = useState("");

    // ======================================================
    // Formularios
    // ======================================================

    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    const [fincaEditando, setFincaEditando] = useState(null);

    // ======================================================
    // Vista
    // ======================================================

    const [mostrarVista, setMostrarVista] = useState(false);

    const [fincaSeleccionada, setFincaSeleccionada] = useState(null);

    // ======================================================
    // Confirmación
    // ======================================================

    const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

    const [fincaEliminar, setFincaEliminar] = useState(null);

    // ======================================================
// Abrir formulario para crear
// ======================================================

const abrirNuevaFinca = () => {

    setFincaEditando(null);

    setMostrarFormulario(true);

};

// ======================================================
// Cerrar formulario
// ======================================================

const cerrarFormulario = () => {

    setMostrarFormulario(false);

    setFincaEditando(null);

};

// ======================================================
// Cerrar vista
// ======================================================

const cerrarVista = () => {

    setMostrarVista(false);

    setFincaSeleccionada(null);

};

// ======================================================
// Guardar finca
// ======================================================

const guardarFinca = (fincaFormulario) => {

    // ==========================================
    // EDITAR
    // ==========================================

    if (fincaEditando) {

    try {

        actualizarFinca(

            fincaEditando.id,

            fincaFormulario

        );

        setFincas(

            obtenerFincas()

        );

        cerrarFormulario();

    }

    catch (error) {

        console.error(error);

        alert(error.message);

    }

    return;

}

    // ==========================================
    // CREAR
    // ==========================================

    try {

        const nuevaFinca = crearFinca(fincaFormulario);

        setFincas((prev) => [

            ...prev,

            nuevaFinca,

        ]);

        cerrarFormulario();

    }

    catch (error) {

        console.error(error);

        alert(error.message);

    }

};

// ======================================================
// Editar finca
// ======================================================

const editarFinca = (finca) => {

    setFincaEditando(finca);

    setMostrarFormulario(true);

};

// ======================================================
// Ver finca
// ======================================================

const verFinca = (finca) => {

    setFincaSeleccionada(finca);

    setMostrarVista(true);

};

// ======================================================
// Solicitar desactivación
// ======================================================

const desactivarFinca = (finca) => {

    setFincaEliminar(finca);

    setMostrarConfirmacion(true);

};

// ======================================================
// Confirmar desactivación
// ======================================================

const confirmarDesactivacion = () => {

    try {

        desactivarFincaService(fincaEliminar.id);

        setFincas(obtenerFincas());

        setMostrarConfirmacion(false);

        setFincaEliminar(null);

    } catch (error) {

        console.error(error);

        alert(error.message);

    }

};

// ======================================================
// Buscar fincas
// ======================================================

const fincasFiltradas = fincas.filter((finca) => {

    const texto = busqueda.toLowerCase().trim();
    const coincideGrupo = !grupoFiltro || (grupoFiltro === "__independientes__" ? !finca.grupoEmpresarial : finca.grupoEmpresarial === grupoFiltro);
    const contenido = [
        finca.nombre, finca.grupoEmpresarial, finca.municipio, finca.departamento,
        finca.sector, finca.industria, finca.negocio, finca.estado,
    ].filter(Boolean).join(" ").toLowerCase();

    return coincideGrupo && contenido.includes(texto);

});

    // ======================================================
    // Render
    // ======================================================

        return (

    <section className="grupo-card">

        <div className="grupo-header">

            <div>

                <h2>Fincas</h2>

                <p>

                    Administre las fincas registradas dentro de GANUS.

                </p>

            </div>

        </div>

        {/* =======================================
            Barra superior
        ======================================= */}

        <div className="grupo-toolbar">

            <SearchInput
                placeholder="Buscar finca..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
            />

            <select
                className="fincas-grupo-filtro"
                value={grupoFiltro}
                onChange={(e) => setGrupoFiltro(e.target.value)}
                aria-label="Filtrar fincas por Grupo Empresarial"
            >
                <option value="">Todos los grupos</option>
                {obtenerGrupos().map((grupo) => (
                    <option key={grupo.id} value={grupo.nombre}>{grupo.nombre}</option>
                ))}
                <option value="__independientes__">Fincas independientes</option>
            </select>

            <PrimaryButton
                onClick={abrirNuevaFinca}
            >

                Nueva Finca

            </PrimaryButton>

        </div>

        {/* =======================================
    Tabla de Fincas
======================================= */}

<DataTable
    columns={[
    "Código",
    "Nombre",
    "Grupo Empresarial",
    "Ubicación",
    "Industria › Sector › Negocio",
    "Estado",
    "Acciones"
]}
    rows={
    fincasFiltradas.map((finca) => ({
        codigo: finca.codigo || "-",
        nombre: finca.nombre,
        grupoEmpresarial: finca.grupoEmpresarial || "Independiente",
        ubicacion: [finca.municipio, finca.departamento].filter(Boolean).join(", ") || "-",
        clasificacion: describirClasificacion(finca) || "-",
        estado: finca.estado,
        acciones: (
            <ActionButtons
                onView={() => verFinca(finca)}
                onEdit={() => editarFinca(finca)}
                onDelete={() => desactivarFinca(finca)}
            />
        )
    }))
}
/>

{
    fincasFiltradas.length === 0 && (
        <div className="sin-resultados">

            <h3>No se encontraron fincas.</h3>

            <p>
                Intente realizar otra búsqueda o registre una nueva finca.
            </p>

        </div>
    )
}

<Modal
    isOpen={mostrarFormulario}
    titulo={
        fincaEditando
            ? "Editar Finca"
            : "Nueva Finca"
    }
    onClose={cerrarFormulario}
>

    <FormularioFinca
        key={fincaEditando?.id ?? "nueva"}
        finca={fincaEditando}
        onGuardar={guardarFinca}
        onCancelar={cerrarFormulario}
    />

</Modal>

<Modal
    isOpen={mostrarVista}
    titulo="Información de la Finca"
    onClose={cerrarVista}
>

    <VistaFinca
        finca={fincaSeleccionada}
    />

</Modal>

<ConfirmModal
    isOpen={mostrarConfirmacion}
    titulo="Confirmar desactivación"
    mensaje={
        fincaEliminar
            ? `¿Está seguro de desactivar la finca "${fincaEliminar.nombre}"?`
            : ""
    }
    textoBoton="Desactivar"
    onConfirm={confirmarDesactivacion}
    onCancel={() => {

        setMostrarConfirmacion(false);

        setFincaEliminar(null);

    }}
/>

</section>

);

} 