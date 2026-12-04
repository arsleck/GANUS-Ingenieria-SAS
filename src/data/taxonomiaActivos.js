/**
 * ==========================================================
 * Datos: Taxonomía base de activos
 * Módulo: Inventario
 *
 * Jerarquía Dominio → Categoría → Tipo → Subtipo (IN-02).
 * Todos los activos, biológicos o no, siguen la misma lógica;
 * por ejemplo, un tractor es Maquinaria y equipo → Maquinaria
 * agrícola → Tractor → Tractor de llantas.
 * El cliente puede ampliarla desde Inventario.
 * ==========================================================
 */

const taxonomiaActivos = {
  "Biológico": {
    Animal: {
      Bovino: ["Vaca", "Toro", "Novilla", "Novillo", "Ternero", "Ternera"],
      Bufalino: ["Búfala", "Búfalo", "Bucerro"],
      Equino: ["Caballo", "Yegua", "Mula"],
      Porcino: ["Cerda", "Verraco", "Lechón"],
    },
    "Grupo biológico": {
      Bovino: ["Lote de animales", "Hato"],
      Bufalino: ["Lote de animales", "Hato"],
    },
  },
  Infraestructura: {
    Instalación: {
      Manejo: ["Corral", "Manga", "Brete", "Báscula fija"],
      Ordeño: ["Sala de ordeño"],
      Almacenamiento: ["Bodega", "Silo"],
    },
    Red: {
      Agua: ["Bebedero", "Tanque de agua", "Pozo"],
      Cerca: ["Cerca eléctrica", "Cerca de alambre"],
    },
  },
  "Maquinaria y equipo": {
    "Maquinaria agrícola": {
      Tractor: ["Tractor de llantas", "Tractor de oruga"],
      Implemento: ["Rastra", "Arado", "Guadañadora", "Fumigadora"],
    },
    Equipo: {
      Pesaje: ["Báscula digital"],
      Ordeño: ["Ordeñadora"],
      Bombeo: ["Motobomba"],
      Refrigeración: ["Tanque de enfriamiento"],
    },
  },
  Transporte: {
    Vehículo: {
      Carga: ["Camión ganadero", "Remolque"],
      Liviano: ["Camioneta", "Moto"],
    },
  },
  Insumos: {
    Sanidad: {
      Medicamento: ["Antibiótico", "Antiparasitario", "Vitamina"],
      Vacuna: ["Aftosa", "Brucelosis", "Carbón"],
    },
    Nutrición: {
      Alimento: ["Concentrado", "Sal mineralizada", "Ensilaje"],
    },
  },
  Humano: {
    Personal: {
      Operativo: ["Vaquero", "Ordeñador", "Operario"],
      Profesional: ["Veterinario", "Zootecnista"],
      Administrativo: ["Mayordomo", "Administrador"],
    },
  },
  Digital: {
    Dispositivo: {
      Identificación: ["Lector RFID", "Chapeta electrónica"],
      Telemetría: ["Gateway LoRa", "Sensor", "Collar GPS"],
    },
  },
};

export default taxonomiaActivos;
