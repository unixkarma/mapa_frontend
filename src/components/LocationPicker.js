import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useState, useEffect } from 'react';

// SOLUCIÓN A LOS ERRORES DE ICONOS: Definición de los iconos
if (typeof window !== 'undefined') {
    // eslint-disable-next-line
    delete L.Icon.Default.prototype._get; 
    L.Icon.Default.mergeOptions({
        iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png').default,
        iconUrl: require('leaflet/dist/images/marker-icon.png').default,
        shadowUrl: require('leaflet/dist/images/marker-shadow.png').default,
    });
}

// Componente que maneja el marcador y el evento de clic en el mapa
const LocationMarker = ({ setLocation, initialLatlng }) => {
    const [position, setPosition] = useState(initialLatlng);

    // Configura eventos del mapa (solo se ejecuta en el cliente)
    const map = useMapEvents({
        click(e) {
            setPosition(e.latlng); // Actualiza el estado local de la posición
            setLocation(e.latlng); // Pasa la posición al componente padre (el formulario)
        },
    });
    
    // Si la posición no se ha establecido, la inicializa
    useEffect(() => {
        if (!position && initialLatlng) {
            setPosition(initialLatlng);
            setLocation(initialLatlng);
        }
    }, [position, initialLatlng, setLocation]);

    if (!position) return null;

    return (
        <Marker position={position}>
            {/* Se usa L.Popup y no Popup para evitar problemas de re-renderizado en algunos casos */}
            <Popup>Ubicación del Reporte</Popup> 
        </Marker>
    );
};

const LocationPicker = ({ setLocation }) => {
    const initialPosition = [-1.8312, -78.1834]; // Centro de Ecuador

    return (
        <MapContainer 
            center={initialPosition} 
            zoom={6} 
            style={{ height: '300px', width: '100%', borderRadius: '5px' }}
            scrollWheelZoom={false}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {/* Le pasamos las coordenadas iniciales para que el marcador no sea nulo */}
            <LocationMarker setLocation={setLocation} initialLatlng={{ lat: initialPosition[0], lng: initialPosition[1] }} />
        </MapContainer>
    );
};

export default LocationPicker;
