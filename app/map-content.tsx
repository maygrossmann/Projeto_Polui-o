'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import INPEService, { BurnAlert, DETERAlert } from '@/lib/inpeApi';

const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,
  loading: () => <div className="w-full h-96 bg-gray-200 animate-pulse flex items-center justify-center">Carregando mapa...</div>,
});

type MapAlert = (BurnAlert & { type: 'fire' }) | (DETERAlert & { type: 'deforestation' });

export default function MapContent() {
  const searchParams = useSearchParams();
  const [location, setLocation] = useState({ latitude: -23.5, longitude: -51.5 });
  const [alerts, setAlerts] = useState<MapAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [customLat, setCustomLat] = useState('-23.5');
  const [customLon, setCustomLon] = useState('-51.5');
  const [showGoTo, setShowGoTo] = useState(false);
  const [selectedState, setSelectedState] = useState('SP');

  useEffect(() => {
    const state = searchParams.get('state') || 'SP';
    setSelectedState(state);
    loadAlerts(state);
  }, [searchParams]);

  const loadAlerts = async (state: string) => {
    setLoading(true);
    try {
      if (state === 'SP') {
        const [fireAlerts, deterAlerts] = await Promise.all([
          INPEService.getFireAlerts(location.latitude, location.longitude, 100),
          INPEService.getDETERAlerts(location.latitude, location.longitude),
        ]);

        const allAlerts: MapAlert[] = [
          ...fireAlerts.map((alert) => ({ ...alert, type: 'fire' as const })),
          ...deterAlerts.map((alert) => ({ ...alert, type: 'deforestation' as const })),
        ];

        setAlerts(allAlerts);
      } else {
        const stateData = await INPEService.getAlertsByState(state);
        const allAlerts: MapAlert[] = [
          ...stateData.fireAlerts.map((alert) => ({ ...alert, type: 'fire' as const })),
          ...stateData.deterAlerts.map((alert) => ({ ...alert, type: 'deforestation' as const })),
        ];
        setAlerts(allAlerts);
      }
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoToLocation = () => {
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);
    if (!isNaN(lat) && !isNaN(lon)) {
      setLocation({ latitude: lat, longitude: lon });
      setShowGoTo(false);
      loadAlerts(selectedState);
    }
  };

  const fireCount = alerts.filter((a) => a.type === 'fire').length;
  const deforCount = alerts.filter((a) => a.type === 'deforestation').length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-2">🗺️ Mapa de Alertas</h1>
      <p className="text-gray-600 mb-6">Visualize todos os focos de queimadas e áreas de desmatamento em tempo real</p>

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
            onClick={() => loadAlerts(selectedState)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
          >
            🔄 Atualizar
          </button>
          <button
            onClick={() => setShowGoTo(!showGoTo)}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
          >
            📍 Ir Para
          </button>
        </div>

        {showGoTo && (
          <div className="bg-gray-50 p-4 rounded mb-4 border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <div>
                <label className="block text-sm font-semibold mb-1">Latitude</label>
                <input
                  type="number"
                  value={customLat}
                  onChange={(e) => setCustomLat(e.target.value)}
                  step="0.01"
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Longitude</label>
                <input
                  type="number"
                  value={customLon}
                  onChange={(e) => setCustomLon(e.target.value)}
                  step="0.01"
                  className="w-full px-3 py-2 border rounded"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  onClick={handleGoToLocation}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                  Ir
                </button>
                <button
                  onClick={() => setShowGoTo(false)}
                  className="flex-1 bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500 transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="h-96 bg-gray-200 rounded animate-pulse flex items-center justify-center">
            Carregando mapa...
          </div>
        ) : (
          <MapComponent latitude={location.latitude} longitude={location.longitude} alerts={alerts} />
        )}
      </div>

      {/* Alert List */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">📋 Lista de Alertas</h2>
        {alerts.length === 0 ? (
          <p className="text-gray-600">Nenhum alerta encontrado nesta região</p>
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
