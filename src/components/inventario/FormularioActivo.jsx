import { useState } from "react";

import { X, Save, Boxes, Paperclip, Plus, Trash2 } from "lucide-react";

import { crearActivo, actualizarActivo } from "../../services/activosService";
import { obtenerFincas } from "../../services/organizationService";
import { obtenerUsuarioSesion } from "../../services/sessionManager";
import { obtenerLotesPorFinca } from "../../services/loteService";


const dominiosGANUS = [
  "Biológico",
  "Territorial",
  "Infraestructura",
  "Equipamiento",
  "Transporte",
  "Inventarios",
  "Humano",
  "Digital",
];


const taxonomia = {
  "Biológico": {
    Animal: { Bovino: ["Vaca", "Toro", "Novilla", "Ternero"], Porcino: ["Cerda", "Verraco", "Lechón"] },
    "Lote Biológico": { Bovino: ["Grupo de bovinos"] },
    Hato: { Bovino: ["Hato bovino"] },
  },
  Territorial: { Finca: { Rural: ["Finca"] }, Potrero: { Pastoreo: ["Potrero"] }, División: { Productiva: ["División"] }, Sector: { Operativo: ["Sector"] } },
  Infraestructura: { Corral: { Ganadero: ["Corral"] }, Manga: { Manejo: ["Manga"] }, Brete: { Manejo: ["Brete"] }, "Sala de Ordeño": { Ordeño: ["Sala de Ordeño"] } },
  Equipamiento: { Báscula: { Digital: ["Báscula"] }, Ordeñadora: { Mecánica: ["Ordeñadora"] }, Tanque: { Almacenamiento: ["Tanque"] }, Motobomba: { Bombeo: ["Motobomba"] } },
  Transporte: { Camión: { Ganadero: ["Camión"] }, Camioneta: { Ganadero: ["Camioneta"] }, Moto: { Trabajo: ["Moto"] }, Remolque: { Ganadero: ["Remolque"] } },
  Inventarios: { Medicamento: { Veterinario: ["Medicamento"] }, Concentrado: { Alimentación: ["Concentrado"] }, Vacuna: { Sanidad: ["Vacuna"] }, "Sal Mineralizada": { Alimentación: ["Sal Mineralizada"] } },
  Humano: { Operario: { Campo: ["Operario"] }, Veterinario: { Sanidad: ["Veterinario"] }, Mayordomo: { Administración: ["Mayordomo"] }, Contratista: { Servicios: ["Contratista"] } },
  Digital: { RFID: { Identificación: ["RFID"] }, LoRa: { Telemetría: ["LoRa"] }, Sensor: { Telemetría: ["Sensor"] }, Gateway: { Telemetría: ["Gateway"] } },
};


const tiposIdentificador = [
  "Código interno",
  "RFID",
  "LoRa",
  "Serial",
  "Documento",
];


const formularioInicial = {

  codigo: "",

  nombre: "",

  dominio: "Biológico",

  categoria: "Animal",

  tipo: "",

  subtipo: "",

  identificador: "",

  tipoIdentificador: "Código interno",

  identificadores: [],

  documentos: [],

  sexo: "",

  raza: "",

  fechaNacimiento: "",

  finca: "",

  ubicacion: "",

  estado: "Activo",

};


