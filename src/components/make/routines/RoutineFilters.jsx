export default function RoutineFilters({

    search,

    onSearch,

    status,

    onStatus,

}) {

    return (

        <div className="routine-filters">

            <input

                type="text"

                placeholder="Buscar rutina..."

                value={search}

                onChange={(e) =>

                    onSearch(e.target.value)

                }

                className="routine-search"

            />

            <select

                value={status}

                onChange={(e) =>

                    onStatus(e.target.value)

                }

            >

                <option value="all">

                    Todos

                </option>

                <option value="draft">
                    Borrador
                </option>
                <option value="validated">
                    Validada
                </option>
                <option value="scheduled">
                    Programada
                </option>
                <option value="active">
                    En ejecución
                </option>
                <option value="paused">
                    Pausada
                </option>
                <option value="finished">
                    Completada
                </option>
                <option value="cancelled">
                    Cancelada
                </option>

            </select>

        </div>

    );

}