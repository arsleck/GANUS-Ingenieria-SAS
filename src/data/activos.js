/**
 * ---------------------------------------------------------
 * Datos iniciales: Inventario Maestro de Activos
 * Módulo: GANUS Inventario
 *
 * Generado a partir de GANUS_Dataset_Pruebas_Completo.xlsx
 * (hojas ACTIVO, IDENTIFICADOR_ACTIVO, VALOR_ACTIVO y
 * RELACION_ACTIVO). Potreros y corrales del dataset se
 * modelan como segmentación física de la finca.
 * ---------------------------------------------------------
 */

export const activosIniciales = [
  {
    "id": "ACT-001",
    "codigo": "GAN-0001",
    "nombre": "Vaca 1",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000001",
    "identificadores": [
      {
        "id": "ACT-001-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00001"
      },
      {
        "id": "ACT-001-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-001"
      },
      {
        "id": "ACT-001-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 1"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 427,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2021-06-08",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-002",
    "codigo": "GAN-0002",
    "nombre": "Vaca 2",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000002",
    "identificadores": [
      {
        "id": "ACT-002-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00002"
      },
      {
        "id": "ACT-002-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-002"
      },
      {
        "id": "ACT-002-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 2"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 434,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2022-11-15",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-003",
    "codigo": "GAN-0003",
    "nombre": "Vaca 3",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000003",
    "identificadores": [
      {
        "id": "ACT-003-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00003"
      },
      {
        "id": "ACT-003-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-003"
      },
      {
        "id": "ACT-003-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 3"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 441,
    "condicionCorporal": 4,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2023-04-22",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-004",
    "codigo": "GAN-0004",
    "nombre": "Vaca 4",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000004",
    "identificadores": [
      {
        "id": "ACT-004-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00004"
      },
      {
        "id": "ACT-004-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-004"
      },
      {
        "id": "ACT-004-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 4"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 448,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2020-09-02",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-005",
    "codigo": "GAN-0005",
    "nombre": "Vaca 5",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000005",
    "identificadores": [
      {
        "id": "ACT-005-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00005"
      },
      {
        "id": "ACT-005-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-005"
      },
      {
        "id": "ACT-005-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 5"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 455,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2021-02-09",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-006",
    "codigo": "GAN-0006",
    "nombre": "Vaca 6",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000006",
    "identificadores": [
      {
        "id": "ACT-006-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00006"
      },
      {
        "id": "ACT-006-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-006"
      },
      {
        "id": "ACT-006-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 6"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 462,
    "condicionCorporal": 3,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2022-07-16",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-007",
    "codigo": "GAN-0007",
    "nombre": "Vaca 7",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000007",
    "identificadores": [
      {
        "id": "ACT-007-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00007"
      },
      {
        "id": "ACT-007-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-007"
      },
      {
        "id": "ACT-007-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 7"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 469,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2023-12-23",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-008",
    "codigo": "GAN-0008",
    "nombre": "Vaca 8",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000008",
    "identificadores": [
      {
        "id": "ACT-008-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00008"
      },
      {
        "id": "ACT-008-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-008"
      },
      {
        "id": "ACT-008-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 8"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 476,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2020-05-03",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-009",
    "codigo": "GAN-0009",
    "nombre": "Vaca 9",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000009",
    "identificadores": [
      {
        "id": "ACT-009-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00009"
      },
      {
        "id": "ACT-009-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-009"
      },
      {
        "id": "ACT-009-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 9"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 483,
    "condicionCorporal": 4,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2021-10-10",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-010",
    "codigo": "GAN-0010",
    "nombre": "Vaca 10",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000010",
    "identificadores": [
      {
        "id": "ACT-010-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00010"
      },
      {
        "id": "ACT-010-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-010"
      },
      {
        "id": "ACT-010-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 10"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Norte",
    "ubicacionId": "SEG-0001",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 490,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2022-03-17",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-011",
    "codigo": "GAN-0011",
    "nombre": "Vaca 11",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000011",
    "identificadores": [
      {
        "id": "ACT-011-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00011"
      },
      {
        "id": "ACT-011-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-011"
      },
      {
        "id": "ACT-011-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 11"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 497,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2023-08-24",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-012",
    "codigo": "GAN-0012",
    "nombre": "Vaca 12",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000012",
    "identificadores": [
      {
        "id": "ACT-012-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00012"
      },
      {
        "id": "ACT-012-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-012"
      },
      {
        "id": "ACT-012-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 12"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 504,
    "condicionCorporal": 3,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2020-01-04",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-013",
    "codigo": "GAN-0013",
    "nombre": "Vaca 13",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000013",
    "identificadores": [
      {
        "id": "ACT-013-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00013"
      },
      {
        "id": "ACT-013-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-013"
      },
      {
        "id": "ACT-013-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 13"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 511,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2021-06-11",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-014",
    "codigo": "GAN-0014",
    "nombre": "Vaca 14",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000014",
    "identificadores": [
      {
        "id": "ACT-014-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00014"
      },
      {
        "id": "ACT-014-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-014"
      },
      {
        "id": "ACT-014-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 14"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 518,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2022-11-18",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-015",
    "codigo": "GAN-0015",
    "nombre": "Vaca 15",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bovino",
    "subtipo": "Vaca",
    "tipoIdentificador": "RFID",
    "identificador": "985000000015",
    "identificadores": [
      {
        "id": "ACT-015-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00015"
      },
      {
        "id": "ACT-015-ID2",
        "tipo": "Código operativo",
        "valor": "BOV-015"
      },
      {
        "id": "ACT-015-ID3",
        "tipo": "Identificación anterior",
        "valor": "Vaca 15"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Brahman",
    "peso": 525,
    "condicionCorporal": 4,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2023-04-25",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-016",
    "codigo": "GAN-0016",
    "nombre": "Bufala 1",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000016",
    "identificadores": [
      {
        "id": "ACT-016-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00016"
      },
      {
        "id": "ACT-016-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-001"
      },
      {
        "id": "ACT-016-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 1"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 648,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2020-06-08",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-017",
    "codigo": "GAN-0017",
    "nombre": "Bufala 2",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000017",
    "identificadores": [
      {
        "id": "ACT-017-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00017"
      },
      {
        "id": "ACT-017-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-002"
      },
      {
        "id": "ACT-017-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 2"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 656,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2021-11-15",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-018",
    "codigo": "GAN-0018",
    "nombre": "Bufala 3",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000018",
    "identificadores": [
      {
        "id": "ACT-018-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00018"
      },
      {
        "id": "ACT-018-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-003"
      },
      {
        "id": "ACT-018-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 3"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 664,
    "condicionCorporal": 3,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2022-04-22",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-019",
    "codigo": "GAN-0019",
    "nombre": "Bufala 4",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000019",
    "identificadores": [
      {
        "id": "ACT-019-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00019"
      },
      {
        "id": "ACT-019-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-004"
      },
      {
        "id": "ACT-019-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 4"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 672,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2019-09-02",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-020",
    "codigo": "GAN-0020",
    "nombre": "Bufala 5",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000020",
    "identificadores": [
      {
        "id": "ACT-020-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00020"
      },
      {
        "id": "ACT-020-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-005"
      },
      {
        "id": "ACT-020-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 5"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 680,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2020-02-09",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-021",
    "codigo": "GAN-0021",
    "nombre": "Bufala 6",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000021",
    "identificadores": [
      {
        "id": "ACT-021-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00021"
      },
      {
        "id": "ACT-021-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-006"
      },
      {
        "id": "ACT-021-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 6"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 688,
    "condicionCorporal": 4,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2021-07-16",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-022",
    "codigo": "GAN-0022",
    "nombre": "Bufala 7",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000022",
    "identificadores": [
      {
        "id": "ACT-022-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00022"
      },
      {
        "id": "ACT-022-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-007"
      },
      {
        "id": "ACT-022-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 7"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 696,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2022-12-23",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-023",
    "codigo": "GAN-0023",
    "nombre": "Bufala 8",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000023",
    "identificadores": [
      {
        "id": "ACT-023-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00023"
      },
      {
        "id": "ACT-023-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-008"
      },
      {
        "id": "ACT-023-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 8"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 704,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2019-05-03",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-024",
    "codigo": "GAN-0024",
    "nombre": "Bufala 9",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000024",
    "identificadores": [
      {
        "id": "ACT-024-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00024"
      },
      {
        "id": "ACT-024-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-009"
      },
      {
        "id": "ACT-024-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 9"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 712,
    "condicionCorporal": 3,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2020-10-10",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-025",
    "codigo": "GAN-0025",
    "nombre": "Bufala 10",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000025",
    "identificadores": [
      {
        "id": "ACT-025-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00025"
      },
      {
        "id": "ACT-025-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-010"
      },
      {
        "id": "ACT-025-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 10"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 720,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2021-03-17",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-026",
    "codigo": "GAN-0026",
    "nombre": "Bufala 11",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000026",
    "identificadores": [
      {
        "id": "ACT-026-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00026"
      },
      {
        "id": "ACT-026-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-011"
      },
      {
        "id": "ACT-026-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 11"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 728,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2022-08-24",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-027",
    "codigo": "GAN-0027",
    "nombre": "Bufala 12",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000027",
    "identificadores": [
      {
        "id": "ACT-027-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00027"
      },
      {
        "id": "ACT-027-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-012"
      },
      {
        "id": "ACT-027-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 12"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 736,
    "condicionCorporal": 4,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2019-01-04",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-028",
    "codigo": "GAN-0028",
    "nombre": "Bufala 13",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000028",
    "identificadores": [
      {
        "id": "ACT-028-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00028"
      },
      {
        "id": "ACT-028-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-013"
      },
      {
        "id": "ACT-028-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 13"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 744,
    "condicionCorporal": 3,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2020-06-11",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-029",
    "codigo": "GAN-0029",
    "nombre": "Bufala 14",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000029",
    "identificadores": [
      {
        "id": "ACT-029-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00029"
      },
      {
        "id": "ACT-029-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-014"
      },
      {
        "id": "ACT-029-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 14"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 752,
    "condicionCorporal": 4,
    "estadoReproductivo": "Abierta",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2021-11-18",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-030",
    "codigo": "GAN-0030",
    "nombre": "Bufala 15",
    "dominio": "Biológico",
    "categoria": "Animal",
    "tipo": "Bufalino",
    "subtipo": "Búfala",
    "tipoIdentificador": "RFID",
    "identificador": "985000000030",
    "identificadores": [
      {
        "id": "ACT-030-ID1",
        "tipo": "Chapeta",
        "valor": "GT-00030"
      },
      {
        "id": "ACT-030-ID2",
        "tipo": "Código operativo",
        "valor": "BUF-015"
      },
      {
        "id": "ACT-030-ID3",
        "tipo": "Identificación anterior",
        "valor": "Bufala 15"
      }
    ],
    "finca": "Finca El Paraíso",
    "ubicacion": "Potrero Sur",
    "ubicacionId": "SEG-0002",
    "responsableId": "ACT-031",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z",
    "sexo": "Hembra",
    "raza": "Murrah",
    "peso": 760,
    "condicionCorporal": 3,
    "estadoReproductivo": "Gestante",
    "estadoSanitario": "Sano",
    "fechaNacimiento": "2022-04-25",
    "padreId": "",
    "madreId": ""
  },
  {
    "id": "ACT-031",
    "codigo": "GAN-0031",
    "nombre": "Juan Perez",
    "dominio": "Humano",
    "categoria": "Personal",
    "tipo": "Operativo",
    "subtipo": "Vaquero",
    "tipoIdentificador": "Código operativo",
    "identificador": "EMP-001",
    "identificadores": [],
    "finca": "Finca El Paraíso",
    "ubicacion": "",
    "ubicacionId": "",
    "responsableId": "",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z"
  },
  {
    "id": "ACT-032",
    "codigo": "GAN-0032",
    "nombre": "Carlos Gomez",
    "dominio": "Humano",
    "categoria": "Personal",
    "tipo": "Operativo",
    "subtipo": "Vaquero",
    "tipoIdentificador": "Código operativo",
    "identificador": "EMP-002",
    "identificadores": [],
    "finca": "Finca El Paraíso",
    "ubicacion": "",
    "ubicacionId": "",
    "responsableId": "",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z"
  },
  {
    "id": "ACT-033",
    "codigo": "GAN-0033",
    "nombre": "Ana Torres",
    "dominio": "Humano",
    "categoria": "Personal",
    "tipo": "Profesional",
    "subtipo": "Veterinario",
    "tipoIdentificador": "Código operativo",
    "identificador": "VET-001",
    "identificadores": [],
    "finca": "Finca El Paraíso",
    "ubicacion": "",
    "ubicacionId": "",
    "responsableId": "",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z"
  },
  {
    "id": "ACT-034",
    "codigo": "GAN-0034",
    "nombre": "Gateway LoRa",
    "dominio": "Digital",
    "categoria": "Dispositivo",
    "tipo": "Telemetría",
    "subtipo": "Gateway LoRa",
    "tipoIdentificador": "Código operativo",
    "identificador": "GPS-001",
    "identificadores": [],
    "finca": "Finca El Paraíso",
    "ubicacion": "",
    "ubicacionId": "",
    "responsableId": "",
    "estado": "Activo",
    "fechaCreacion": "2026-01-02T08:00:00.000Z"
  }
];
