import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// SOLUCIÓN A LOS ERRORES DE ICONOS: Definición de los iconos de Leaflet para Webpack/Next.js
if (typeof window !== 'undefined') {
    // eslint-disable-next-line
    delete L.Icon.Default.prototype._get; 
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png').default,
        iconUrl: require('leaflet/dist/images/marker-icon.png').default,
        shadowUrl: require('leaflet/dist/images/marker-shadow.png').default,
    });
}

const MapComponent = ({ crimeData }) => {
    // Coordenadas de Ecuador
    const initialPosition = [-1.8312, -78.1834]; 

    // Define cómo dibujar cada punto GeoJSON (círculo coloreado)
    const pointToLayer = (feature, latlng) => {
        let color = '#00BFFF'; // Azul, por defecto
        
        // Asignación de color según el tipo de crimen
        const type = feature.properties.tipo_crimen;
        if (type === 'robo') {
            color = '#FF8C00'; // Naranja
        } else if (type === 'homicidio') {
            color = '#8B0000'; // Granate
        } else if (type === 'violencia_intrafamiliar') {
            color = '#800080'; // Púrpura
        }

        return L.circleMarker(latlng, {
            radius: 8,
            fillColor: color,
            color: '#000',
            weight: 1,
            opacity: 1,
            fillOpacity: 0.8
        });
    };

    // Función para crear el Popup (etiqueta emergente al hacer clic)
    const onEachFeature = (feature, layer) => {
        if (feature.properties) {
            const popupContent = `
                <h3>${feature.properties.tipo_crimen.toUpperCase().replace(/_/g, ' ')}</h3>
                <p><strong>Ciudad:</strong> ${feature.properties.ciudad}</p>
                <p><strong>Descripción:</strong> ${feature.properties.descripcion || 'Sin descripción'}</p>
                <p><strong>Fecha:</strong> ${new Date(feature.properties.fecha_hora).toLocaleDateString()}</p>
            `;
            layer.bindPopup(popupContent);
        }
    };

    return (
        <MapContainer 
            center={initialPosition} 
            zoom={6} 
            // La altura es clave para que el mapa se muestre
            style={{ height: '600px', width: '100%' }} 
            scrollWheelZoom={true}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {crimeData && (
                <GeoJSON 
                    data={crimeData} 
                    pointToLayer={pointToLayer} 
                    onEachFeature={onEachFeature}
                />
            )}
        </MapContainer>
    );
};

export default MapComponent;
