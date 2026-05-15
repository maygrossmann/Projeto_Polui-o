'use client';

import { useEffect, useState } from 'react';
import INPEService, { BurnAlert, DETERAlert, StatisticsByBiome } from '@/lib/inpeApi';
import { BiomeRiskChart, BiomeAreaChart, StatisticsGrid } from '@/components/ChartComponents';
import AlertCard from '@/components/AlertCard';
import { useStateFilter } from '@/contexts/StateFilterContext';

type MapAlert = (BurnAlert & { type: 'fire' }) | (DETERAlert & { type: 'deforestation' });

export default function ExploreContent() {
  const { selectedState, stateData, isLoading } = useStateFilter();
  const [stats, setStats] = useState<StatisticsByBiome[]>([]);
  const [alerts, setAlerts] = useState<MapAlert[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'fire' | 'deforestation'>('all');

  // Atualizar dados quando stateData mudar
  useEffect(() => {
    if (stateData) {
      setStats(stateData.stats || []);

      const allAlerts: MapAlert[] = [
        ...stateData.fireAlerts.map((a) => ({ ...a, type: 'fire' as const })),
        ...stateData.deterAlerts.map((a) => ({ ...a, type: 'deforestation' as const })),
      ]
        .sort(
          (a, b) =>
            new Date(b.detectionDate).getTime() -
            new Date(a.detectionDate).getTime()
        );

      setAlerts(allAlerts);
    }
  }, [stateData]);

  const getFilteredAlerts = () => {
    if (activeFilter === 'fire') {
      return alerts.filter((a) => a.type === 'fire');
    } else if (activeFilter === 'deforestation') {
      return alerts.filter((a) => a.type === 'deforestation');
    }
    return alerts;
  };

  // Calcular período de alertas
  const getAlertPeriod = () => {
    if (alerts.length === 0) return '';
    
    const fireAlerts = alerts.filter((a) => a.type === 'fire');
    if (fireAlerts.length === 0) return '';

    const dates = fireAlerts.map((a) => new Date(a.detectionDate).getTime());
    const newestDate = new Date(Math.max(...dates));
    const oldestDate = new Date(Math.min(...dates));

    const newestFormatted = newestDate.toLocaleDateString('pt-BR');
    const oldestFormatted = oldestDate.toLocaleDateString('pt-BR');

    return `${oldestFormatted} a ${newestFormatted}`;
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  const filteredAlerts = getFilteredAlerts();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-2">📊 Explorar Dados</h1>
      <p className="text-gray-600 mb-8">Análise detalhada de estatísticas ambientais por bioma</p>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <BiomeRiskChart stats={stats} />
        <BiomeAreaChart stats={stats} />
      </div>

      {/* Statistics Grid */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">📈 Estatísticas por Bioma</h2>
        <StatisticsGrid stats={stats} />
      </div>

      {/* Alerts Filter and List */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">🚨 Alertas Recentes ({alerts.length})</h2>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-2 rounded transition ${
              activeFilter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            Todos ({alerts.length})
          </button>
          <button
            onClick={() => setActiveFilter('fire')}
            className={`px-4 py-2 rounded transition ${
              activeFilter === 'fire'
                ? 'bg-red-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            🔥 Queimadas ({alerts.filter((a) => a.type === 'fire').length})
          </button>
          <button
            onClick={() => setActiveFilter('deforestation')}
            className={`px-4 py-2 rounded transition ${
              activeFilter === 'deforestation'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            🌳 Desmatamento ({alerts.filter((a) => a.type === 'deforestation').length})
          </button>
        </div>

        {/* Alerts List */}
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600">Nenhum alerta encontrado</p>
          </div>
        ) : (
          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            {filteredAlerts.map((alert, idx) => (
              <AlertCard key={idx} alert={alert} />
            ))}
          </div>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-lg shadow-md">
          <p className="text-sm opacity-90">Total de Queimadas</p>
          <p className="text-4xl font-bold">
            {stats.reduce((acc, s) => acc + s.totalAlerts, 0)}
          </p>
          <p className="text-xs opacity-90 mt-2">{getAlertPeriod()}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-md">
          <p className="text-sm opacity-90">Área Total Afetada</p>
          <p className="text-4xl font-bold">
            {Math.round(stats.reduce((acc, s) => acc + s.totalArea, 0) / 1000)}k ha
          </p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-md">
          <p className="text-sm opacity-90">Risco Médio Geral</p>
          <p className="text-4xl font-bold">
            {Math.round(stats.reduce((acc, s) => acc + s.avgRisk, 0) / stats.length)}%
          </p>
        </div>
      </div>
    </div>
  );
}
