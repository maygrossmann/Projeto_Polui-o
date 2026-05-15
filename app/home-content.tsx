'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { BiomeRiskChart, BiomeAreaChart, StatisticsGrid } from '@/components/ChartComponents';
import AlertCard from '@/components/AlertCard';
import { useStateFilter } from '@/contexts/StateFilterContext';

export default function HomeContent() {
  const { selectedState, stateData, isLoading } = useStateFilter();

  if (isLoading) {
    return (
      <div className="text-center py-8 xs:py-12 md:py-16">
        <div className="animate-spin rounded-full h-10 xs:h-12 md:h-16 w-10 xs:w-12 md:w-16 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-3 xs:mt-4 md:mt-6 text-xs xs:text-sm md:text-base text-gray-600">Carregando dados...</p>
      </div>
    );
  }

  // Usar dados padrão se não existirem
  const fireAlerts = stateData?.fireAlerts || [];
  const deterAlerts = stateData?.deterAlerts || [];
  const climate = stateData?.climate || {
    temperature: 0,
    humidity: 0,
    precipitation: 0,
    windSpeed: 0,
    date: new Date().toISOString(),
    location: selectedState,
  };
  const stats = stateData?.stats || [];
  
  const highRiskAlerts = fireAlerts.filter((a) => a.riskLevel >= 80).length;
  const totalAlerts = fireAlerts.length + deterAlerts.length;

  // Determinar a descrição baseada no estado selecionado
  const getDescription = () => {
    if (selectedState === 'BRASIL') {
      return 'Acompanhe alertas em tempo real de desmatamento, queimadas e dados climáticos de todo o Brasil';
    }
    return `Acompanhe alertas em tempo real de desmatamento e queimadas em ${selectedState}`;
  };

  return (
    <div className="w-full">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 xs:p-6 md:p-8 rounded-lg shadow-md mb-4 xs:mb-6 md:mb-8">
        <h1 className="text-2xl xs:text-3xl md:text-4xl font-bold mb-2 xs:mb-3 md:mb-4">🌍 Monitoramento Ambiental</h1>
        <p className="text-xs xs:text-sm md:text-base opacity-90">
          {getDescription()}
        </p>
      </div>

      {/* Climate Data */}
      <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-2 xs:gap-3 md:gap-4 mb-4 xs:mb-6 md:mb-8">
        <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md">
          <div className="text-2xl xs:text-3xl md:text-4xl mb-1 xs:mb-2">🌡️</div>
          <p className="text-gray-600 text-xs xs:text-sm">Temperatura</p>
          <p className="text-xl xs:text-2xl md:text-3xl font-bold text-blue-600 mt-1">{climate.temperature}°C</p>
        </div>
        <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md">
          <div className="text-2xl xs:text-3xl md:text-4xl mb-1 xs:mb-2">💧</div>
          <p className="text-gray-600 text-xs xs:text-sm">Umidade</p>
          <p className="text-xl xs:text-2xl md:text-3xl font-bold text-blue-600 mt-1">{climate.humidity}%</p>
        </div>
        <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md">
          <div className="text-2xl xs:text-3xl md:text-4xl mb-1 xs:mb-2">🌧️</div>
          <p className="text-gray-600 text-xs xs:text-sm">Precipitação</p>
          <p className="text-xl xs:text-2xl md:text-3xl font-bold text-blue-600 mt-1">{climate.precipitation}mm</p>
        </div>
        <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md">
          <div className="text-2xl xs:text-3xl md:text-4xl mb-1 xs:mb-2">💨</div>
          <p className="text-gray-600 text-xs xs:text-sm">Vento</p>
          <p className="text-xl xs:text-2xl md:text-3xl font-bold text-blue-600 mt-1">{climate.windSpeed}km/h</p>
        </div>
      </div>

      {/* Alerts Summary */}
      <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 gap-2 xs:gap-3 md:gap-4 mb-4 xs:mb-6 md:mb-8">
        <div className="bg-red-50 border-l-4 border-red-600 p-3 xs:p-4 md:p-6 rounded-lg">
          <p className="text-gray-600 text-xs xs:text-sm">Queimadas Detectadas</p>
          <p className="text-2xl xs:text-3xl md:text-4xl font-bold text-red-600 mt-1">{fireAlerts.length}</p>
          <p className="text-xs xs:text-sm text-red-500 mt-1 xs:mt-2">{highRiskAlerts} em risco alto</p>
        </div>
        <div className="bg-blue-50 border-l-4 border-blue-600 p-3 xs:p-4 md:p-6 rounded-lg">
          <p className="text-gray-600 text-xs xs:text-sm">Desmatamento Detectado</p>
          <p className="text-2xl xs:text-3xl md:text-4xl font-bold text-blue-600 mt-1">{deterAlerts.length}</p>
          <p className="text-xs xs:text-sm text-blue-500 mt-1 xs:mt-2">{totalAlerts} total</p>
        </div>
        <div className="bg-green-50 border-l-4 border-green-600 p-3 xs:p-4 md:p-6 rounded-lg">
          <p className="text-gray-600 text-xs xs:text-sm">Risco Médio</p>
          <p className="text-2xl xs:text-3xl md:text-4xl font-bold text-green-600 mt-1">
            {fireAlerts.length > 0
              ? Math.round(fireAlerts.reduce((sum, a) => sum + a.riskLevel, 0) / fireAlerts.length)
              : 0}%
          </p>
        </div>
      </div>

      {/* Latest Alerts */}
      <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md mb-4 xs:mb-6 md:mb-8">
        <h2 className="text-lg xs:text-xl md:text-2xl font-bold mb-2 xs:mb-3 md:mb-4">🚨 Alertas Recentes ({totalAlerts})</h2>
        {totalAlerts === 0 ? (
          <div className="text-center py-6 xs:py-8 md:py-10">
            <p className="text-xs xs:text-sm md:text-base text-gray-600">Nenhum alerta detectado neste período</p>
          </div>
        ) : (
          <div className="space-y-2 xs:space-y-3 md:space-y-4">
            {[...fireAlerts, ...deterAlerts]
              .sort((a, b) => new Date(b.detectionDate).getTime() - new Date(a.detectionDate).getTime())
              .slice(0, 20)
              .map((alert) => (
              <AlertCard key={alert.id} alert={alert as any} />
            ))}
            {totalAlerts > 20 && (
              <Link href="/explore">
                <button className="w-full mt-2 xs:mt-3 md:mt-4 bg-blue-600 text-white py-2 xs:py-2.5 md:py-3 text-xs xs:text-sm md:text-base rounded-lg hover:bg-blue-700 transition font-semibold">
                  Ver todos os alertas →
                </button>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Statistics by Biome */}
      {stats && stats.length > 0 && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 xs:gap-4 md:gap-6 mb-4 xs:mb-6 md:mb-8">
            <div className="bg-white rounded-lg shadow-md p-3 xs:p-4 md:p-6 h-[450px] xs:h-[500px] md:h-[550px] flex flex-col">
              <BiomeRiskChart stats={stats} />
            </div>
            <div className="bg-white rounded-lg shadow-md p-3 xs:p-4 md:p-6 h-[450px] xs:h-[500px] md:h-[550px] flex flex-col">
              <BiomeAreaChart stats={stats} />
            </div>
          </div>
          <div className="mb-4 xs:mb-6 md:mb-8">
            <h2 className="text-lg xs:text-xl md:text-2xl font-bold mb-2 xs:mb-3 md:mb-4">📊 Estatísticas por Bioma</h2>
            <StatisticsGrid stats={stats} />
          </div>
        </>
      )}

      {/* Quick Links */}
      <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 gap-2 xs:gap-3 md:gap-4">
        <Link href="/explore">
          <button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md hover:shadow-lg transition text-xs xs:text-sm md:text-base font-semibold">
            🔍 Explorar Alertas
          </button>
        </Link>
        <Link href="/map">
          <button className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md hover:shadow-lg transition text-xs xs:text-sm md:text-base font-semibold">
            🗺️ Ver no Mapa
          </button>
        </Link>
        <Link href="/health">
          <button className="w-full bg-gradient-to-r from-orange-600 to-orange-700 text-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md hover:shadow-lg transition text-xs xs:text-sm md:text-base font-semibold">
            💚 Saúde Ambiental
          </button>
        </Link>
      </div>
    </div>
  );
}
