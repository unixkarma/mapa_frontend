const MapLegend = () => {
    const legendItems = [
        { color: '#FF8C00', label: 'Robo', icon: '💰' },
        { color: '#8B0000', label: 'Homicidio', icon: '⚠️' },
        { color: '#800080', label: 'Violencia Intrafamiliar', icon: '🏠' },
        { color: '#00BFFF', label: 'Otro', icon: '📋' }
    ];

    return (
        <div className="bg-white rounded-lg shadow-md p-4 mb-4">
            <h3 className="text-lg font-bold mb-3 text-gray-800 flex items-center gap-2">
                🗺️ Leyenda del Mapa
            </h3>
            <div className="space-y-2">
                {legendItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                        <div
                            className="w-4 h-4 rounded-full border-2 border-gray-700"
                            style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm">{item.icon}</span>
                        <span className="text-sm text-gray-700">{item.label}</span>
                    </div>
                ))}
            </div>
            <div className="mt-4 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                    Haz clic en los marcadores para ver más detalles del incidente.
                </p>
            </div>
        </div>
    );
};

export default MapLegend;
