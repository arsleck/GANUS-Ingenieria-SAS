import { useRef, useState } from "react";
import { Eraser, PenTool } from "lucide-react";

/**
 * Firma manuscrita con el dedo o el mouse. Se guarda como imagen
 * (data URL) junto con la hora en que se firmó.
 */
export default function FirmaCampo({ value, onChange }) {
  const lienzo = useRef(null);
  const dibujando = useRef(false);
  const huboTrazo = useRef(false);
  const [vacia, setVacia] = useState(!value?.dataUrl);

  // Ajusta la resolución del lienzo a su tamaño real en pantalla. Se hace al
  // empezar a firmar porque el lienzo puede estar oculto al montarse.
  const prepararLienzo = () => {
    const canvas = lienzo.current;
    const escala = window.devicePixelRatio || 1;
    const { width, height } = canvas.getBoundingClientRect();
    const ancho = Math.round(width * escala);
    const alto = Math.round(height * escala);
    if (canvas.width !== ancho || canvas.height !== alto) {
      canvas.width = ancho;
      canvas.height = alto;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#172033";
    return ctx;
  };

  const punto = (evento) => {
    const caja = lienzo.current.getBoundingClientRect();
    return { x: evento.clientX - caja.left, y: evento.clientY - caja.top };
  };

  const empezar = (evento) => {
    evento.preventDefault();
    lienzo.current.setPointerCapture?.(evento.pointerId);
    dibujando.current = true;
    const { x, y } = punto(evento);
    const ctx = prepararLienzo();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const trazar = (evento) => {
    if (!dibujando.current) return;
    const { x, y } = punto(evento);
    const ctx = lienzo.current.getContext("2d");
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!huboTrazo.current) {
      huboTrazo.current = true;
      setVacia(false);
    }
  };

  const terminar = () => {
    if (!dibujando.current) return;
    dibujando.current = false;
    if (huboTrazo.current) onChange({ dataUrl: lienzo.current.toDataURL("image/png"), capturedAt: new Date().toISOString() });
  };

  const limpiar = () => {
    const canvas = lienzo.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
    huboTrazo.current = false;
    setVacia(true);
    onChange(null);
  };

  const mostrarGuardada = Boolean(value?.dataUrl) && vacia;

  return (
    <div className="dynamic-field__firma">
      {mostrarGuardada ? <img src={value.dataUrl} alt="Firma registrada" /> : null}
      <canvas
        ref={lienzo}
        className={mostrarGuardada ? "oculto" : ""}
        onPointerDown={empezar}
        onPointerMove={trazar}
        onPointerUp={terminar}
        onPointerLeave={terminar}
        aria-label="Área para firmar"
      />
      <div className="dynamic-field__firma-pie">
        <span><PenTool size={14} /> {value?.dataUrl ? "Firma registrada" : "Firme dentro del recuadro"}</span>
        <button type="button" onClick={limpiar}>
          <Eraser size={14} /> {mostrarGuardada ? "Firmar de nuevo" : "Limpiar"}
        </button>
      </div>
    </div>
  );
}
