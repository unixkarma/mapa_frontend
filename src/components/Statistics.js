const Statistics = ({ crimeData }) => {
    if (!crimeData || !crimeData.features) {
        return null;
    }

    const stats = {
        robo: 0,
        homicidio: 0,
        violencia_intrafamiliar: 0,
        otro: 0,
        total: crimeData.features.length
    };

    crimeData.features.forEach(feature => {
        const type = feature.properties.tipo_crimen;
        if (stats.hasOwnProperty(type)) {
            stats[type]++;
        }
    });

    const statCards = [
        {
            type: 'robo',
            label: 'Robos',
            color: 'bg-orange-500',
            icon: '💰',
            count: stats.robo
        },
        {
            type: 'homicidio',
            label: 'Homicidios',
            color: 'bg-red-800',
            icon: '⚠️',
            count: stats.homicidio
        },
        {
            type: 'violencia_intrafamiliar',
            label: 'Violencia Intrafamiliar',
            color: 'bg-purple-600',
            icon: '🏠',
            count: stats.violencia_intrafamiliar
        },
        {
            type: 'otro',
            label: 'Otros',
            color: 'bg-blue-500',
            icon: '📋',
            count: stats.otro
        }
    ];

    return (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                📊 Estadísticas de Incidentes
            </h2>

            <div className="mb-4 p-4 bg-gray-50 rounded-lg border-l-4 border-red-600">
                <div className="text-3xl font-bold text-gray-800">
                    {stats.total}
                </div>
                <div className="text-sm text-gray-600">Total de Reportes Verificados</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {statCards.map(card => (
                    <div
                        key={card.type}
                        className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <div className={`${card.color} text-white p-3 rounded-lg text-2xl`}>
                            {card.icon}
                        </div>
                        <div className="flex-1">
                            <div className="text-2xl font-bold text-gray-800">
                                {card.count}
                            </div>
                            <div className="text-sm text-gray-600">
                                {card.label}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Statistics;