export default function FormularioActivo({

  activo,

  cerrar,

  actualizar,

}) {

  const esEdicion = Boolean(activo);


  const [formulario, setFormulario] = useState(() => {

  if (activo) {

    return {

      ...formularioInicial,

      ...activo,

    };

  }

  return {

    ...formularioInicial,

  };

});


const [error, setError] = useState("");
  const [documentos, setDocumentos] = useState(() => activo?.documentos ?? []);
  const fincas = obtenerFincas();
  const session = obtenerUsuarioSesion();
  const fincaSesion = session?.finca || fincas.find((finca) => finca.estado === "Activo")?.nombre || "";
  const tipos = Object.keys(taxonomia[formulario.dominio] || {});
  const subtipos = Object.keys(taxonomia[formulario.dominio]?.[formulario.categoria] || {});
  const variantes = taxonomia[formulario.dominio]?.[formulario.categoria]?.[formulario.tipo] || [];
  const lotes = obtenerLotesPorFinca(formulario.finca);
  const esBiologico = formulario.dominio === "Biológico" && formulario.categoria === "Animal";

  const agregarIdentificador = () => setFormulario((current) => ({ ...current, identificadores: [...(current.identificadores || []), { id: crypto.randomUUID(), tipo: "RFID", valor: "" }] }));
  const actualizarIdentificador = (id, field, value) => setFormulario((current) => ({ ...current, identificadores: (current.identificadores || []).map((item) => item.id === id ? { ...item, [field]: value } : item) }));
  const eliminarIdentificador = (id) => setFormulario((current) => ({ ...current, identificadores: (current.identificadores || []).filter((item) => item.id !== id) }));

  const manejarDocumentos = (event) => {
    const files = Array.from(event.target.files || []);
    const nuevos = files.map((file) => ({ id: crypto.randomUUID(), nombre: file.name, tipo: file.type || "application/octet-stream", fecha: new Date().toISOString() }));
    setDocumentos((current) => [...current, ...nuevos]);
  };



  const manejarCambio = (event) => {

    const {
      name,
      value,
    } = event.target;


    if (name === "dominio") {
      const categorias = Object.keys(taxonomia[value] || {});
      setFormulario((estadoActual) => ({
        ...estadoActual,
        dominio: value,
        categoria: categorias[0] || "",
        tipo: "",
        subtipo: "",
      }));


      return;

    }


    setFormulario((estadoActual) => {
      const next = { ...estadoActual, [name]: value };
      if (name === "categoria") { next.tipo = ""; next.subtipo = ""; }
      if (name === "tipo") next.subtipo = "";
      if (name === "finca") next.ubicacion = "";
      return next;
    });

  };


  const guardar = (event) => {
    event.preventDefault();
    const fincaFinal = formulario.finca || fincaSesion;

    if (!formulario.nombre.trim() || !formulario.dominio || !formulario.categoria || !formulario.identificador.trim()) {
      setError("Complete los campos obligatorios del activo.");
      return;
    }

    if (!fincaFinal) {
      setError("El usuario debe tener una finca asociada para crear el activo.");
      return;
    }

    const payload = { ...formulario, finca: fincaFinal, documentos };
    if (esEdicion) {
      actualizarActivo(activo.id, payload);
    } else {
      crearActivo(payload);
    }

    actualizar();
    cerrar();
  };


  return (

    <div className="formularioActivoOverlay">


      <section className="formularioActivo">


        <header className="formularioActivoHeader">


          <div className="formularioActivoTitulo">


            <div className="formularioActivoIcono">

              <Boxes size={22} />

            </div>


            <div>

              <span>

                {
                  esEdicion

                  ?

                  "Actualización maestra"

                  :

                  "Inventario maestro"
                }

              </span>


              <h2>

                {
                  esEdicion

                  ?

                  "Editar Activo"

                  :

                  "Nuevo Activo"
                }

              </h2>

            </div>


          </div>


          <button
            type="button"
            className="cerrarFormularioActivo"
            onClick={cerrar}
            title="Cerrar"
          >

            <X size={22} />

          </button>


        </header>


        <form
          className="formularioActivoContenido"
          onSubmit={guardar}
        >


          <div className="formularioActivoSeccion">


            <div className="formularioActivoSeccionTitulo">

              <span>01</span>

              <div>

                <h3>

                  Identidad del activo

                </h3>

                <p>

                  Información principal para identificar
                  el activo dentro de GANUS.

                </p>

              </div>

            </div>


            <div className="formularioActivoGrid">


              <label>

                Código *

                <input
                  type="text"
                  name="codigo"
                  value={formulario.codigo}
                  readOnly
                  aria-readonly="true"
                  placeholder="Se genera automáticamente"
                />

              </label>


              <label>

                Nombre del activo *

                <input
                  type="text"
                  name="nombre"
                  value={formulario.nombre}
                  onChange={manejarCambio}
                  placeholder="Ej. Vaca 804"
                />

              </label>


            </div>


          </div>


          <div className="formularioActivoSeccion">


            <div className="formularioActivoSeccionTitulo">

              <span>02</span>

              <div>

                <h3>

                  Clasificación

                </h3>

                <p>

                  Taxonomía universal del activo
                  dentro de GANUS.

                </p>

              </div>

            </div>


            <div className="formularioActivoGrid">


              <label>

                Dominio *

                <select
                  name="dominio"
                  value={formulario.dominio}
                  onChange={manejarCambio}
                >

                  {
                    dominiosGANUS.map(
                      (dominio) => (

                        <option
                          key={dominio}
                          value={dominio}
                        >

                          {dominio}

                        </option>

                      )
                    )
                  }

                </select>

              </label>


              <label>
                Categoría *
                <select name="categoria" value={formulario.categoria} onChange={manejarCambio}>
                  {tipos.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>


              <label>
                Tipo
                <select name="tipo" value={formulario.tipo} onChange={manejarCambio} disabled={!formulario.categoria}>
                  <option value="">Seleccione</option>
                  {subtipos.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label>
                Subtipo
                <select name="subtipo" value={formulario.subtipo} onChange={manejarCambio} disabled={!formulario.tipo}>
                  <option value="">Seleccione</option>
                  {variantes.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>


            </div>


          </div>


          <div className="formularioActivoSeccion">


            <div className="formularioActivoSeccionTitulo">

              <span>03</span>

              <div>

                <h3>

                  Identificación múltiple

                </h3>

                <p>

                  Identificador físico, digital
                  o administrativo asociado.

                </p>

              </div>

            </div>


            <div className="formularioActivoGrid">
              <label>Tipo de identificador *<select name="tipoIdentificador" value={formulario.tipoIdentificador} onChange={manejarCambio}>{tiposIdentificador.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}</select></label>
              <label>Identificador *<input type="text" name="identificador" value={formulario.identificador} onChange={manejarCambio} placeholder="RFID, serial o código" /></label>
            </div>
            <div className="formulario-identificadores-extra">
              {(formulario.identificadores || []).map((item) => <div className="formulario-identificador-row" key={item.id}>
                <select value={item.tipo} onChange={(event) => actualizarIdentificador(item.id, "tipo", event.target.value)}>{tiposIdentificador.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}</select>
                <input value={item.valor} onChange={(event) => actualizarIdentificador(item.id, "valor", event.target.value)} placeholder="Valor del identificador" />
                <button type="button" onClick={() => eliminarIdentificador(item.id)} aria-label="Eliminar identificador"><Trash2 size={16} /></button>
              </div>)}
              <button type="button" className="btn-secundario-activo" onClick={agregarIdentificador}><Plus size={16} />Agregar identificador</button>
            </div>
          </div>

          {esBiologico && <div className="formularioActivoSeccion">
            <div className="formularioActivoSeccionTitulo"><span>04</span><div><h3>Datos biológicos</h3><p>Información aplicable a activos biológicos.</p></div></div>
            <div className="formularioActivoGrid">
              <label>Sexo<select name="sexo" value={formulario.sexo} onChange={manejarCambio}><option value="">Seleccione</option><option>Macho</option><option>Hembra</option></select></label>
              <label>Raza<input name="raza" value={formulario.raza} onChange={manejarCambio} placeholder="Raza del animal" /></label>
              <label>Fecha de nacimiento<input type="date" name="fechaNacimiento" value={formulario.fechaNacimiento} onChange={manejarCambio} /></label>
            </div>
          </div>}

          <div className="formularioActivoSeccion">


            <div className="formularioActivoSeccionTitulo">

              <span>05</span>

              <div>

                <h3>

                  Ubicación organizacional

                </h3>

                <p>

                  Pertenencia y ubicación operativa
                  actual del activo.

                </p>

              </div>

            </div>


            <div className="formularioActivoGrid">


              <label>

                Finca *

                <input
                  type="text"
                  name="finca"
                  value={formulario.finca || fincaSesion}
                  readOnly
                  aria-readonly="true"
                  placeholder="Finca asociada al usuario"
                />

              </label>


              <label>

                Ubicación

                <select name="ubicacion" value={formulario.ubicacion} onChange={manejarCambio}>
                  <option value="">Finca (ubicación por defecto)</option>
                  {lotes.map((lote) => <option key={lote.id} value={lote.nombre}>{lote.nombre}</option>)}
                </select>

              </label>


              <label>

                Estado administrativo

                <select
                  name="estado"
                  value={formulario.estado}
                  onChange={manejarCambio}
                >

                  <option value="Activo">

                    Activo

                  </option>

                  <option value="Inactivo">

                    Inactivo

                  </option>

                </select>

              </label>


            </div>


          </div>


          <div className="formularioActivoSeccion">
            <div className="formularioActivoSeccionTitulo"><span>06</span><div><h3>Documentos del activo</h3><p>Registre documentos asociados como ICA, certificados y fotografías.</p></div></div>
            <label className="documentos-upload"><Paperclip size={17} /> Adjuntar documentos<input type="file" multiple onChange={manejarDocumentos} /></label>
            {documentos.length > 0 && <ul className="documentos-lista">{documentos.map((doc) => <li key={doc.id}>{doc.nombre}</li>)}</ul>}
          </div>

          {
            error && (

              <div className="formularioActivoError">

                {error}

              </div>

            )
          }


          <footer className="formularioActivoFooter">


            <button
              type="button"
              className="btnCancelarActivo"
              onClick={cerrar}
            >

              Cancelar

            </button>


            <button
              type="submit"
              className="btnGuardarActivo"
            >

              <Save size={18} />

              {
                esEdicion

                ?

                "Guardar cambios"

                :

                "Registrar activo"
              }

            </button>


          </footer>


        </form>


      </section>


    </div>

  );

}