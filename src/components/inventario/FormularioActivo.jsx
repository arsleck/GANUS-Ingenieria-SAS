import { useState } from "react";

import { X, Save, Boxes, Paperclip, Plus, Trash2 } from "lucide-react";

import { crearActivo, actualizarActivo, obtenerActivos, calcularEdad, TIPOS_IDENTIFICADOR } from "../../services/activosService";
import { obtenerFincaContexto } from "../../services/contextoService";
import { obtenerLotesPorFinca, rutaSegmento } from "../../services/loteService";
import { obtenerTaxonomia } from "../../services/taxonomiaService";




const tiposIdentificador = TIPOS_IDENTIFICADOR;

const CATEGORIAS_DOCUMENTO = ["Registro ICA", "Certificado sanitario", "Factura de compra", "Fotografía", "Guía de movilización", "Otro"];

const LIMITE_DOCUMENTO = 1024 * 1024;


const formularioInicial = {

  codigo: "",

  nombre: "",

  dominio: "Biológico",

  categoria: "Animal",

  tipo: "",

  subtipo: "",

  identificador: "",

  tipoIdentificador: "RFID",

  identificadores: [],

  documentos: [],

  sexo: "",

  raza: "",

  fechaNacimiento: "",

  peso: "",

  estadoReproductivo: "",

  estadoSanitario: "Sano",

  padreId: "",

  madreId: "",

  finca: "",

  ubicacion: "",

  ubicacionId: "",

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
  // IN-05: la finca viene del contexto del usuario; al editar se
  // conserva la finca original del activo.
  const fincaSesion = esEdicion ? (activo.finca || obtenerFincaContexto()) : obtenerFincaContexto();
  // Taxonomía parametrizable: Dominio → Categoría → Tipo → Subtipo (IN-02)
  const taxonomia = obtenerTaxonomia();
  const listaDominios = Object.keys(taxonomia);
  const listaCategorias = Object.keys(taxonomia[formulario.dominio] || {});
  const listaTipos = Object.keys(taxonomia[formulario.dominio]?.[formulario.categoria] || {});
  const listaSubtipos = taxonomia[formulario.dominio]?.[formulario.categoria]?.[formulario.tipo] || [];
  // La ubicación se elige de la segmentación física de la finca.
  const segmentos = obtenerLotesPorFinca(fincaSesion).filter((lote) => lote.estado === "Activo" || lote.id === formulario.ubicacionId);
  const esBiologico = formulario.dominio === "Biológico" && formulario.categoria === "Animal";

  // Candidatos a padre y madre: animales activos de la misma especie (IN-03)
  const animales = obtenerActivos().filter((item) =>
    item.id !== activo?.id && item.estado !== "Inactivo"
    && item.dominio === "Biológico" && item.categoria === "Animal"
    && (!formulario.tipo || item.tipo === formulario.tipo)
  );
  const machos = animales.filter((item) => item.sexo === "Macho");
  const hembras = animales.filter((item) => item.sexo === "Hembra");
  const razas = [...new Set(obtenerActivos().map((item) => item.raza).filter(Boolean))];
  const edad = calcularEdad(formulario.fechaNacimiento);
  const etiquetaAnimal = (item) => `${item.nombre} · ${item.codigo}`;

  const agregarIdentificador = () => setFormulario((current) => ({ ...current, identificadores: [...(current.identificadores || []), { id: crypto.randomUUID(), tipo: "RFID", valor: "" }] }));
  const actualizarIdentificador = (id, field, value) => setFormulario((current) => ({ ...current, identificadores: (current.identificadores || []).map((item) => item.id === id ? { ...item, [field]: value } : item) }));
  const eliminarIdentificador = (id) => setFormulario((current) => ({ ...current, identificadores: (current.identificadores || []).filter((item) => item.id !== id) }));

  // IN-06: los documentos se guardan con su contenido para poder
  // consultarlos luego. Se limita el tamaño por el almacenamiento local.
  const [categoriaDocumento, setCategoriaDocumento] = useState("Registro ICA");
  const manejarDocumentos = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    const grandes = files.filter((file) => file.size > LIMITE_DOCUMENTO);
    if (grandes.length) setError(`Se omitieron archivos de más de 1 MB: ${grandes.map((file) => file.name).join(", ")}.`);
    const nuevos = await Promise.all(files.filter((file) => file.size <= LIMITE_DOCUMENTO).map((file) => new Promise((resolve) => {
      const lector = new FileReader();
      lector.onload = () => resolve({ id: crypto.randomUUID(), nombre: file.name, tipo: file.type || "application/octet-stream", tamano: file.size, categoria: categoriaDocumento, fecha: new Date().toISOString(), contenido: lector.result });
      lector.onerror = () => resolve(null);
      lector.readAsDataURL(file);
    })));
    setDocumentos((current) => [...current, ...nuevos.filter(Boolean)]);
  };
  const quitarDocumento = (id) => setDocumentos((current) => current.filter((doc) => doc.id !== id));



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
      return next;
    });

  };


  const guardar = (event) => {
    event.preventDefault();
    const fincaFinal = fincaSesion;

    if (!formulario.nombre.trim() || !formulario.dominio || !formulario.categoria || !formulario.tipo || !formulario.identificador.trim()) {
      setError("Complete los campos obligatorios del activo.");
      return;
    }

    if (!fincaFinal) {
      setError("Seleccione una finca de trabajo en la barra superior para registrar el activo.");
      return;
    }

    // Sin segmento específico, la ubicación es la finca.
    const segmento = segmentos.find((lote) => lote.id === formulario.ubicacionId);
    const payload = {
      ...formulario,
      finca: fincaFinal,
      ubicacionId: segmento?.id ?? "",
      ubicacion: segmento ? rutaSegmento(segmento) : fincaFinal,
      documentos,
    };
    try {
      if (esEdicion) {
        actualizarActivo(activo.id, payload);
      } else {
        crearActivo(payload);
      }
    } catch (err) {
      setError(err.message);
      return;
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
                    listaDominios.map(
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
                  {listaCategorias.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>


              <label>
                Tipo *
                <select name="tipo" value={formulario.tipo} onChange={manejarCambio} disabled={!formulario.categoria}>
                  <option value="">Seleccione</option>
                  {listaTipos.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label>
                Subtipo
                <select name="subtipo" value={formulario.subtipo} onChange={manejarCambio} disabled={!formulario.tipo}>
                  <option value="">Seleccione</option>
                  {listaSubtipos.map((item) => <option key={item} value={item}>{item}</option>)}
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
            <div className="formularioActivoSeccionTitulo"><span>04</span><div><h3>Datos biológicos</h3><p>Atributos y genealogía del animal. Se usan para segmentar tareas masivas.</p></div></div>
            <div className="formularioActivoGrid">
              <label>Sexo *<select name="sexo" value={formulario.sexo} onChange={manejarCambio} required><option value="">Seleccione</option><option>Macho</option><option>Hembra</option></select></label>
              <label>Raza<input name="raza" list="razas-activo" value={formulario.raza} onChange={manejarCambio} placeholder="Ej. Brahman" /><datalist id="razas-activo">{razas.map((raza) => <option key={raza} value={raza} />)}</datalist></label>
              <label>Fecha de nacimiento<input type="date" name="fechaNacimiento" value={formulario.fechaNacimiento} onChange={manejarCambio} max={new Date().toISOString().slice(0, 10)} /></label>
              <label>Edad<input value={edad || "Se calcula con la fecha de nacimiento"} readOnly aria-readonly="true" /></label>
              <label>Peso (kg)<input type="number" min="0" step="0.1" name="peso" value={formulario.peso ?? ""} onChange={manejarCambio} /></label>
              <label>Estado reproductivo<select name="estadoReproductivo" value={formulario.estadoReproductivo} onChange={manejarCambio}><option value="">No aplica</option><option>Abierta</option><option>Gestante</option><option>Lactante</option><option>Seca</option></select></label>
              <label>Estado sanitario<select name="estadoSanitario" value={formulario.estadoSanitario} onChange={manejarCambio}><option>Sano</option><option>En tratamiento</option><option>En observación</option></select></label>
              <label>Fecha de creación<input value={formulario.fechaCreacion ? new Date(formulario.fechaCreacion).toLocaleDateString("es-CO") : "Se asigna al registrar"} readOnly aria-readonly="true" /></label>
              <label>Padre<select name="padreId" value={formulario.padreId} onChange={manejarCambio}><option value="">Sin registrar</option>{machos.map((item) => <option key={item.id} value={item.id}>{etiquetaAnimal(item)}</option>)}</select></label>
              <label>Madre<select name="madreId" value={formulario.madreId} onChange={manejarCambio}><option value="">Sin registrar</option>{hembras.map((item) => <option key={item.id} value={item.id}>{etiquetaAnimal(item)}</option>)}</select></label>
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
                  value={fincaSesion}
                  readOnly
                  aria-readonly="true"
                  placeholder="Finca asociada al usuario"
                />

              </label>


              <label>

                Ubicación

                <select name="ubicacionId" value={formulario.ubicacionId ?? ""} onChange={manejarCambio}>
                  <option value="">{fincaSesion || "Finca"} (sin segmento específico)</option>
                  {segmentos.map((lote) => <option key={lote.id} value={lote.id}>{lote.tipo} · {rutaSegmento(lote)}</option>)}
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
            <div className="documentos-acciones">
              <select value={categoriaDocumento} onChange={(event) => setCategoriaDocumento(event.target.value)} aria-label="Tipo de documento">
                {CATEGORIAS_DOCUMENTO.map((item) => <option key={item}>{item}</option>)}
              </select>
              <label className="documentos-upload"><Paperclip size={17} /> Adjuntar documentos<input type="file" multiple onChange={manejarDocumentos} /></label>
            </div>
            {documentos.length > 0 && <ul className="documentos-lista">{documentos.map((doc) => (
              <li key={doc.id}>
                <span>{doc.nombre}</span>
                <em>{doc.categoria || "General"}{doc.tamano ? ` · ${Math.ceil(doc.tamano / 1024)} KB` : ""}</em>
                <button type="button" onClick={() => quitarDocumento(doc.id)} aria-label={`Quitar ${doc.nombre}`}><Trash2 size={15} /></button>
              </li>
            ))}</ul>}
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