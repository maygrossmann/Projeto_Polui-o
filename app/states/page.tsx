'use client';

import { useState } from 'react';
import { useStateFilter } from '@/contexts/StateFilterContext';
import { BurnAlert, DETERAlert } from '@/lib/inpeApi';

const BRAZILIAN_STATES = [
  { code: 'AC', name: 'Acre' },
  { code: 'AL', name: 'Alagoas' },
  { code: 'AP', name: 'Amapá' },
  { code: 'AM', name: 'Amazonas' },
  { code: 'BA', name: 'Bahia' },
  { code: 'CE', name: 'Ceará' },
  { code: 'DF', name: 'Distrito Federal' },
  { code: 'ES', name: 'Espírito Santo' },
  { code: 'GO', name: 'Goiás' },
  { code: 'MA', name: 'Maranhão' },
  { code: 'MT', name: 'Mato Grosso' },
  { code: 'MS', name: 'Mato Grosso do Sul' },
  { code: 'MG', name: 'Minas Gerais' },
  { code: 'PA', name: 'Pará' },
  { code: 'PB', name: 'Paraíba' },
  { code: 'PR', name: 'Paraná' },
  { code: 'PE', name: 'Pernambuco' },
  { code: 'PI', name: 'Piauí' },
  { code: 'RJ', name: 'Rio de Janeiro' },
  { code: 'RN', name: 'Rio Grande do Norte' },
  { code: 'RS', name: 'Rio Grande do Sul' },
  { code: 'RO', name: 'Rondônia' },
  { code: 'RR', name: 'Roraima' },
  { code: 'SC', name: 'Santa Catarina' },
  { code: 'SP', name: 'São Paulo' },
  { code: 'SE', name: 'Sergipe' },
  { code: 'TO', name: 'Tocantins' },
];

