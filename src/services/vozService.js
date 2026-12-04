/**
 * ---------------------------------------------------------
 * Servicio: vozService
 * Módulo: GANUS Operativo
 *
 * Reconocimiento de voz para buscar activos y dictar campos
 * (GO-02). En la app Android usa el reconocedor nativo del
 * dispositivo a través de Capacitor; en el navegador usa la
 * Web Speech API cuando está disponible.
 * ---------------------------------------------------------
 */

const IDIOMA = "es-CO";

const pluginNativo = () => window.Capacitor?.Plugins?.SpeechRecognition ?? null;
const reconocedorWeb = () => window.SpeechRecognition || window.webkitSpeechRecognition || null;

/** Indica si hay algún mecanismo de voz disponible en este dispositivo. */
export const vozDisponible = () => Boolean(pluginNativo() || reconocedorWeb());

async function escucharNativo(plugin) {
  const { available } = await plugin.available();
  if (!available) throw new Error("El reconocimiento de voz no está disponible en este dispositivo.");
  const permisos = await plugin.requestPermissions();
  if (permisos?.speechRecognition && permisos.speechRecognition !== "granted") {
    throw new Error("Se necesita permiso de micrófono para usar la voz.");
  }
  const { matches } = await plugin.start({ language: IDIOMA, maxResults: 1, partialResults: false, popup: true, prompt: "Hable ahora" });
  return matches?.[0] ?? "";
}

function escucharWeb(Reconocedor) {
  return new Promise((resolve, reject) => {
    const reconocedor = new Reconocedor();
    reconocedor.lang = IDIOMA;
    reconocedor.interimResults = false;
    reconocedor.maxAlternatives = 1;
    reconocedor.onresult = (evento) => resolve(evento.results[0]?.[0]?.transcript ?? "");
    reconocedor.onerror = (evento) => reject(new Error(evento.error === "not-allowed" ? "Se necesita permiso de micrófono para usar la voz." : "No se entendió la voz, intente de nuevo."));
    reconocedor.onend = () => resolve("");
    reconocedor.start();
  });
}

/** Escucha una frase y devuelve el texto reconocido. */
export async function escuchar() {
  const plugin = pluginNativo();
  if (plugin) return (await escucharNativo(plugin)).trim();
  const Reconocedor = reconocedorWeb();
  if (Reconocedor) return (await escucharWeb(Reconocedor)).trim();
  throw new Error("Este dispositivo no tiene reconocimiento de voz disponible.");
}

/**
 * Convierte lo dictado en una clave de búsqueda: une los números
 * dichos por separado ("nueve ocho cinco" → "985") y quita espacios
 * entre letras y dígitos ("GT 00 12" → "GT0012").
 */
export function normalizarClaveDictada(texto) {
  const numeros = { cero: "0", uno: "1", una: "1", dos: "2", tres: "3", cuatro: "4", cinco: "5", seis: "6", siete: "7", ocho: "8", nueve: "9" };
  const palabras = String(texto ?? "").toLowerCase().replace(/[.,]/g, " ").split(/\s+/).filter(Boolean);
  const convertidas = palabras.map((palabra) => numeros[palabra] ?? palabra);
  const soloClave = convertidas.every((palabra) => /^[a-z0-9-]+$/i.test(palabra) && (/\d/.test(palabra) || palabra.length <= 3));
  return soloClave ? convertidas.join("").toUpperCase() : convertidas.join(" ");
}
