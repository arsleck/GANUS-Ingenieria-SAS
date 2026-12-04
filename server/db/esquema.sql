-- =========================================================
-- GANUS · Esquema de sincronización (PostgreSQL / Neon)
--
-- Sigue las convenciones del modelo GANUS (esquema "ganus",
-- nombres en snake_case, metadatos en JSONB). Cada tabla guarda
-- columnas tipadas para consultar y reportar, y en "datos" el
-- registro completo tal como lo maneja la aplicación.
--
-- fecha_actualizacion: cuándo se modificó en el dispositivo.
-- fecha_recepcion:     cuándo lo recibió el servidor; es el
--                      cursor con el que cada dispositivo pide
--                      los cambios que le faltan.
-- =========================================================

CREATE SCHEMA IF NOT EXISTS ganus;

CREATE TABLE IF NOT EXISTS ganus.dispositivo (
    dispositivo_id        TEXT PRIMARY KEY,
    nombre                TEXT,
    usuario               TEXT,
    fecha_registro        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ultima_sincronizacion TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS ganus.activo (
    activo_id           TEXT PRIMARY KEY,
    codigo              TEXT,
    nombre              TEXT,
    finca               TEXT,
    dominio             TEXT,
    tipo                TEXT,
    estado              TEXT,
    datos               JSONB NOT NULL,
    fecha_actualizacion TIMESTAMPTZ NOT NULL,
    fecha_recepcion     TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    dispositivo_id      TEXT REFERENCES ganus.dispositivo (dispositivo_id)
);

-- Identificadores del activo (RFID, chapeta, código GANUS...).
-- Un mismo valor no puede identificar a dos activos.
CREATE TABLE IF NOT EXISTS ganus.identificador_activo (
    tipo      TEXT NOT NULL,
    valor     TEXT NOT NULL,
    activo_id TEXT NOT NULL REFERENCES ganus.activo (activo_id) ON DELETE CASCADE,
    PRIMARY KEY (tipo, valor)
);

CREATE TABLE IF NOT EXISTS ganus.formulario (
    formulario_id       TEXT PRIMARY KEY,
    codigo              TEXT,
    nombre              TEXT,
    version             INTEGER,
    estado              TEXT,
    datos               JSONB NOT NULL,
    fecha_actualizacion TIMESTAMPTZ NOT NULL,
    fecha_recepcion     TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    dispositivo_id      TEXT REFERENCES ganus.dispositivo (dispositivo_id)
);

CREATE TABLE IF NOT EXISTS ganus.tarea (
    tarea_id            TEXT PRIMARY KEY,
    codigo              TEXT,
    nombre              TEXT,
    tipo                TEXT,
    estado              TEXT,
    prioridad           TEXT,
    finca               TEXT,
    recurso_id          TEXT,
    formulario_id       TEXT,
    fecha_inicio        TIMESTAMP,
    fecha_fin           TIMESTAMP,
    datos               JSONB NOT NULL,
    fecha_actualizacion TIMESTAMPTZ NOT NULL,
    fecha_recepcion     TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    dispositivo_id      TEXT REFERENCES ganus.dispositivo (dispositivo_id)
);

CREATE TABLE IF NOT EXISTS ganus.captura (
    captura_id          TEXT PRIMARY KEY,
    formulario_id       TEXT,
    codigo_registro     TEXT,
    activo_id           TEXT,
    finca               TEXT,
    fecha_evento        TIMESTAMPTZ,
    datos               JSONB NOT NULL,
    fecha_actualizacion TIMESTAMPTZ NOT NULL,
    fecha_recepcion     TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    dispositivo_id      TEXT REFERENCES ganus.dispositivo (dispositivo_id)
);

CREATE TABLE IF NOT EXISTS ganus.alerta (
    alerta_id           TEXT PRIMARY KEY,
    tipo                TEXT,
    prioridad           TEXT,
    estado              TEXT,
    activo_id           TEXT,
    finca               TEXT,
    tarea_id            TEXT,
    datos               JSONB NOT NULL,
    fecha_actualizacion TIMESTAMPTZ NOT NULL,
    fecha_recepcion     TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    dispositivo_id      TEXT REFERENCES ganus.dispositivo (dispositivo_id)
);

-- Usuarios del cliente. La contraseña viaja y se guarda solo como
-- huella PBKDF2 (dentro de "datos"); el servidor nunca la conoce.
CREATE TABLE IF NOT EXISTS ganus.usuario (
    usuario_id          TEXT PRIMARY KEY,
    usuario             TEXT,
    nombre              TEXT,
    correo              TEXT,
    rol                 TEXT,
    finca               TEXT,
    estado              TEXT,
    datos               JSONB NOT NULL,
    fecha_actualizacion TIMESTAMPTZ NOT NULL,
    fecha_recepcion     TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    dispositivo_id      TEXT REFERENCES ganus.dispositivo (dispositivo_id)
);

-- Catálogos de Organización y configuración del cliente (grupos,
-- fincas, roles, procesos, reglas de alerta...). "coleccion" indica
-- a qué catálogo pertenece cada registro.
CREATE TABLE IF NOT EXISTS ganus.configuracion (
    coleccion           TEXT NOT NULL,
    registro_id         TEXT NOT NULL,
    nombre              TEXT,
    estado              TEXT,
    datos               JSONB NOT NULL,
    fecha_actualizacion TIMESTAMPTZ NOT NULL,
    fecha_recepcion     TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
    dispositivo_id      TEXT REFERENCES ganus.dispositivo (dispositivo_id),
    PRIMARY KEY (coleccion, registro_id)
);

-- Un registro eliminado en un dispositivo queda marcado (no se borra)
-- para que la eliminación llegue a los demás dispositivos.
ALTER TABLE ganus.activo        ADD COLUMN IF NOT EXISTS eliminado BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE ganus.formulario    ADD COLUMN IF NOT EXISTS eliminado BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE ganus.tarea         ADD COLUMN IF NOT EXISTS eliminado BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE ganus.captura       ADD COLUMN IF NOT EXISTS eliminado BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE ganus.alerta        ADD COLUMN IF NOT EXISTS eliminado BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE ganus.usuario       ADD COLUMN IF NOT EXISTS eliminado BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE ganus.configuracion ADD COLUMN IF NOT EXISTS eliminado BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS activo_recepcion_idx     ON ganus.activo (fecha_recepcion);
CREATE INDEX IF NOT EXISTS formulario_recepcion_idx ON ganus.formulario (fecha_recepcion);
CREATE INDEX IF NOT EXISTS tarea_recepcion_idx      ON ganus.tarea (fecha_recepcion);
CREATE INDEX IF NOT EXISTS captura_recepcion_idx    ON ganus.captura (fecha_recepcion);
CREATE INDEX IF NOT EXISTS alerta_recepcion_idx     ON ganus.alerta (fecha_recepcion);
CREATE INDEX IF NOT EXISTS usuario_recepcion_idx    ON ganus.usuario (fecha_recepcion);
CREATE INDEX IF NOT EXISTS configuracion_recepcion_idx ON ganus.configuracion (coleccion, fecha_recepcion);
CREATE INDEX IF NOT EXISTS usuario_usuario_idx      ON ganus.usuario (lower(usuario));
CREATE INDEX IF NOT EXISTS tarea_finca_estado_idx   ON ganus.tarea (finca, estado);
CREATE INDEX IF NOT EXISTS captura_activo_idx       ON ganus.captura (activo_id);
CREATE INDEX IF NOT EXISTS identificador_activo_idx ON ganus.identificador_activo (activo_id);

-- Cumplimiento de tareas por finca, para reportes directos en SQL.
CREATE OR REPLACE VIEW ganus.v_cumplimiento_finca AS
SELECT
    COALESCE(finca, 'Sin finca')                              AS finca,
    COUNT(*)                                                  AS tareas,
    COUNT(*) FILTER (WHERE estado = 'Completada')             AS completadas,
    COUNT(*) FILTER (WHERE estado NOT IN ('Completada', 'Cancelada', 'Borrador')
                       AND fecha_fin < NOW())                 AS vencidas,
    ROUND(100.0 * COUNT(*) FILTER (WHERE estado = 'Completada')
          / NULLIF(COUNT(*) FILTER (WHERE estado NOT IN ('Borrador', 'Validada', 'Cancelada')), 0), 1) AS cumplimiento
FROM ganus.tarea
WHERE NOT eliminado
GROUP BY COALESCE(finca, 'Sin finca');
