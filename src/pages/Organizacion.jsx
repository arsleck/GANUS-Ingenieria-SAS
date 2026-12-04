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

import "../styles/organizacion.css";

export default function Organizacion() {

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

<section className="seccion-organizacion">

    <GrupoEmpresarialCard />

</section>

<section className="seccion-organizacion">

    <FincasCard />

</section>

<section className="seccion-organizacion">
    <SegmentacionCard />
</section>

<section className="seccion-organizacion">

    <UsuariosCard /> 

</section>

<section className="seccion-organizacion">

    <RolesCard /> 

</section>

<section className="seccion-organizacion">

    <PermisosCard /> 

</section>

<section className="seccion-organizacion">

    <ProcesosCard />

</section>

<section className="seccion-organizacion">

    <TiposActividadCard />

</section>

<section className="seccion-organizacion">
    <CiclosVidaCard />
</section>

<section className="seccion-organizacion">
    <IndicadoresNegocioCard />
</section>


            </main>

        </>

    );

}