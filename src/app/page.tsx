import MapClient from '../components/MapClient';

// Forzar renderizado dinámico (no static)
export const dynamic = 'force-dynamic';

// Este componente principal permanece en el servidor, solo llama al cliente.
export default function Home() {
  return (
    // <main> ... </main> se define dentro de MapClient
    <MapClient />
  );
}