export default function StatesPage() {
  const { selectedState, stateData, isLoading, loadStateData } = useStateFilter();
  const [localSelectedState, setLocalSelectedState] = useState(selectedState || 'SP');

  const handleStateSelect = (state: string) => {
    setLocalSelectedState(state);
    loadStateData(state);
  };

  // Usar state local para exibição ou state do contexto
  const displayState = stateData ? selectedState : localSelectedState;
  const fireAlerts = stateData?.fireAlerts || [];
  const deterAlerts = stateData?.deterAlerts || [];
  
  const selectedStateInfo = BRAZILIAN_STATES.find(s => s.code === displayState);
  const totalAlerts = fireAlerts.length + deterAlerts.length;
  const highRiskFires = fireAlerts.filter(a => a.riskLevel >= 80).length;
  const affectedArea = deterAlerts.reduce((sum, a) => sum + a.area, 0);

  return (
    <>
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-4 xs:p-6 md:p-8 rounded-lg shadow-md mb-4 xs:mb-6 md:mb-8">
        <h1 className="text-2xl xs:text-3xl md:text-4xl font-bold mb-2 xs:mb-3 md:mb-4">🗺️ Dados por Estado</h1>
        <p className="text-xs xs:text-sm md:text-base opacity-90">Monitore alertas de queimadas e desmatamento em cada estado brasileiro</p>
      </div>

      {/* State Selector */}
      <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md mb-4 xs:mb-6 md:mb-8">
        <label className="block text-sm xs:text-base md:text-lg font-bold mb-2 xs:mb-3 md:mb-4">Selecione um estado:</label>
        <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-1 xs:gap-2">
          {BRAZILIAN_STATES.map(state => (
            <button
              key={state.code}
              onClick={() => handleStateSelect(state.code)}
              className={`py-2 xs:py-3 px-1 xs:px-2 rounded text-xs xs:text-sm md:text-base font-semibold transition ${
                displayState === state.code
                  ? 'bg-green-600 text-white shadow-lg'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {state.code}
            </button>
          ))}
        </div>
      </div>

      {/* State Info */}
      {selectedStateInfo && (
        <div className="mb-4 xs:mb-6 md:mb-8">
          <h2 className="text-xl xs:text-2xl md:text-3xl font-bold mb-2 xs:mb-3 md:mb-4">📍 {selectedStateInfo.name}</h2>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="text-center py-8 xs:py-12 md:py-16">
          <div className="animate-spin rounded-full h-10 xs:h-12 md:h-16 w-10 xs:w-12 md:w-16 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-3 xs:mt-4 md:mt-6 text-xs xs:text-sm md:text-base text-gray-600">Carregando dados do estado...</p>
        </div>
      )}

      {/* Statistics Cards */}
      {!isLoading && stateData && (
        <>
          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-2 xs:gap-3 md:gap-4 mb-4 xs:mb-6 md:mb-8">
            <div className="bg-red-50 border-l-4 border-red-600 p-3 xs:p-4 md:p-6 rounded-lg">
              <p className="text-gray-600 text-xs xs:text-sm">Queimadas Detectadas</p>
              <p className="text-2xl xs:text-3xl md:text-4xl font-bold text-red-600 mt-1">{fireAlerts.length}</p>
              <p className="text-xs xs:text-sm text-red-500 mt-1 xs:mt-2">{highRiskFires} em risco alto</p>
            </div>
            <div className="bg-blue-50 border-l-4 border-blue-600 p-3 xs:p-4 md:p-6 rounded-lg">
              <p className="text-gray-600 text-xs xs:text-sm">Desmatamento Detectado</p>
              <p className="text-2xl xs:text-3xl md:text-4xl font-bold text-blue-600 mt-1">{deterAlerts.length}</p>
              <p className="text-xs xs:text-sm text-blue-500 mt-1 xs:mt-2">{totalAlerts} total</p>
            </div>
            <div className="bg-orange-50 border-l-4 border-orange-600 p-3 xs:p-4 md:p-6 rounded-lg">
              <p className="text-gray-600 text-xs xs:text-sm">Área Afetada</p>
              <p className="text-2xl xs:text-3xl md:text-4xl font-bold text-orange-600 mt-1">{(affectedArea / 1000).toFixed(1)}k</p>
              <p className="text-xs xs:text-sm text-orange-500 mt-1 xs:mt-2">hectares</p>
            </div>
            <div className="bg-green-50 border-l-4 border-green-600 p-3 xs:p-4 md:p-6 rounded-lg">
              <p className="text-gray-600 text-xs xs:text-sm">Risco Médio</p>
              <p className="text-2xl xs:text-3xl md:text-4xl font-bold text-green-600 mt-1">{fireAlerts.length > 0 ? Math.round(fireAlerts.reduce((sum, a) => sum + a.riskLevel, 0) / fireAlerts.length) : 0}%</p>
              <p className="text-xs xs:text-sm text-green-500 mt-1 xs:mt-2">nas queimadas</p>
            </div>
          </div>

          {/* Fire Alerts */}
          {fireAlerts.length > 0 && (
            <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md mb-4 xs:mb-6 md:mb-8">
              <h3 className="text-lg xs:text-xl md:text-2xl font-bold mb-2 xs:mb-3 md:mb-4">🔥 Queimadas Detectadas</h3>
              <div className="space-y-2 xs:space-y-3 md:space-y-4">
                {fireAlerts.map((alert, idx) => (
                  <div key={idx} className="bg-red-50 p-2 xs:p-3 md:p-4 rounded-lg border-l-4 border-red-600">
                    <div className="flex flex-col xs:flex-row justify-between items-start gap-1 xs:gap-2">
                      <div className="flex-1 text-xs xs:text-sm md:text-base">
                        <p className="font-bold text-red-800">
                          Risco: {alert.riskLevel}% | Confiança: {alert.confidence}%
                        </p>
                        <p className="text-gray-600 mt-0.5 xs:mt-1">
                          📍 {alert.latitude.toFixed(2)}, {alert.longitude.toFixed(2)}
                        </p>
                        <p className="text-gray-600">
                          🛰️ Satélite: {alert.satellite}
                        </p>
                      </div>
                      <div className="text-right text-xs xs:text-sm text-gray-500 flex-shrink-0">
                        {new Date(alert.detectionDate).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DETER Alerts */}
          {deterAlerts.length > 0 && (
            <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md mb-4 xs:mb-6 md:mb-8">
              <h3 className="text-lg xs:text-xl md:text-2xl font-bold mb-2 xs:mb-3 md:mb-4">🌳 Desmatamento Detectado</h3>
              <div className="space-y-2 xs:space-y-3 md:space-y-4">
                {deterAlerts.map((alert, idx) => (
                  <div key={idx} className="bg-blue-50 p-2 xs:p-3 md:p-4 rounded-lg border-l-4 border-blue-600">
                    <div className="flex flex-col xs:flex-row justify-between items-start gap-1 xs:gap-2">
                      <div className="flex-1 text-xs xs:text-sm md:text-base">
                        <p className="font-bold text-blue-800">
                          Área: {alert.area.toLocaleString()} hectares
                        </p>
                        <p className="text-gray-600 mt-0.5 xs:mt-1">
                          📍 {alert.latitude.toFixed(2)}, {alert.longitude.toFixed(2)}
                        </p>
                        <p className="text-gray-600">
                          🏘️ Município: {alert.municipality}
                        </p>
                      </div>
                      <div className="text-right text-xs xs:text-sm text-gray-500 flex-shrink-0">
                        {new Date(alert.detectionDate).toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No Alerts */}
          {totalAlerts === 0 && (
            <div className="bg-green-50 p-4 xs:p-6 md:p-8 rounded-lg text-center border-2 border-green-600">
              <p className="text-xl xs:text-2xl md:text-3xl font-bold text-green-700">✅ Sem Alertas</p>
              <p className="text-xs xs:text-sm md:text-base text-gray-600 mt-1 xs:mt-2 md:mt-3">Nenhum alerta de queimada ou desmatamento detectado neste estado.</p>
            </div>
          )}

          {/* Comparison */}
          <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md mt-4 xs:mt-6 md:mt-8">
            <h3 className="text-lg xs:text-xl md:text-2xl font-bold mb-2 xs:mb-3 md:mb-4">📊 Comparação com Brasil</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 xs:gap-3 md:gap-4">
              <div className="p-2 xs:p-3 md:p-4 bg-gray-50 rounded-lg">
                <p className="font-bold text-gray-700 text-xs xs:text-sm md:text-base mb-1 xs:mb-2">Queimadas em {selectedStateInfo?.name}</p>
                <div className="bg-red-200 rounded-full h-6 xs:h-7 md:h-8 flex items-center justify-center" style={{ width: `${Math.min(fireAlerts.length * 5, 100)}%` }}>
                  <span className="text-red-800 font-bold text-xs xs:text-sm">{fireAlerts.length}</span>
                </div>
              </div>
              <div className="p-2 xs:p-3 md:p-4 bg-gray-50 rounded-lg">
                <p className="font-bold text-gray-700 text-xs xs:text-sm md:text-base mb-1 xs:mb-2">Desmatamento em {selectedStateInfo?.name}</p>
                <div className="bg-blue-200 rounded-full h-6 xs:h-7 md:h-8 flex items-center justify-center" style={{ width: `${Math.min(deterAlerts.length * 10, 100)}%` }}>
                  <span className="text-blue-800 font-bold text-xs xs:text-sm">{deterAlerts.length}</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Refresh Button */}
      <div className="text-center mt-6 xs:mt-8 md:mt-10">
        <button
          onClick={() => loadStateData(displayState)}
          className="bg-green-600 text-white px-4 xs:px-6 md:px-8 py-2 xs:py-3 md:py-3 text-sm xs:text-base md:text-lg rounded-lg font-semibold hover:bg-green-700 transition"
        >
          🔄 Atualizar Dados
        </button>
      </div>
    </>
  );
}
