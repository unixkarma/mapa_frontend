'use client'; // ¡IMPORTANTE! Indica que es un Componente Cliente

import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import CrimeForm from './CrimeForm';
import Header from './Header';
import Statistics from './Statistics';
import MapLegend from './MapLegend';
import { crimeService } from '../services/crimeService';

// Carga el componente del mapa dinámicamente, deshabilitando el SSR
const DynamicMap = dynamic(
    () => import('./MapComponent'),
    { ssr: false } // Importante: Solo se renderiza en el lado del cliente
); 

export default function MapClient() {
    const [crimeData, setCrimeData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Función para cargar los reportes
    const loadReports = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await crimeService.getVerifiedReports();
            setCrimeData(data);
        } catch (error) {
            console.error("Error al obtener datos de crímenes:", error);
            setError("No se pudieron cargar los reportes. Verifica tu configuración de Supabase.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReports();

        // Suscribirse a cambios en tiempo real
        const subscription = crimeService.subscribeToReports((payload) => {
            console.log('📡 Actualización en tiempo real:', payload);
            // Recargar datos cuando hay cambios
            loadReports();
        });

        // Cleanup: desuscribirse al desmontar el componente
        return () => {
            crimeService.unsubscribeFromReports(subscription);
        };
    }, []);

    return (
        <>
            <Header />
            <main className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Columna del Formulario y Estadísticas */}
                        <div className="lg:col-span-1 space-y-6">
                            <CrimeForm />
                            <Statistics crimeData={crimeData} />
                        </div>

                        {/* Columna del Mapa */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white rounded-lg shadow-md p-6">
                                <h2 className="text-2xl font-bold mb-2 text-gray-800 flex items-center gap-2">
                                    🗺️ Mapa de Incidentes
                                </h2>
                                <p className="text-gray-600 mb-4">
                                    Visualización en tiempo real de incidentes verificados en Ecuador.
                                </p>

                                {loading ? (
                                    <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
                                        <div className="text-center">
                                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-700 mx-auto mb-4"></div>
                                            <p className="text-gray-600">Cargando datos del mapa...</p>
                                        </div>
                                    </div>
                                ) : error ? (
                                    <div className="flex items-center justify-center h-96 bg-red-50 rounded-lg border border-red-200">
                                        <div className="text-center px-6">
                                            <span className="text-4xl mb-4 block">⚠️</span>
                                            <p className="text-red-800 font-semibold mb-2">Error al cargar los datos</p>
                                            <p className="text-red-600 text-sm">{error}</p>
                                            <button
                                                onClick={loadReports}
                                                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                                            >
                                                Reintentar
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                                        <DynamicMap crimeData={crimeData} />
                                    </div>
                                )}
                            </div>

                            <MapLegend />
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
