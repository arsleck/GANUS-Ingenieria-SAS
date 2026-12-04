/**
 * ==========================================================
 * Componente: ScopeStep
 *
 * Responsabilidad:
 * Configurar el contexto operativo y el alcance de la rutina.
 * ==========================================================
 */

import { MapPinned } from "lucide-react";

import { scopeTypes } from "../../../constants/scopeCatalog";
import { obtenerLotes } from "../../../services/loteService";
import { obtenerOrganizacion } from "../../../services/organizationStorageService";

const getContext = () => {
    const organization = obtenerOrganizacion();
    const groups = organization.groups || [];
    const farms = (organization.farms || []).map((farm) => ({
        id: farm.id,
        groupId: farm.organizationGroupId || farm.groupId || "",
        name: farm.nombre || farm.name,
        active: farm.estado !== "Inactivo" && farm.active !== false,
    })).filter((farm) => farm.active);
    const lots = obtenerLotes();
    const areas = lots.flatMap((lot) => (lot.areas || []).map((area) => ({ ...area, lotId: lot.id })));
    return { groups: groups.filter((group) => group.active !== false), farms, lots, areas };
};

export default function ScopeStep({

    routine,

    setRoutine,

}) {

    const scope = routine.scope || {};
    const { groups, farms, lots } = getContext();

    const handleChange = (field, value) => {

    setRoutine((prev) => ({

        ...prev,

        scope: {

            ...prev.scope,

            [field]: value,

        },

    }));

};

    const availableFarms = farms.filter((farm) =>
        !scope.groupId || String(farm.groupId) === String(scope.groupId) || (!farm.groupId && scope.groupId === "")
    );

    const availableLots = lots.filter(

        lot =>

            String(lot.farmId) === String(scope.farmId)

    );



    return (

        <section className="make-step">

            <div className="step-section-header">

                <div className="step-section-icon">

                    <MapPinned size={22} />

                </div>

                <div>

                    <h3>

                        Contexto operativo

                    </h3>

                    <p>

                        Defina el alcance donde será ejecutada la rutina.

                    </p>

                </div>

            </div>

            <div className="form-grid">

                <div className="form-group">

                    <label>

                        Grupo Empresarial

                    </label>

                    <select

                        value={scope.groupId || ""}

                        onChange={(e) => {

    const value = e.target.value;

    setRoutine((prev) => ({

        ...prev,

        scope: {

            ...prev.scope,

            groupId: value,
            farmId: "",
            lotId: "",

        },

    }));

}}

                    >

                        <option value="">
                            Todos los grupos / finca independiente
                        </option>

                        {

                            groups.map(group=>(

                                <option

                                    key={group.id}

                                    value={group.id}

                                >

                                    {group.name}

                                </option>

                            ))

                        }

                    </select>

                </div>

                <div className="form-group">

                    <label>

                        Finca

                    </label>

                    <select

                        value={scope.farmId || ""}

                        onChange={(e) => {

    const value = e.target.value;

    setRoutine((prev) => ({

        ...prev,

        scope: {

            ...prev.scope,

            farmId: value,
            lotId: "",

        },

    }));

}}

                    >

                        <option value="">
                            Seleccione una finca
                        </option>

                        {

                            availableFarms.map(farm=>(

                                <option

                                    key={farm.id}

                                    value={farm.id}

                                >

                                    {farm.name}

                                </option>

                            ))

                        }

                    </select>

                </div>

                <div className="form-group">

                    <label>

                        Lote

                    </label>

                    <select

                        value={scope.lotId || ""}

                        onChange={(e)=>{

                            handleChange("lotId", e.target.value);

                        }}

                    >

                        <option value="">
                            Todos los lotes de la finca
                        </option>

                        {

                            availableLots.map(lot=>(

                                <option

                                    key={lot.id}

                                    value={lot.id}

                                >

                                    {lot.nombre || lot.name}

                                </option>

                            ))

                        }

                    </select>

                </div>

                <div className="form-group">

                    <label>

                        Tipo de alcance

                    </label>

                    <select

                        value={scope.scopeType || ""}

                        onChange={(e)=>

                            handleChange(

                                "scopeType",

                                e.target.value

                            )

                        }

                    >

                        <option value="">Seleccione un tipo de alcance</option>

                        {

                            scopeTypes.map(type=>(

                                <option

                                    key={type.id}

                                    value={type.id}

                                >

                                    {type.name}

                                </option>

                            ))

                        }

                    </select>

                </div>

                {scope.scopeType === "sample" && (
                    <div className="form-group">
                        <label>Porcentaje de muestra</label>
                        <input
                            type="number"
                            min="1"
                            max="100"
                            value={scope.percentage || ""}
                            onChange={(e) => handleChange("percentage", e.target.value)}
                            placeholder="Ej. 20"
                        />
                    </div>
                )}

                {scope.scopeType === "range" && (
                    <>
                        <div className="form-group">
                            <label>Inicio del rango</label>
                            <input type="number" min="0" value={scope.rangeStart || ""} onChange={(e) => handleChange("rangeStart", e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Fin del rango</label>
                            <input type="number" min="0" value={scope.rangeEnd || ""} onChange={(e) => handleChange("rangeEnd", e.target.value)} />
                        </div>
                    </>
                )}

                <div className="form-group">

                    <label>

                        Observaciones

                    </label>

                    <input

                        type="text"

                        placeholder="Observaciones del alcance..."

                        value={scope.notes || ""}

                        onChange={(e)=>

                            handleChange(

                                "notes",

                                e.target.value

                            )

                        }

                    />

                </div>

            </div>

        </section>

    );

}