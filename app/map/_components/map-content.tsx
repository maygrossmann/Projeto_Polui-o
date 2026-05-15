'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useStateFilter } from '@/contexts/StateFilterContext';
import { BurnAlert, DETERAlert } from '@/lib/inpeApi';

const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,
  loading: () => <div className="w-full h-96 bg-gray-200 animate-pulse flex items-center justify-center">Carregando mapa...</div>,
});

type MapAlert = (BurnAlert & { type: 'fire' }) | (DETERAlert & { type: 'deforestation' });

const citiesCoordinates: Record<string, { name: string; lat: number; lon: number }> = {
  'sp-sao-paulo': { name: 'São Paulo, SP', lat: -23.5, lon: -46.6 },
  'rj-rio': { name: 'Rio de Janeiro, RJ', lat: -22.9, lon: -43.2 },
  'mg-belo': { name: 'Belo Horizonte, MG', lat: -19.9, lon: -43.9 },
  'ba-salvador': { name: 'Salvador, BA', lat: -12.9, lon: -38.5 },
  'pr-curitiba': { name: 'Curitiba, PR', lat: -25.4, lon: -49.3 },
  'rs-porto': { name: 'Porto Alegre, RS', lat: -29.7, lon: -55.5 },
  'am-manaus': { name: 'Manaus, AM', lat: -3.1, lon: -60.0 },
  'pa-belem': { name: 'Belém, PA', lat: -5.5, lon: -55.5 },
  'mt-cuiaba': { name: 'Cuiabá, MT', lat: -12.6, lon: -55.4 },
  'go-goiania': { name: 'Goiânia, GO', lat: -15.8, lon: -49.4 },
  'df-brasilia': { name: 'Brasília, DF', lat: -15.78, lon: -47.88 },
  'ce-fortaleza': { name: 'Fortaleza, CE', lat: -5.5, lon: -38.5 },
  'pe-recife': { name: 'Recife, PE', lat: -8.3, lon: -35.1 },
  'ma-sao-luis': { name: 'São Luís, MA', lat: -4.9, lon: -45.3 },
  'ro-porto-velho': { name: 'Porto Velho, RO', lat: -8.8, lon: -63.9 },
  'ac-rio-branco': { name: 'Rio Branco, AC', lat: -9.97, lon: -67.8 },
};

