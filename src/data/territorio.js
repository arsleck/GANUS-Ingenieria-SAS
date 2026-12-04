/**
 * ==========================================================
 * Datos: División territorial de Colombia
 * Módulo: Organización
 *
 * Departamentos y municipios usados como listas dependientes
 * al registrar fincas. Incluye las capitales y los municipios
 * con mayor vocación agropecuaria de cada departamento; el
 * catálogo completo (DIVIPOLA) se cargará desde el backend.
 * ==========================================================
 */

const territorio = {
  Amazonas: ["Leticia", "Puerto Nariño"],
  Antioquia: ["Medellín", "Apartadó", "Bello", "Caucasia", "Puerto Berrío", "Rionegro", "Santa Rosa de Osos", "Turbo", "Yarumal"],
  Arauca: ["Arauca", "Arauquita", "Saravena", "Tame"],
  Atlántico: ["Barranquilla", "Sabanalarga", "Soledad"],
  Bolívar: ["Cartagena", "El Carmen de Bolívar", "Magangué", "Mompós"],
  Boyacá: ["Tunja", "Chiquinquirá", "Duitama", "Puerto Boyacá", "Sogamoso"],
  Caldas: ["Manizales", "La Dorada", "Victoria"],
  Caquetá: ["Florencia", "Cartagena del Chairá", "San Vicente del Caguán"],
  Casanare: ["Yopal", "Aguazul", "Paz de Ariporo", "Tauramena", "Villanueva"],
  Cauca: ["Popayán", "Patía", "Santander de Quilichao"],
  Cesar: ["Valledupar", "Aguachica", "Agustín Codazzi", "Bosconia"],
  Chocó: ["Quibdó", "Riosucio"],
  Córdoba: ["Montería", "Cereté", "Lorica", "Planeta Rica", "Sahagún", "Tierralta"],
  Cundinamarca: ["Bogotá D.C.", "Facatativá", "Fusagasugá", "La Mesa", "Madrid", "Mosquera", "Sibaté", "Silvania", "Soacha", "Ubaté", "Villeta", "Zipaquirá"],
  Guainía: ["Inírida"],
  Guaviare: ["San José del Guaviare"],
  Huila: ["Neiva", "Garzón", "La Plata", "Pitalito"],
  "La Guajira": ["Riohacha", "Fonseca", "Maicao", "San Juan del Cesar"],
  Magdalena: ["Santa Marta", "Ciénaga", "El Banco", "Fundación", "Plato"],
  Meta: ["Villavicencio", "Acacías", "Granada", "Puerto Gaitán", "Puerto López", "Restrepo", "San Martín"],
  Nariño: ["Pasto", "Ipiales", "Tumaco"],
  "Norte de Santander": ["Cúcuta", "Ocaña", "Pamplona", "Tibú"],
  Putumayo: ["Mocoa", "Puerto Asís", "Villagarzón"],
  Quindío: ["Armenia", "Calarcá", "Montenegro"],
  Risaralda: ["Pereira", "Dosquebradas", "Santa Rosa de Cabal"],
  "San Andrés y Providencia": ["San Andrés", "Providencia"],
  Santander: ["Bucaramanga", "Barrancabermeja", "Cimitarra", "San Gil", "Socorro"],
  Sucre: ["Sincelejo", "Corozal", "Sampués", "San Marcos", "Sincé"],
  Tolima: ["Ibagué", "Espinal", "Honda", "Mariquita"],
  "Valle del Cauca": ["Cali", "Buga", "Cartago", "Palmira", "Tuluá"],
  Vaupés: ["Mitú"],
  Vichada: ["Puerto Carreño", "La Primavera"],
};

export const departamentos = Object.keys(territorio);

export const municipiosDe = (departamento) => territorio[departamento] ?? [];

export default territorio;
