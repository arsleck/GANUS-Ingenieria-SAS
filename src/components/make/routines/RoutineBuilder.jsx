import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
    createRoutineFromTemplate,
    updateRoutine,
} from "../../../services/makeService";

import TemplateStep from "../steps/TemplateStep";
import ContextStep from "../steps/ContextStep";
import ScopeStep from "../steps/ScopeStep";
import OperatorsStep from "../steps/OperatorsStep";
import ScheduleStep from "../steps/ScheduleStep";
import SummaryStep from "../steps/SummaryStep";


const STEPS = [
    "Plantilla",
    "Contexto",
    "Alcance",
    "Operadores",
    "Programación",
    "Resumen",
];

export default function RoutineBuilder({
    routine: editingRoutine = null,
    onFinish,
}) {

    const [currentStep, setCurrentStep] = useState(0);

    const [routine, setRoutine] = useState({
        template: null,
        scope: {},
        operators: [],
        schedule: {
            enabled: true,
            startDate: "",
            frequency: 1,
            unit: "days",
            repeat: true,
            specificDays: [],
            endDate: "",
            maxExecutions: "",
            time: "",
        },
    });

    useEffect(() => {

    if (!editingRoutine) {

        return;

    }

    queueMicrotask(() => {

        setRoutine({

            id: editingRoutine.id,

            name: editingRoutine.name,

            description: editingRoutine.description,

            template: {
                id: editingRoutine.templateId,
                name: editingRoutine.templateName,
                consumerModule: editingRoutine.consumerModule,
                processId: editingRoutine.processId || "",
                processName: editingRoutine.processName || "",
                activityTypeId: editingRoutine.activityTypeId || "",
                activityTypeName: editingRoutine.activityTypeName || "",
                assetTypeId: editingRoutine.assetTypeId || "",
                assetTypeName: editingRoutine.assetTypeName || "",
                farmId: editingRoutine.farmId || "",
                farmName: editingRoutine.farmName || "",
                contextKeys: editingRoutine.contextKeys || [],
                searchKeys: editingRoutine.searchKeys || [],
            },

            scope: editingRoutine.scope || {},

            operators: editingRoutine.operators || [],

            schedule: editingRoutine.schedule || {},

            status: editingRoutine.status,

        });

    });

}, [editingRoutine]);

    const nextStep = () => {

    switch (currentStep) {

        case 0:

            if (!routine.template) {

                alert("Debe seleccionar una plantilla.");

                return;

            }

            break;

        case 2:
          if (!routine.scope?.scopeType) {
            alert("Debe definir el alcance de la rutina.");
            return;
          }
          break;

        case 3:

            if (routine.operators.length === 0) {

                alert("Debe asignar al menos un operador.");

                return;

            }

            break;

        case 4:

            if (!routine.schedule?.frequency || !routine.schedule?.startDate) {

                alert("Debe definir la fecha de inicio y la frecuencia de la programación.");

                return;

            }

            break;

        default:
            break;

    }

    setCurrentStep((prev) => prev + 1);

};

    const previousStep = () => {
        if (currentStep > 0) {
            setCurrentStep((prev) => prev - 1);
        }
    };

    const handleFinish = () => {

    try {

        if (editingRoutine) {

            updateRoutine(
                editingRoutine.id,
                {
                    name: routine.name,
                    description: routine.description,
                    scope: routine.scope,
                    operators: routine.operators,
                    schedule: routine.schedule,
                    status: routine.status || "draft",
                }
            );

            alert("Rutina actualizada correctamente.");

        } else {

            createRoutineFromTemplate(
                routine.template.id,
                {
                    scope: routine.scope,
                    operators: routine.operators,
                    schedule: routine.schedule,
                    status: routine.status || "draft",
                }
            );

            alert("Rutina creada correctamente.");

        }

        onFinish?.();

    }

    catch (error) {

        console.error(error);

        alert(error.message);

    }

};

    return (

        <div className="make-builder">

            <div className="page-header">

                <h2>
                    {editingRoutine ? "Editar Rutina" : "Nueva Rutina"}
                </h2>

                <p>
                    Configure una rutina operativa basada en una plantilla publicada.
                </p>

            </div>

            

            {currentStep === 0 && (
                <TemplateStep
    routine={routine}
    setRoutine={setRoutine}
    isEditing={!!editingRoutine}
/>
            )}

            {currentStep === 1 && (
                <ContextStep
                    routine={routine}
                />
            )}

            {currentStep === 2 && (
                <ScopeStep
                    routine={routine}
                    setRoutine={setRoutine}
                />
            )}

            {currentStep === 3 && (
                <OperatorsStep
                    routine={routine}
                    setRoutine={setRoutine}
                />
            )}

            {currentStep === 4 && (
                <ScheduleStep
                    routine={routine}
                    setRoutine={setRoutine}
                />
            )}

            {currentStep === 5 && (

    <SummaryStep

        routine={routine}

        onFinish={handleFinish}

        isEditing={!!editingRoutine}

    />

)}

            <div className="make-builder__navigation">

                {currentStep > 0 ? (
                    <button
                        type="button"
                        className="make-builder__nav-button"
                        onClick={previousStep}
                    >
                        <ArrowLeft size={18} />
                        Anterior
                    </button>
                ) : (
                    <div />
                )}

                {currentStep < STEPS.length - 1 && (
                    <button
                        type="button"
                        className="make-builder__nav-button make-builder__nav-button--primary"
                        onClick={nextStep}
                    >
                        Siguiente
                        <ArrowRight size={18} />
                    </button>
                )}

            </div>

        </div>

    );

}