export default function MapContent() {
  const { selectedState, stateData, isLoading } = useStateFilter();
  const [location, setLocation] = useState({ latitude: -23.5, longitude: -51.5 });
  const [alerts, setAlerts] = useState<MapAlert[]>([]);
  const [customLat, setCustomLat] = useState('-23.5');
  const [customLon, setCustomLon] = useState('-51.5');
  const [showGoTo, setShowGoTo] = useState(false);
  const [selectedCity, setSelectedCity] = useState('sp-sao-paulo');
  const [useCustomCoordinates, setUseCustomCoordinates] = useState(false);

  // Atualizar alertas quando stateData mudar
  useEffect(() => {
    if (stateData) {
      const { fireAlerts, deterAlerts } = stateData;
      
      const allAlerts: MapAlert[] = [
        ...fireAlerts.map((alert) => ({ ...alert, type: 'fire' as const })),
        ...deterAlerts.map((alert) => ({ ...alert, type: 'deforestation' as const })),
      ];
      
      setAlerts(allAlerts);
      
      // Atualizar coordenadas para o centro do estado
      if (fireAlerts.length > 0 || deterAlerts.length > 0) {
        const allCoords = [...fireAlerts, ...deterAlerts];
        const avgLat = allCoords.reduce((sum, a) => sum + a.latitude, 0) / allCoords.length;
        const avgLon = allCoords.reduce((sum, a) => sum + a.longitude, 0) / allCoords.length;
        setLocation({ latitude: avgLat, longitude: avgLon });
      }
    }
  }, [stateData]);

  const handleGoToLocation = () => {
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);
    if (!isNaN(lat) && !isNaN(lon)) {
      setLocation({ latitude: lat, longitude: lon });
      setShowGoTo(false);
    }
  };

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cityKey = e.target.value;
    setSelectedCity(cityKey);
    setUseCustomCoordinates(false);
    const city = citiesCoordinates[cityKey];
    if (city) {
      setCustomLat(city.lat.toString());
      setCustomLon(city.lon.toString());
      setLocation({ latitude: city.lat, longitude: city.lon });
    }
  };

  const handleCustomCoordinates = () => {
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);

    if (isNaN(lat) || isNaN(lon)) {
      alert('Por favor, insira coordenadas válidas (números com . ou ,)');
      return;
    }

    if (lat < -33.74 || lat > 5.24 || lon < -73.99 || lon > -34.79) {
      alert('Coordenadas fora do Brasil. Por favor, insira coordenadas válidas.');
      return;
    }

    setUseCustomCoordinates(true);
    setLocation({ latitude: lat, longitude: lon });
  };

  const fireCount = alerts.filter((a) => a.type === 'fire').length;
  const deforCount = alerts.filter((a) => a.type === 'deforestation').length;

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados do mapa...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-2">🗺️ Mapa de Alertas</h1>
      <p className="text-gray-600 mb-6">Visualize todos os focos de queimadas e áreas de desmatamento em tempo real de {selectedState}</p>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-red-500">
          <p className="text-gray-600">Queimadas</p>
          <p className="text-3xl font-bold text-red-600">🔥 {fireCount}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-gray-600">Desmatamento</p>
          <p className="text-3xl font-bold text-blue-600">🌳 {deforCount}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-green-500">
          <p className="text-gray-600">Total</p>
          <p className="text-3xl font-bold text-green-600">📍 {alerts.length}</p>
        </div>
      </div>

      {/* Map */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="mb-4 flex gap-2">
          <button
            onClick={() => setShowGoTo(!showGoTo)}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition font-semibold"
          >
            📍 Ir Para
          </button>
        </div>

        {showGoTo && (
          <div className="bg-gradient-to-r from-green-50 to-blue-50 p-6 rounded mb-4 border-2 border-green-200">
            <h3 className="text-lg font-bold mb-4 text-gray-800">🗺️ Selecionar Localização</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Dropdown de cidades */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Escolha uma cidade:</label>
                <select
                  value={selectedCity}
                  onChange={handleCityChange}
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-green-600 text-gray-800 font-medium"
                >
                  {Object.entries(citiesCoordinates).map(([key, city]) => (
                    <option key={key} value={key}>
                      {city.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-600 mt-2">💡 Selecione uma cidade para visualizar no mapa</p>
              </div>

              {/* Coordenadas personalizadas */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Ou insira coordenadas personalizadas:</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="number"
                    placeholder="Latitude"
                    value={customLat}
                    onChange={(e) => setCustomLat(e.target.value)}
                    step="0.01"
                    className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                  <input
                    type="number"
                    placeholder="Longitude"
                    value={customLon}
                    onChange={(e) => setCustomLon(e.target.value)}
                    step="0.01"
                    className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
                  />
                </div>
                <button
                  onClick={handleCustomCoordinates}
                  className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition mb-2"
                >
                  🔍 Buscar
                </button>
                <p className="text-xs text-gray-600">💡 Latitude: -33.74 a 5.24 | Longitude: -73.99 a -34.79</p>
              </div>
            </div>

            {useCustomCoordinates && (
              <div className="mt-4 p-3 bg-blue-100 rounded-lg border-l-4 border-blue-600">
                <p className="text-sm text-blue-800">
                  ✅ Visualizando: <strong>Latitude {customLat}°, Longitude {customLon}°</strong>
                </p>
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setShowGoTo(false)}
                className="flex-1 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition font-semibold"
              >
                ✖️ Fechar
              </button>
            </div>
          </div>
        )}

        <MapComponent latitude={location.latitude} longitude={location.longitude} alerts={alerts} />
      </div>

      {/* Alert List */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">📋 Lista de Alertas</h2>
        {alerts.length === 0 ? (
          <p className="text-gray-600">Nenhum alerta encontrado para {selectedState}</p>
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {alerts.map((alert, idx) => (
              <div
                key={idx}
                className="bg-gray-50 p-4 rounded border-l-4 border-blue-500 flex justify-between items-start"
              >
                <div>
                  <p className="font-semibold">
                    {alert.type === 'fire' ? '🔥 Queimada' : '🌳 Desmatamento'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {new Date(alert.detectionDate).toLocaleDateString('pt-BR')}
                  </p>
                  {alert.type === 'fire' && (
                    <p className="text-sm text-gray-600">
                      Risco: {(alert as BurnAlert).riskLevel}%
                    </p>
                  )}
                </div>
                <div className="text-right text-sm text-gray-600">
                  <p>Lat: {alert.latitude.toFixed(2)}</p>
                  <p>Lon: {alert.longitude.toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
