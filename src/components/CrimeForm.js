import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { crimeService } from '../services/crimeService';

// Carga el selector de ubicación de forma dinámica (solo en el cliente)
const DynamicLocationPicker = dynamic(
    () => import('./LocationPicker'),
    { ssr: false }
); 

const CrimeForm = () => {
    const initialLatlng = { lat: -1.8312, lng: -78.1834 }; // Inicializar con el centro de Ecuador
    const [location, setLocation] = useState(initialLatlng);
    const [formData, setFormData] = useState({
        tipo_crimen: 'robo',
        ciudad: '',
        descripcion: ''
    });
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        if (!location) {
            setMessage('Por favor, selecciona una ubicación en el mapa haciendo clic.');
            return;
        }

        // Formato GeoJSON Point para Supabase/PostGIS
        const geojsonLocation = {
            type: "Point",
            // PostGIS espera [Longitud, Latitud]
            coordinates: [location.lng, location.lat]
        };

        const dataToSend = {
            ...formData,
            ubicacion: geojsonLocation,
        };

        try {
            await crimeService.createReport(dataToSend);
            setMessage('✅ Reporte enviado con éxito. Esperando verificación por el equipo.');
            // Limpiar formulario
            setFormData({ tipo_crimen: 'robo', ciudad: '', descripcion: '' });
            setLocation(initialLatlng); // Resetear ubicación al centro
        } catch (error) {
            console.error("Error al enviar el reporte:", error);
            setMessage('❌ Error al enviar el reporte. Verifica tu configuración de Supabase.');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                📝 Reportar Nuevo Incidente
            </h2>

            {message && (
                <div className={`mb-4 p-3 rounded-lg border ${
                    message.startsWith('✅')
                        ? 'bg-green-50 border-green-300 text-green-800'
                        : 'bg-red-50 border-red-300 text-red-800'
                }`}>
                    {message}
                </div>
            )}

            <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tipo de Crimen:
                </label>
                <select
                    name="tipo_crimen"
                    value={formData.tipo_crimen}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                >
                    <option value="robo">💰 Robo</option>
                    <option value="homicidio">⚠️ Homicidio</option>
                    <option value="violencia_intrafamiliar">🏠 Violencia Intrafamiliar</option>
                    <option value="otro">📋 Otro</option>
                </select>
            </div>

            <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Ciudad / Sector:
                </label>
                <input
                    type="text"
                    name="ciudad"
                    value={formData.ciudad}
                    onChange={handleChange}
                    required
                    placeholder="Ej: Quito, Guayaquil..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
                />
            </div>

            <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Descripción del Incidente:
                </label>
                <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Describe el incidente..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all resize-none"
                />
            </div>

            <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    📍 Ubicación (Haz clic en el mapa):
                </label>
                <div className="rounded-lg overflow-hidden border border-gray-300">
                    <DynamicLocationPicker setLocation={setLocation} />
                </div>
                {location && (
                    <p className="text-xs text-gray-600 mt-2 bg-gray-50 p-2 rounded">
                        📌 Coordenadas: Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}
                    </p>
                )}
            </div>

            <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
            >
                Enviar Reporte
            </button>

            <p className="text-xs text-gray-500 mt-3 text-center">
                Los reportes serán verificados antes de aparecer en el mapa.
            </p>
        </form>
    );
};

export default CrimeForm;
