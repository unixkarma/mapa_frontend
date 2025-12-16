import { supabase } from '../lib/supabase';

/**
 * Servicio para manejar operaciones de reportes de crímenes con Supabase
 */
export const crimeService = {
    /**
     * Obtener todos los reportes verificados en formato GeoJSON
     * @returns {Promise<Object>} Datos en formato GeoJSON
     */
    async getVerifiedReports() {
        try {
            // Opción 1: Usar la función SQL personalizada (más eficiente)
            const { data, error } = await supabase.rpc('get_reportes_geojson');

            if (error) {
                console.error('Error al obtener reportes (función SQL):', error);
                // Fallback a método alternativo
                return await this.getVerifiedReportsAlternative();
            }

            return data;
        } catch (error) {
            console.error('Error en getVerifiedReports:', error);
            throw error;
        }
    },

    /**
     * Método alternativo para obtener reportes (sin función SQL personalizada)
     * Útil si la función SQL aún no está creada
     */
    async getVerifiedReportsAlternative() {
        try {
            const { data, error } = await supabase
                .from('reportes')
                .select('*')
                .eq('verificado', true)
                .order('fecha_hora', { ascending: false });

            if (error) throw error;

            // Convertir a formato GeoJSON manualmente
            const geojson = {
                type: 'FeatureCollection',
                features: data.map(reporte => ({
                    type: 'Feature',
                    id: reporte.id,
                    geometry: this.parseGeography(reporte.ubicacion),
                    properties: {
                        id: reporte.id,
                        tipo_crimen: reporte.tipo_crimen,
                        ciudad: reporte.ciudad,
                        descripcion: reporte.descripcion,
                        fecha_hora: reporte.fecha_hora,
                        verificado: reporte.verificado
                    }
                }))
            };

            return geojson;
        } catch (error) {
            console.error('Error en getVerifiedReportsAlternative:', error);
            throw error;
        }
    },

    /**
     * Parsear formato Geography de PostGIS a GeoJSON
     */
    parseGeography(geography) {
        if (typeof geography === 'string') {
            // Si viene como WKT (Well-Known Text), parsear
            const match = geography.match(/POINT\(([^ ]+) ([^ ]+)\)/);
            if (match) {
                return {
                    type: 'Point',
                    coordinates: [parseFloat(match[1]), parseFloat(match[2])]
                };
            }
        }
        // Si ya viene como objeto GeoJSON, devolverlo
        return geography;
    },

    /**
     * Crear un nuevo reporte de crimen
     * @param {Object} reportData - Datos del reporte
     * @returns {Promise<Object>} Reporte creado
     */
    async createReport(reportData) {
        try {
            const { tipo_crimen, ciudad, descripcion, ubicacion } = reportData;

            // Convertir ubicación a formato WKT (Well-Known Text) para PostGIS
            const locationWKT = `POINT(${ubicacion.coordinates[0]} ${ubicacion.coordinates[1]})`;

            const { data, error } = await supabase
                .from('reportes')
                .insert([
                    {
                        tipo_crimen,
                        ciudad,
                        descripcion,
                        ubicacion: locationWKT,
                        verificado: false // Los reportes nuevos no están verificados
                    }
                ])
                .select();

            if (error) throw error;

            return data[0];
        } catch (error) {
            console.error('Error al crear reporte:', error);
            throw error;
        }
    },

    /**
     * Suscribirse a cambios en tiempo real de reportes verificados
     * @param {Function} callback - Función a ejecutar cuando hay cambios
     * @returns {Object} Subscripción (para poder desuscribirse después)
     */
    subscribeToReports(callback) {
        const subscription = supabase
            .channel('reportes-changes')
            .on(
                'postgres_changes',
                {
                    event: '*', // Escuchar INSERT, UPDATE, DELETE
                    schema: 'public',
                    table: 'reportes',
                    filter: 'verificado=eq.true'
                },
                (payload) => {
                    console.log('Cambio detectado en reportes:', payload);
                    callback(payload);
                }
            )
            .subscribe();

        return subscription;
    },

    /**
     * Desuscribirse de cambios en tiempo real
     * @param {Object} subscription - La subscripción a cancelar
     */
    unsubscribeFromReports(subscription) {
        if (subscription) {
            supabase.removeChannel(subscription);
        }
    },

    /**
     * Obtener estadísticas de reportes
     * @returns {Promise<Object>} Estadísticas por tipo de crimen
     */
    async getStatistics() {
        try {
            const { data, error } = await supabase
                .from('reportes')
                .select('tipo_crimen')
                .eq('verificado', true);

            if (error) throw error;

            // Contar por tipo
            const stats = {
                robo: 0,
                homicidio: 0,
                violencia_intrafamiliar: 0,
                otro: 0,
                total: data.length
            };

            data.forEach(reporte => {
                if (stats.hasOwnProperty(reporte.tipo_crimen)) {
                    stats[reporte.tipo_crimen]++;
                }
            });

            return stats;
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            throw error;
        }
    }
};
