/**
 * ---------------------------------------------------------
 * Servicio: passwordService
 * Módulo: Seguridad
 *
 * Las contraseñas nunca se guardan en texto plano: se guarda una
 * huella PBKDF2-SHA256 con sal aleatoria. Así el catálogo de
 * usuarios puede sincronizarse con el servidor sin exponerlas.
 *
 * Formato: pbkdf2-sha256$<iteraciones>$<sal hex>$<hash hex>
 * ---------------------------------------------------------
 */

import { pbkdf2 } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes, randomBytes, utf8ToBytes } from "@noble/hashes/utils.js";

const ALGORITMO = "pbkdf2-sha256";
const ITERACIONES = 30_000;
const LONGITUD = 32;

const derivar = (password, sal, iteraciones) =>
  pbkdf2(sha256, utf8ToBytes(String(password)), sal, { c: iteraciones, dkLen: LONGITUD });

export const esHashPassword = (valor) => typeof valor === "string" && valor.startsWith(`${ALGORITMO}$`);

/** Genera la huella guardable de una contraseña. */
export function cifrarPassword(password) {
  const sal = randomBytes(16);
  return [ALGORITMO, ITERACIONES, bytesToHex(sal), bytesToHex(derivar(password, sal, ITERACIONES))].join("$");
}

/** Comparación en tiempo constante para no filtrar cuántos bytes coinciden. */
const iguales = (a, b) => {
  if (a.length !== b.length) return false;
  let diferencia = 0;
  for (let i = 0; i < a.length; i += 1) diferencia |= a[i] ^ b[i];
  return diferencia === 0;
};

/** Verifica una contraseña contra su huella. */
export function verificarPassword(password, huella) {
  if (!esHashPassword(huella)) return false;
  const [, iteraciones, salHex, hashHex] = huella.split("$");
  try {
    return iguales(derivar(password, hexToBytes(salHex), Number(iteraciones)), hexToBytes(hashHex));
  } catch {
    return false;
  }
}
