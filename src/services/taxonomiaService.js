/**
 * ---------------------------------------------------------
 * Servicio: taxonomiaService
 * Módulo: GANUS Inventario
 *
 * Taxonomía parametrizable de activos (IN-02):
 * Dominio → Categoría → Tipo → Subtipo.
 * Parte de un catálogo base y guarda las ampliaciones del
 * cliente sin perder la estructura original.
 * ---------------------------------------------------------
 */

import taxonomiaBase from "../data/taxonomiaActivos";

const STORAGE_KEY = "ganus_taxonomia_activos";

export const NIVELES_TAXONOMIA = ["dominio", "categoria", "tipo", "subtipo"];

export function obtenerTaxonomia() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return stored && typeof stored === "object" ? stored : structuredClone(taxonomiaBase);
  } catch {
    return structuredClone(taxonomiaBase);
  }
}

const guardar = (taxonomia) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(taxonomia));
  window.dispatchEvent(new Event("taxonomia-updated"));
  return taxonomia;
};

export const dominios = (taxonomia = obtenerTaxonomia()) => Object.keys(taxonomia);

export const categorias = (dominio, taxonomia = obtenerTaxonomia()) =>
  Object.keys(taxonomia[dominio] ?? {});

export const tipos = (dominio, categoria, taxonomia = obtenerTaxonomia()) =>
  Object.keys(taxonomia[dominio]?.[categoria] ?? {});

export const subtipos = (dominio, categoria, tipo, taxonomia = obtenerTaxonomia()) =>
  taxonomia[dominio]?.[categoria]?.[tipo] ?? [];

/** Indica si la clasificación es coherente con la taxonomía vigente. */
export function esClasificacionValida({ dominio, categoria, tipo, subtipo }, taxonomia = obtenerTaxonomia()) {
  if (!taxonomia[dominio]?.[categoria]) return false;
  if (tipo && !taxonomia[dominio][categoria][tipo]) return false;
  if (subtipo && !taxonomia[dominio][categoria][tipo]?.includes(subtipo)) return false;
  return true;
}

/**
 * Agrega una rama a la taxonomía. Los niveles superiores que no
 * existan se crean; los existentes se reutilizan.
 */
export function agregarRamaTaxonomia({ dominio, categoria, tipo, subtipo }) {
  const limpio = (valor) => String(valor ?? "").trim();
  const [d, c, t, s] = [dominio, categoria, tipo, subtipo].map(limpio);
  if (!d || !c) throw new Error("Dominio y categoría son obligatorios.");
  if (s && !t) throw new Error("Para registrar un subtipo indique también el tipo.");

  const taxonomia = obtenerTaxonomia();
  taxonomia[d] ??= {};
  taxonomia[d][c] ??= {};
  if (t) {
    taxonomia[d][c][t] ??= [];
    if (s) {
      if (taxonomia[d][c][t].some((item) => item.toLowerCase() === s.toLowerCase())) {
        throw new Error("Ese subtipo ya existe en la taxonomía.");
      }
      taxonomia[d][c][t].push(s);
    }
  }
  return guardar(taxonomia);
}

export function restablecerTaxonomia() {
  localStorage.removeItem(STORAGE_KEY);
  return obtenerTaxonomia();
}
