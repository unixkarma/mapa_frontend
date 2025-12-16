const Header = () => {
    return (
        <header className="bg-gradient-to-r from-red-700 to-red-900 text-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="flex items-center gap-3 mb-2">
                    <span className="text-4xl">🚨</span>
                    <h1 className="text-3xl md:text-4xl font-bold">
                        Mapa de Seguridad - Ecuador
                    </h1>
                </div>
                <p className="text-red-100 text-sm md:text-base max-w-3xl">
                    Plataforma de visualización y reporte de incidentes de seguridad en Ecuador.
                    Este proyecto busca crear conciencia sobre la situación de violencia en el país
                    mediante datos verificados de la comunidad.
                </p>
            </div>
        </header>
    );
};

export default Header;
