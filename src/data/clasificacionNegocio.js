/**
 * ==========================================================
 * Datos: Clasificación de negocio
 * Módulo: Organización
 *
 * Relación controlada Industria → Sector → Negocio usada al
 * registrar fincas y para segmentación y analítica posterior.
 * ==========================================================
 */

const clasificacionNegocio = {
  Agropecuario: {
    Pecuario: ["Ganadería de carne", "Ganadería de leche", "Doble propósito", "Cría", "Levante", "Ceba", "Porcicultura", "Avicultura"],
    Agrícola: ["Cultivos transitorios", "Cultivos permanentes", "Forrajes"],
    Servicios: ["Asistencia técnica", "Genética y reproducción", "Servicios veterinarios"],
  },
  Agroindustria: {
    Transformación: ["Lácteos", "Cárnicos", "Concentrados"],
    Comercialización: ["Subasta ganadera", "Acopio", "Distribución"],
  },
  Forestal: {
    Producción: ["Plantaciones comerciales", "Silvopastoril"],
  },
};

export const industrias = Object.keys(clasificacionNegocio);

export const sectoresDe = (industria) => Object.keys(clasificacionNegocio[industria] ?? {});

export const negociosDe = (industria, sector) => clasificacionNegocio[industria]?.[sector] ?? [];

/** Texto legible de la clasificación, por ejemplo "Agropecuario › Pecuario › Ceba". */
export const describirClasificacion = ({ industria, sector, negocio } = {}) =>
  [industria, sector, negocio].filter(Boolean).join(" › ");

export default clasificacionNegocio;
