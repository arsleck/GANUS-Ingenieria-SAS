/**
 * Historial de actividades de los activos semilla, tomado de las
 * hojas ACTIVIDAD y ACTIVIDAD_DATO del dataset de pruebas.
 */
const actividadesIniciales = [
  {
    "id": 1,
    "codigo": "ACT-00001",
    "activoId": "ACT-001",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 2,
    "codigo": "ACT-00002",
    "activoId": "ACT-001",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 3,
    "codigo": "ACT-00003",
    "activoId": "ACT-001",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 4,
    "codigo": "ACT-00004",
    "activoId": "ACT-001",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 5,
    "codigo": "ACT-00005",
    "activoId": "ACT-001",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 6,
    "codigo": "ACT-00006",
    "activoId": "ACT-001",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 7,
    "codigo": "ACT-00007",
    "activoId": "ACT-002",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 8,
    "codigo": "ACT-00008",
    "activoId": "ACT-002",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 9,
    "codigo": "ACT-00009",
    "activoId": "ACT-002",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 10,
    "codigo": "ACT-00010",
    "activoId": "ACT-002",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 11,
    "codigo": "ACT-00011",
    "activoId": "ACT-002",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 12,
    "codigo": "ACT-00012",
    "activoId": "ACT-002",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 13,
    "codigo": "ACT-00013",
    "activoId": "ACT-003",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 14,
    "codigo": "ACT-00014",
    "activoId": "ACT-003",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 15,
    "codigo": "ACT-00015",
    "activoId": "ACT-003",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 16,
    "codigo": "ACT-00016",
    "activoId": "ACT-003",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 17,
    "codigo": "ACT-00017",
    "activoId": "ACT-003",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 18,
    "codigo": "ACT-00018",
    "activoId": "ACT-003",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 19,
    "codigo": "ACT-00019",
    "activoId": "ACT-004",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 20,
    "codigo": "ACT-00020",
    "activoId": "ACT-004",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 21,
    "codigo": "ACT-00021",
    "activoId": "ACT-004",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 22,
    "codigo": "ACT-00022",
    "activoId": "ACT-004",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 23,
    "codigo": "ACT-00023",
    "activoId": "ACT-004",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 24,
    "codigo": "ACT-00024",
    "activoId": "ACT-004",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 25,
    "codigo": "ACT-00025",
    "activoId": "ACT-005",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 26,
    "codigo": "ACT-00026",
    "activoId": "ACT-005",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 27,
    "codigo": "ACT-00027",
    "activoId": "ACT-005",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 28,
    "codigo": "ACT-00028",
    "activoId": "ACT-005",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 29,
    "codigo": "ACT-00029",
    "activoId": "ACT-005",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 30,
    "codigo": "ACT-00030",
    "activoId": "ACT-005",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 31,
    "codigo": "ACT-00031",
    "activoId": "ACT-006",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 32,
    "codigo": "ACT-00032",
    "activoId": "ACT-006",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 33,
    "codigo": "ACT-00033",
    "activoId": "ACT-006",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 34,
    "codigo": "ACT-00034",
    "activoId": "ACT-006",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 35,
    "codigo": "ACT-00035",
    "activoId": "ACT-006",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 36,
    "codigo": "ACT-00036",
    "activoId": "ACT-006",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 37,
    "codigo": "ACT-00037",
    "activoId": "ACT-007",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 38,
    "codigo": "ACT-00038",
    "activoId": "ACT-007",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 39,
    "codigo": "ACT-00039",
    "activoId": "ACT-007",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 40,
    "codigo": "ACT-00040",
    "activoId": "ACT-007",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 41,
    "codigo": "ACT-00041",
    "activoId": "ACT-007",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 42,
    "codigo": "ACT-00042",
    "activoId": "ACT-007",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 43,
    "codigo": "ACT-00043",
    "activoId": "ACT-008",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 44,
    "codigo": "ACT-00044",
    "activoId": "ACT-008",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 45,
    "codigo": "ACT-00045",
    "activoId": "ACT-008",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 46,
    "codigo": "ACT-00046",
    "activoId": "ACT-008",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 47,
    "codigo": "ACT-00047",
    "activoId": "ACT-008",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 48,
    "codigo": "ACT-00048",
    "activoId": "ACT-008",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 49,
    "codigo": "ACT-00049",
    "activoId": "ACT-009",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 50,
    "codigo": "ACT-00050",
    "activoId": "ACT-009",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 51,
    "codigo": "ACT-00051",
    "activoId": "ACT-009",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 52,
    "codigo": "ACT-00052",
    "activoId": "ACT-009",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 53,
    "codigo": "ACT-00053",
    "activoId": "ACT-009",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 54,
    "codigo": "ACT-00054",
    "activoId": "ACT-009",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 55,
    "codigo": "ACT-00055",
    "activoId": "ACT-010",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 56,
    "codigo": "ACT-00056",
    "activoId": "ACT-010",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 57,
    "codigo": "ACT-00057",
    "activoId": "ACT-010",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 58,
    "codigo": "ACT-00058",
    "activoId": "ACT-010",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 59,
    "codigo": "ACT-00059",
    "activoId": "ACT-010",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 60,
    "codigo": "ACT-00060",
    "activoId": "ACT-010",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 61,
    "codigo": "ACT-00061",
    "activoId": "ACT-011",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 62,
    "codigo": "ACT-00062",
    "activoId": "ACT-011",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 63,
    "codigo": "ACT-00063",
    "activoId": "ACT-011",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 64,
    "codigo": "ACT-00064",
    "activoId": "ACT-011",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 65,
    "codigo": "ACT-00065",
    "activoId": "ACT-011",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 66,
    "codigo": "ACT-00066",
    "activoId": "ACT-011",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 67,
    "codigo": "ACT-00067",
    "activoId": "ACT-012",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 68,
    "codigo": "ACT-00068",
    "activoId": "ACT-012",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 69,
    "codigo": "ACT-00069",
    "activoId": "ACT-012",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 70,
    "codigo": "ACT-00070",
    "activoId": "ACT-012",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 71,
    "codigo": "ACT-00071",
    "activoId": "ACT-012",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 72,
    "codigo": "ACT-00072",
    "activoId": "ACT-012",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 73,
    "codigo": "ACT-00073",
    "activoId": "ACT-013",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 74,
    "codigo": "ACT-00074",
    "activoId": "ACT-013",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 75,
    "codigo": "ACT-00075",
    "activoId": "ACT-013",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 76,
    "codigo": "ACT-00076",
    "activoId": "ACT-013",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 77,
    "codigo": "ACT-00077",
    "activoId": "ACT-013",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 78,
    "codigo": "ACT-00078",
    "activoId": "ACT-013",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 79,
    "codigo": "ACT-00079",
    "activoId": "ACT-014",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 80,
    "codigo": "ACT-00080",
    "activoId": "ACT-014",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 81,
    "codigo": "ACT-00081",
    "activoId": "ACT-014",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 82,
    "codigo": "ACT-00082",
    "activoId": "ACT-014",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 83,
    "codigo": "ACT-00083",
    "activoId": "ACT-014",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 84,
    "codigo": "ACT-00084",
    "activoId": "ACT-014",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 85,
    "codigo": "ACT-00085",
    "activoId": "ACT-015",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 86,
    "codigo": "ACT-00086",
    "activoId": "ACT-015",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 87,
    "codigo": "ACT-00087",
    "activoId": "ACT-015",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 88,
    "codigo": "ACT-00088",
    "activoId": "ACT-015",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 89,
    "codigo": "ACT-00089",
    "activoId": "ACT-015",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 90,
    "codigo": "ACT-00090",
    "activoId": "ACT-015",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 91,
    "codigo": "ACT-00091",
    "activoId": "ACT-016",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 92,
    "codigo": "ACT-00092",
    "activoId": "ACT-016",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 93,
    "codigo": "ACT-00093",
    "activoId": "ACT-016",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 94,
    "codigo": "ACT-00094",
    "activoId": "ACT-016",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 95,
    "codigo": "ACT-00095",
    "activoId": "ACT-016",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 96,
    "codigo": "ACT-00096",
    "activoId": "ACT-016",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 97,
    "codigo": "ACT-00097",
    "activoId": "ACT-017",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 98,
    "codigo": "ACT-00098",
    "activoId": "ACT-017",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 99,
    "codigo": "ACT-00099",
    "activoId": "ACT-017",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 100,
    "codigo": "ACT-00100",
    "activoId": "ACT-017",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 101,
    "codigo": "ACT-00101",
    "activoId": "ACT-017",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 102,
    "codigo": "ACT-00102",
    "activoId": "ACT-017",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 103,
    "codigo": "ACT-00103",
    "activoId": "ACT-018",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 104,
    "codigo": "ACT-00104",
    "activoId": "ACT-018",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 105,
    "codigo": "ACT-00105",
    "activoId": "ACT-018",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 106,
    "codigo": "ACT-00106",
    "activoId": "ACT-018",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 107,
    "codigo": "ACT-00107",
    "activoId": "ACT-018",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 108,
    "codigo": "ACT-00108",
    "activoId": "ACT-018",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 109,
    "codigo": "ACT-00109",
    "activoId": "ACT-019",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 110,
    "codigo": "ACT-00110",
    "activoId": "ACT-019",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 111,
    "codigo": "ACT-00111",
    "activoId": "ACT-019",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 112,
    "codigo": "ACT-00112",
    "activoId": "ACT-019",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 113,
    "codigo": "ACT-00113",
    "activoId": "ACT-019",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 114,
    "codigo": "ACT-00114",
    "activoId": "ACT-019",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 115,
    "codigo": "ACT-00115",
    "activoId": "ACT-020",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 116,
    "codigo": "ACT-00116",
    "activoId": "ACT-020",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 117,
    "codigo": "ACT-00117",
    "activoId": "ACT-020",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 118,
    "codigo": "ACT-00118",
    "activoId": "ACT-020",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 119,
    "codigo": "ACT-00119",
    "activoId": "ACT-020",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 120,
    "codigo": "ACT-00120",
    "activoId": "ACT-020",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 121,
    "codigo": "ACT-00121",
    "activoId": "ACT-021",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 122,
    "codigo": "ACT-00122",
    "activoId": "ACT-021",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 123,
    "codigo": "ACT-00123",
    "activoId": "ACT-021",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 124,
    "codigo": "ACT-00124",
    "activoId": "ACT-021",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 125,
    "codigo": "ACT-00125",
    "activoId": "ACT-021",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 126,
    "codigo": "ACT-00126",
    "activoId": "ACT-021",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 127,
    "codigo": "ACT-00127",
    "activoId": "ACT-022",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 128,
    "codigo": "ACT-00128",
    "activoId": "ACT-022",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 129,
    "codigo": "ACT-00129",
    "activoId": "ACT-022",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 130,
    "codigo": "ACT-00130",
    "activoId": "ACT-022",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 131,
    "codigo": "ACT-00131",
    "activoId": "ACT-022",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 132,
    "codigo": "ACT-00132",
    "activoId": "ACT-022",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 133,
    "codigo": "ACT-00133",
    "activoId": "ACT-023",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 134,
    "codigo": "ACT-00134",
    "activoId": "ACT-023",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 135,
    "codigo": "ACT-00135",
    "activoId": "ACT-023",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 136,
    "codigo": "ACT-00136",
    "activoId": "ACT-023",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 137,
    "codigo": "ACT-00137",
    "activoId": "ACT-023",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 138,
    "codigo": "ACT-00138",
    "activoId": "ACT-023",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 139,
    "codigo": "ACT-00139",
    "activoId": "ACT-024",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 140,
    "codigo": "ACT-00140",
    "activoId": "ACT-024",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 141,
    "codigo": "ACT-00141",
    "activoId": "ACT-024",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 142,
    "codigo": "ACT-00142",
    "activoId": "ACT-024",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 143,
    "codigo": "ACT-00143",
    "activoId": "ACT-024",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 144,
    "codigo": "ACT-00144",
    "activoId": "ACT-024",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 145,
    "codigo": "ACT-00145",
    "activoId": "ACT-025",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 146,
    "codigo": "ACT-00146",
    "activoId": "ACT-025",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 147,
    "codigo": "ACT-00147",
    "activoId": "ACT-025",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 148,
    "codigo": "ACT-00148",
    "activoId": "ACT-025",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 149,
    "codigo": "ACT-00149",
    "activoId": "ACT-025",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 150,
    "codigo": "ACT-00150",
    "activoId": "ACT-025",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 151,
    "codigo": "ACT-00151",
    "activoId": "ACT-026",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 152,
    "codigo": "ACT-00152",
    "activoId": "ACT-026",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 153,
    "codigo": "ACT-00153",
    "activoId": "ACT-026",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 154,
    "codigo": "ACT-00154",
    "activoId": "ACT-026",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 155,
    "codigo": "ACT-00155",
    "activoId": "ACT-026",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 156,
    "codigo": "ACT-00156",
    "activoId": "ACT-026",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 157,
    "codigo": "ACT-00157",
    "activoId": "ACT-027",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 158,
    "codigo": "ACT-00158",
    "activoId": "ACT-027",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 159,
    "codigo": "ACT-00159",
    "activoId": "ACT-027",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 160,
    "codigo": "ACT-00160",
    "activoId": "ACT-027",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 161,
    "codigo": "ACT-00161",
    "activoId": "ACT-027",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 162,
    "codigo": "ACT-00162",
    "activoId": "ACT-027",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 163,
    "codigo": "ACT-00163",
    "activoId": "ACT-028",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 164,
    "codigo": "ACT-00164",
    "activoId": "ACT-028",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 165,
    "codigo": "ACT-00165",
    "activoId": "ACT-028",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 166,
    "codigo": "ACT-00166",
    "activoId": "ACT-028",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 167,
    "codigo": "ACT-00167",
    "activoId": "ACT-028",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 168,
    "codigo": "ACT-00168",
    "activoId": "ACT-028",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 169,
    "codigo": "ACT-00169",
    "activoId": "ACT-029",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 170,
    "codigo": "ACT-00170",
    "activoId": "ACT-029",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 171,
    "codigo": "ACT-00171",
    "activoId": "ACT-029",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 172,
    "codigo": "ACT-00172",
    "activoId": "ACT-029",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 173,
    "codigo": "ACT-00173",
    "activoId": "ACT-029",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 174,
    "codigo": "ACT-00174",
    "activoId": "ACT-029",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 175,
    "codigo": "ACT-00175",
    "activoId": "ACT-030",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 176,
    "codigo": "ACT-00176",
    "activoId": "ACT-030",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 177,
    "codigo": "ACT-00177",
    "activoId": "ACT-030",
    "tipoActividad": "PESAJE",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 178,
    "codigo": "ACT-00178",
    "activoId": "ACT-030",
    "tipoActividad": "VACUNACION_AFTOSA",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 179,
    "codigo": "ACT-00179",
    "activoId": "ACT-030",
    "tipoActividad": "VACUNACION_BRUCELOSIS",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  },
  {
    "id": 180,
    "codigo": "ACT-00180",
    "activoId": "ACT-030",
    "tipoActividad": "DESPARASITACION",
    "fecha": "2026-01-15",
    "resultado": "OK",
    "observacion": "Sin novedades",
    "estado": "Completada"
  }
];

export default actividadesIniciales;
