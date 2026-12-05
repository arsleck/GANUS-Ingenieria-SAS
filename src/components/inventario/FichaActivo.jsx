import { useEffect, useState } from "react";
import { Download, Fingerprint, Dna, FileText, QrCode } from "lucide-react";

import { identificadoresDe, calcularEdad, obtenerCrias } from "../../services/activosService";
import { generarQR } from "../../services/qrService";

/**
 * Etiqueta QR con el ID GANUS del activo: se imprime y se pega en el
 * animal o equipo para identificarlo en campo con la cámara.
 */
function EtiquetaQR({ activo }) {
  const [imagen, setImagen] = useState("");

  useEffect(() => {
    let vigente = true;
    generarQR(activo.codigo, { tamano: 200 }).then((url) => vigente && setImagen(url)).catch(() => {});
    return () => { vigente = false; };
  }, [activo.codigo]);

  return (
    <section>
      <h4><QrCode size={16} /> Etiqueta QR</h4>
      <div className="ficha-qr">
        {imagen ? <img src={imagen} alt={`QR de ${activo.codigo}`} /> : <span className="ficha-qr__vacio" />}
        <div>
          <strong>{activo.codigo}</strong>
          <p>Imprímala y péguela en el activo: en campo se identifica escaneándola desde la tarea.</p>
          {imagen && (
            <a className="ficha-enlace" href={imagen} download={`QR-${activo.codigo}.png`}><Download size={14} /> Descargar etiqueta</a>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Información complementaria del activo en la vista de detalle:
 * identificadores (IN-04), datos biológicos y genealogía (IN-03)
 * y documentos asociados (IN-06).
 */
export default function FichaActivo({ activo, activos, onSeleccionar }) {
  if (!activo) return null;

  const buscar = (id) => activos.find((item) => item.id === id);
  const padre = buscar(activo.padreId);
  const madre = buscar(activo.madreId);
  const crias = obtenerCrias(activo.id, activos);
  const esAnimal = activo.dominio === "Biológico" && activo.categoria === "Animal";
  const documentos = activo.documentos ?? [];

  const enlace = (item) => item
    ? <button type="button" className="ficha-enlace" onClick={() => onSeleccionar?.(item)}>{item.nombre} · {item.codigo}</button>
    : "Sin registrar";

  return (
    <div className="ficha-activo">
      <section>
        <h4><Fingerprint size={16} /> Identificadores</h4>
        <ul className="ficha-identificadores">
          {identificadoresDe(activo).map((item) => (
            <li key={`${item.tipo}-${item.valor}`}>
              <span>{item.tipo}{item.principal ? " · principal" : ""}</span>
              <strong>{item.valor}</strong>
            </li>
          ))}
        </ul>
      </section>

      {esAnimal && (
        <section>
          <h4><Dna size={16} /> Datos biológicos</h4>
          <dl className="ficha-datos">
            <div><dt>Sexo</dt><dd>{activo.sexo || "-"}</dd></div>
            <div><dt>Raza</dt><dd>{activo.raza || "-"}</dd></div>
            <div><dt>Edad</dt><dd>{calcularEdad(activo.fechaNacimiento) || "-"}</dd></div>
            <div><dt>Peso</dt><dd>{activo.peso ? `${activo.peso} kg` : "-"}</dd></div>
            <div><dt>Estado reproductivo</dt><dd>{activo.estadoReproductivo || "-"}</dd></div>
            <div><dt>Estado sanitario</dt><dd>{activo.estadoSanitario || "-"}</dd></div>
            <div><dt>Fecha de creación</dt><dd>{activo.fechaCreacion ? new Date(activo.fechaCreacion).toLocaleDateString("es-CO") : "-"}</dd></div>
            <div><dt>Padre</dt><dd>{enlace(padre)}</dd></div>
            <div><dt>Madre</dt><dd>{enlace(madre)}</dd></div>
            <div><dt>Crías</dt><dd>{crias.length ? crias.map((item) => <span key={item.id}>{enlace(item)}</span>) : "Sin crías registradas"}</dd></div>
          </dl>
        </section>
      )}

      {activo.codigo && <EtiquetaQR activo={activo} />}

      <section>
        <h4><FileText size={16} /> Documentos</h4>
        {documentos.length === 0 ? (
          <p className="ficha-vacio">No hay documentos asociados.</p>
        ) : (
          <ul className="ficha-documentos">
            {documentos.map((doc) => (
              <li key={doc.id}>
                {doc.contenido
                  ? <a href={doc.contenido} download={doc.nombre} target="_blank" rel="noreferrer">{doc.nombre}</a>
                  : <span>{doc.nombre}</span>}
                <em>{doc.categoria || "General"}</em>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
