/**
 * ==========================================================
 * Servicio: códigos QR
 *
 * Lectura con la cámara (BarcodeDetector nativo si existe,
 * jsQR en los demás casos) y generación de imágenes QR para
 * etiquetas de animales y para vincular dispositivos.
 * Las librerías se cargan solo cuando se necesitan.
 * ==========================================================
 */

/** La cámara solo se ofrece en contexto seguro (https, localhost o la app). */
export const camaraDisponible = () =>
  typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia) && window.isSecureContext !== false;

/**
 * Devuelve una función que, dado un <video> en reproducción,
 * intenta leer un QR del cuadro actual y retorna su texto o "".
 */
export async function crearLectorQR() {
  if ("BarcodeDetector" in window) {
    try {
      const formatos = await window.BarcodeDetector.getSupportedFormats();
      if (formatos.includes("qr_code")) {
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        return async (video) => {
          if (video.readyState < 2) return "";
          const [codigo] = await detector.detect(video).catch(() => []);
          return codigo?.rawValue ?? "";
        };
      }
    } catch {
      // Sin soporte real: se usa jsQR.
    }
  }

  const jsQR = await cargarJsQR();
  const lienzo = document.createElement("canvas");
  const contexto = lienzo.getContext("2d", { willReadFrequently: true });
  return async (video) => {
    if (video.readyState < 2 || !video.videoWidth) return "";
    // Se reduce el cuadro: suficiente para leer y mucho más rápido.
    const escala = Math.min(1, 640 / video.videoWidth);
    lienzo.width = Math.round(video.videoWidth * escala);
    lienzo.height = Math.round(video.videoHeight * escala);
    contexto.drawImage(video, 0, 0, lienzo.width, lienzo.height);
    const imagen = contexto.getImageData(0, 0, lienzo.width, lienzo.height);
    return jsQR(imagen.data, imagen.width, imagen.height, { inversionAttempts: "dontInvert" })?.data ?? "";
  };
}

/** jsQR es un paquete CommonJS: se toma la exportación sea cual sea el empaquetado. */
async function cargarJsQR() {
  const modulo = await import("jsqr");
  return typeof modulo.default === "function" ? modulo.default : modulo.default?.default;
}

/**
 * Lee un QR de una foto (plan B cuando la cámara en vivo no está
 * disponible): se toma con la cámara del teléfono y se analiza aquí.
 */
export async function leerQRDeImagen(archivo) {
  const jsQR = await cargarJsQR();
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = new Image();
    imagen.src = url;
    await imagen.decode();
    // Se prueba a dos tamaños: las fotos del celular son muy grandes.
    for (const maximo of [1024, 1600]) {
      const escala = Math.min(1, maximo / Math.max(imagen.naturalWidth, imagen.naturalHeight));
      const lienzo = document.createElement("canvas");
      lienzo.width = Math.round(imagen.naturalWidth * escala);
      lienzo.height = Math.round(imagen.naturalHeight * escala);
      const contexto = lienzo.getContext("2d", { willReadFrequently: true });
      contexto.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
      const datos = contexto.getImageData(0, 0, lienzo.width, lienzo.height);
      const texto = jsQR(datos.data, datos.width, datos.height, { inversionAttempts: "attemptBoth" })?.data;
      if (texto) return texto;
    }
    return "";
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Imagen (data URL) con el QR de un texto. */
export async function generarQR(texto, { tamano = 240 } = {}) {
  const modulo = await import("qrcode");
  const toDataURL = modulo.toDataURL ?? modulo.default?.toDataURL;
  return toDataURL(String(texto), { width: tamano, margin: 1, errorCorrectionLevel: "M" });
}

/* ---------------------------------------------------------
 * QR de vinculación con el servidor
 * --------------------------------------------------------- */

const PREFIJO_VINCULO = "GANUS-SERVIDOR:";

/** Texto del QR que lleva la dirección y la clave del servidor. */
export const textoVinculo = ({ url, clave }) => `${PREFIJO_VINCULO}${JSON.stringify({ url, clave: clave || "" })}`;

/** Lee un QR de vinculación; devuelve null si el código no es de GANUS. */
export function leerVinculo(texto) {
  const valor = String(texto ?? "").trim();
  if (!valor.startsWith(PREFIJO_VINCULO)) return null;
  try {
    const datos = JSON.parse(valor.slice(PREFIJO_VINCULO.length));
    if (typeof datos.url !== "string" || !/^https?:\/\//i.test(datos.url)) return null;
    return { url: datos.url, clave: typeof datos.clave === "string" ? datos.clave : "" };
  } catch {
    return null;
  }
}
