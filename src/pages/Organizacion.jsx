import Sidebar from "../layouts/Sidebar";
import Navbar from "../layouts/Navbar";
import PageHeader from "../components/common/PageHeader";
import ResumenOrganizacion from "../components/organizacion/ResumenOrganizacion";
import GrupoEmpresarialCard from "../components/organizacion/GrupoEmpresarialCard";
import FincasCard from "../components/organizacion/FincasCard";
import SegmentacionCard from "../components/organizacion/SegmentacionCard";
import UsuariosCard from "../components/organizacion/UsuariosCard";
import RolesCard from "../components/organizacion/RolesCard";
import PermisosCard from "../components/organizacion/PermisosCard";
import ProcesosCard from "../components/organizacion/ProcesosCard";
import TiposActividadCard from "../components/organizacion/TiposActividadCard";
import CiclosVidaCard from "../components/organizacion/CiclosVidaCard";
import IndicadoresNegocioCard from "../components/organizacion/IndicadoresNegocioCard";

import { permisosDeSesion } from "../services/permissionGuard";

import "../styles/organizacion.css";

// Secciones de la página, en orden. El índice superior permite
// saltar a cada una sin recorrer toda la página.
const SECCIONES = [
  { id: "grupos", titulo: "Grupos empresariales", Componente: GrupoEmpresarialCard },
  { id: "fincas", titulo: "Fincas", Componente: FincasCard },
  { id: "segmentacion", titulo: "Segmentación física", Componente: SegmentacionCard },
  { id: "usuarios", titulo: "Usuarios", Componente: UsuariosCard },
  { id: "roles", titulo: "Roles", Componente: RolesCard },
  { id: "permisos", titulo: "Permisos", Componente: PermisosCard },
  { id: "procesos", titulo: "Procesos", Componente: ProcesosCard },
  { id: "actividades", titulo: "Tipos de actividad", Componente: TiposActividadCard },
  { id: "ciclos", titulo: "Ciclos de vida", Componente: CiclosVidaCard },
  { id: "indicadores", titulo: "Indicadores del negocio", Componente: IndicadoresNegocioCard },
];

const irASeccion = (id) => {
  document.getElementById(`org-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export default function Organizacion() {

    // Solo el Administrador modifica la organización (grupos, fincas,
    // usuarios, procesos). Los demás roles con acceso la consultan.
    const soloConsulta = !permisosDeSesion("Grupo Empresarial").editar;

    return (

        <>

            <Sidebar />

            <Navbar />

            <main className="organizacion">

                <PageHeader

                    title="Organización"

                    description="Administre la estructura organizacional de GANUS. Desde este módulo podrá gestionar grupos empresariales, fincas, segmentación física, usuarios, roles, procesos y actividades."

                />

                <ResumenOrganizacion />

                <nav className="organizacion-indice" aria-label="Secciones de Organización">
                    {SECCIONES.map(({ id, titulo }) => (
                        <button key={id} type="button" onClick={() => irASeccion(id)}>
                            {titulo}
                        </button>
                    ))}
                </nav>

                {soloConsulta && (
                    <p className="organizacion-consulta">
                        Modo consulta: su rol puede ver la organización, pero solo el Administrador la modifica.
                    </p>
                )}

                {/* Un fieldset deshabilitado bloquea de una vez todas las acciones de escritura. */}
                <fieldset className="organizacion-secciones" disabled={soloConsulta}>
                    {SECCIONES.map(({ id, Componente }) => (
                        <section key={id} id={`org-${id}`} className="seccion-organizacion">
                            <Componente />
                        </section>
                    ))}
                </fieldset>

            </main>

        </>

    );

}
