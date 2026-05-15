'use client';

import { useEffect, useState } from 'react';
import { BurnAlert, DETERAlert } from '@/lib/inpeApi';
import { BiomeRiskChart, BiomeAreaChart, StatisticsGrid } from '@/components/ChartComponents';
import AlertCard from '@/components/AlertCard';
import { useStateFilter } from '@/contexts/StateFilterContext';

type MapAlert = (BurnAlert & { type: 'fire' }) | (DETERAlert & { type: 'deforestation' });

const ITEMS_PER_PAGE = 20;

export default function ExploreContent() {
  const { selectedState, stateData, isLoading } = useStateFilter();
  const [alerts, setAlerts] = useState<MapAlert[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'fire' | 'deforestation'>('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (stateData) {
      const { fireAlerts, deterAlerts } = stateData;
      
      const allAlerts: MapAlert[] = [
        ...fireAlerts.map((a) => ({ ...a, type: 'fire' as const })),
        ...deterAlerts.map((a) => ({ ...a, type: 'deforestation' as const })),
      ].sort(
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

  const filteredAlerts = getFilteredAlerts();
  const totalPages = Math.ceil(filteredAlerts.length / ITEMS_PER_PAGE);
  const paginatedAlerts = filteredAlerts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Resetar página ao trocar filtro
  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter]);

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

  const stats = stateData?.stats || [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-2">📊 Explorar Dados</h1>
      <p className="text-gray-600 mb-8">Alertas de queimadas e desmatamento em {selectedState}</p>

      {/* Charts Section */}
      {stats && stats.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md h-[450px] xs:h-[500px] md:h-[550px] flex flex-col">
            <BiomeRiskChart stats={stats} />
          </div>
          <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md h-[450px] xs:h-[500px] md:h-[550px] flex flex-col">
            <BiomeAreaChart stats={stats} />
          </div>
        </div>
      )}

      {/* Statistics Grid */}
      {stats && stats.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">📈 Estatísticas por Bioma</h2>
          <StatisticsGrid stats={stats} />
        </div>
      )}

      {/* Alerts Filter and List */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">🚨 Alertas Recentes</h2>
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
            <p className="text-gray-600">Nenhum alerta encontrado em {selectedState}</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              {paginatedAlerts.map((alert, idx) => (
                <AlertCard key={idx} alert={alert} />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-between mt-6 pt-6 border-t">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded transition ${
                  currentPage === 1
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                ← Anterior
              </button>

              <span className="text-gray-600">
                Página {currentPage} de {totalPages} ({filteredAlerts.length} alertas)
              </span>

              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded transition ${
                  currentPage === totalPages
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                Próxima →
              </button>
            </div>
          </>
        )}
      </div>

      {/* Summary Stats */}
      {alerts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-lg shadow-md">
            <p className="text-sm opacity-90">Total de Queimadas</p>
            <p className="text-4xl font-bold">
              {alerts.filter((a) => a.type === 'fire').length}
            </p>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-md">
            <p className="text-sm opacity-90">Total de Desmatamento</p>
            <p className="text-4xl font-bold">
              {alerts.filter((a) => a.type === 'deforestation').length}
            </p>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-lg shadow-md">
            <p className="text-sm opacity-90">Total de Alertas</p>
            <p className="text-4xl font-bold">
              {alerts.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
