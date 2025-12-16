-- ===============================================
-- ESQUEMA DE BASE DE DATOS PARA MAPA DE CRÍMENES
-- ===============================================
-- Ejecuta este script en el SQL Editor de Supabase
-- (Settings > SQL Editor > New Query)

-- 1. Habilitar la extensión PostGIS para datos geográficos
CREATE EXTENSION IF NOT EXISTS postgis;

-- 2. Crear la tabla de reportes
CREATE TABLE IF NOT EXISTS reportes (
    id BIGSERIAL PRIMARY KEY,
    tipo_crimen VARCHAR(50) NOT NULL CHECK (tipo_crimen IN ('robo', 'homicidio', 'violencia_intrafamiliar', 'otro')),
    ciudad VARCHAR(200) NOT NULL,
    descripcion TEXT,
    ubicacion GEOGRAPHY(POINT, 4326) NOT NULL,
    fecha_hora TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    verificado BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Crear índice para búsquedas geográficas más rápidas
CREATE INDEX IF NOT EXISTS idx_reportes_ubicacion ON reportes USING GIST(ubicacion);

-- 4. Crear índice para filtrar por tipo de crimen
CREATE INDEX IF NOT EXISTS idx_reportes_tipo_crimen ON reportes(tipo_crimen);

-- 5. Crear índice para filtrar por verificación
CREATE INDEX IF NOT EXISTS idx_reportes_verificado ON reportes(verificado);

-- 6. Función para actualizar el campo updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 7. Trigger para actualizar updated_at
DROP TRIGGER IF EXISTS update_reportes_updated_at ON reportes;
CREATE TRIGGER update_reportes_updated_at
    BEFORE UPDATE ON reportes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 8. Función para devolver datos en formato GeoJSON
CREATE OR REPLACE FUNCTION get_reportes_geojson()
RETURNS JSON AS $$
    SELECT json_build_object(
        'type', 'FeatureCollection',
        'features', json_agg(
            json_build_object(
                'type', 'Feature',
                'id', id,
                'geometry', ST_AsGeoJSON(ubicacion::geometry)::json,
                'properties', json_build_object(
                    'id', id,
                    'tipo_crimen', tipo_crimen,
                    'ciudad', ciudad,
                    'descripcion', descripcion,
                    'fecha_hora', fecha_hora,
                    'verificado', verificado
                )
            )
        )
    )
    FROM reportes
    WHERE verificado = TRUE;
$$ LANGUAGE SQL STABLE;

-- ===============================================
-- POLÍTICAS DE SEGURIDAD (Row Level Security)
-- ===============================================

-- 9. Habilitar RLS en la tabla
ALTER TABLE reportes ENABLE ROW LEVEL SECURITY;

-- 10. Política: Cualquiera puede leer reportes verificados
CREATE POLICY "Cualquiera puede ver reportes verificados"
    ON reportes
    FOR SELECT
    USING (verificado = TRUE);

-- 11. Política: Cualquiera puede insertar reportes (pero no verificados por defecto)
CREATE POLICY "Cualquiera puede crear reportes"
    ON reportes
    FOR INSERT
    WITH CHECK (verificado = FALSE);

-- 12. Política: Solo administradores pueden actualizar reportes
-- NOTA: Para implementar esto necesitarás configurar autenticación
-- Por ahora, deshabilitamos UPDATE y DELETE para todos
CREATE POLICY "Nadie puede actualizar reportes (excepto admins)"
    ON reportes
    FOR UPDATE
    USING (FALSE);

CREATE POLICY "Nadie puede eliminar reportes (excepto admins)"
    ON reportes
    FOR DELETE
    USING (FALSE);

-- ===============================================
-- DATOS DE EJEMPLO (OPCIONAL)
-- ===============================================

-- Insertar algunos reportes de ejemplo
INSERT INTO reportes (tipo_crimen, ciudad, descripcion, ubicacion, verificado) VALUES
    ('robo', 'Quito - La Mariscal', 'Robo de celular en vía pública', ST_SetSRID(ST_MakePoint(-78.4897, -0.1965), 4326), TRUE),
    ('homicidio', 'Guayaquil - Centro', 'Incidente violento reportado', ST_SetSRID(ST_MakePoint(-79.8897, -2.1894), 4326), TRUE),
    ('violencia_intrafamiliar', 'Cuenca - Centro Histórico', 'Llamado de auxilio vecinal', ST_SetSRID(ST_MakePoint(-79.0047, -2.9001), 4326), TRUE),
    ('robo', 'Manta - Zona Comercial', 'Asalto a mano armada', ST_SetSRID(ST_MakePoint(-80.7090, -0.9623), 4326), TRUE),
    ('otro', 'Ambato - Norte', 'Vandalismo reportado', ST_SetSRID(ST_MakePoint(-78.6167, -1.2490), 4326), TRUE)
ON CONFLICT DO NOTHING;

-- ===============================================
-- VERIFICACIÓN
-- ===============================================
-- Ejecuta esta consulta para verificar que todo funciona:
-- SELECT * FROM get_reportes_geojson();
