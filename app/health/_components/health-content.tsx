'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import INPEService, { BurnAlert } from '@/lib/inpeApi';

interface HealthData {
  riskLevel: 'baixo' | 'médio' | 'alto' | 'crítico';
  airQuality: number;
  respiratoryRisk: string;
  affectedPopulation: number;
  diseases: string[];
  recommendations: string[];
  pollutants?: {
    region: string;
    latitude: number;
    longitude: number;
    CO: number;
    NO2: number;
    SO2: number;
    O3: number;
    PM25: number;
    PM10: number;
    timestamp: string;
    burnAlerts: number;
  }[];
}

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

// Mapeamento de estados e suas cidades
const statesCities: Record<string, { name: string; abbr: string; cities: Record<string, { name: string; lat: number; lon: number }> }> = {
  'SP': {
    name: 'São Paulo',
    abbr: 'SP',
    cities: {
      'sp-sao-paulo': { name: 'São Paulo', lat: -23.5, lon: -46.6 },
      'sp-ribeirao': { name: 'Ribeirão Preto', lat: -22.2, lon: -48.0 },
      'sp-araraquara': { name: 'Araraquara', lat: -21.8, lon: -49.6 },
    },
  },
  'RJ': {
    name: 'Rio de Janeiro',
    abbr: 'RJ',
    cities: {
      'rj-rio': { name: 'Rio de Janeiro', lat: -22.9, lon: -43.2 },
      'rj-niteroi': { name: 'Niterói', lat: -22.88, lon: -43.1 },
    },
  },
  'MG': {
    name: 'Minas Gerais',
    abbr: 'MG',
    cities: {
      'mg-belo': { name: 'Belo Horizonte', lat: -19.9, lon: -43.9 },
      'mg-governador': { name: 'Governador Valadares', lat: -18.85, lon: -41.95 },
      'mg-uberlandia': { name: 'Uberlândia', lat: -18.91, lon: -48.28 },
    },
  },
  'BA': {
    name: 'Bahia',
    abbr: 'BA',
    cities: {
      'ba-salvador': { name: 'Salvador', lat: -12.9, lon: -38.5 },
      'ba-feira': { name: 'Feira de Santana', lat: -12.27, lon: -38.96 },
    },
  },
  'PR': {
    name: 'Paraná',
    abbr: 'PR',
    cities: {
      'pr-curitiba': { name: 'Curitiba', lat: -25.4, lon: -49.3 },
      'pr-maringa': { name: 'Maringá', lat: -23.3, lon: -51.2 },
      'pr-londrina': { name: 'Londrina', lat: -23.31, lon: -51.16 },
    },
  },
  'RS': {
    name: 'Rio Grande do Sul',
    abbr: 'RS',
    cities: {
      'rs-porto': { name: 'Porto Alegre', lat: -29.7, lon: -55.5 },
      'rs-caxias': { name: 'Caxias do Sul', lat: -29.16, lon: -51.81 },
    },
  },
  'AM': {
    name: 'Amazonas',
    abbr: 'AM',
    cities: {
      'am-manaus': { name: 'Manaus', lat: -3.1, lon: -60.0 },
      'am-itacoatiara': { name: 'Itacoatiara', lat: -3.0, lon: -59.0 },
    },
  },
  'PA': {
    name: 'Pará',
    abbr: 'PA',
    cities: {
      'pa-belem': { name: 'Belém', lat: -5.5, lon: -55.5 },
      'pa-santarem': { name: 'Santarém', lat: -1.4, lon: -48.5 },
    },
  },
  'MT': {
    name: 'Mato Grosso',
    abbr: 'MT',
    cities: {
      'mt-cuiaba': { name: 'Cuiabá', lat: -12.6, lon: -55.4 },
      'mt-rondonopolis': { name: 'Rondonópolis', lat: -15.6, lon: -56.1 },
    },
  },
  'GO': {
    name: 'Goiás',
    abbr: 'GO',
    cities: {
      'go-goiania': { name: 'Goiânia', lat: -15.8, lon: -49.4 },
      'go-anapolis': { name: 'Anápolis', lat: -16.3, lon: -48.95 },
    },
  },
  'DF': {
    name: 'Distrito Federal',
    abbr: 'DF',
    cities: {
      'df-brasilia': { name: 'Brasília', lat: -15.78, lon: -47.88 },
    },
  },
  'CE': {
    name: 'Ceará',
    abbr: 'CE',
    cities: {
      'ce-fortaleza': { name: 'Fortaleza', lat: -5.5, lon: -38.5 },
      'ce-juazeiro': { name: 'Juazeiro do Norte', lat: -7.21, lon: -39.3 },
    },
  },
  'PE': {
    name: 'Pernambuco',
    abbr: 'PE',
    cities: {
      'pe-recife': { name: 'Recife', lat: -8.3, lon: -35.1 },
      'pe-caruaru': { name: 'Caruaru', lat: -8.28, lon: -35.97 },
    },
  },
  'MA': {
    name: 'Maranhão',
    abbr: 'MA',
    cities: {
      'ma-sao-luis': { name: 'São Luís', lat: -4.9, lon: -45.3 },
      'ma-imperatriz': { name: 'Imperatriz', lat: -3.0, lon: -44.3 },
    },
  },
  'RO': {
    name: 'Rondônia',
    abbr: 'RO',
    cities: {
      'ro-porto-velho': { name: 'Porto Velho', lat: -8.8, lon: -63.9 },
      'ro-jaru': { name: 'Jaru', lat: -8.0, lon: -64.0 },
    },
  },
  'AC': {
    name: 'Acre',
    abbr: 'AC',
    cities: {
      'ac-rio-branco': { name: 'Rio Branco', lat: -9.97, lon: -67.8 },
      'ac-cruzeiro': { name: 'Cruzeiro do Sul', lat: -8.5, lon: -72.5 },
    },
  },
};

const vulnerableGroups = [
  { icon: '👶', title: 'Crianças', desc: 'Sistemas respiratórios em desenvolvimento. Mais sensíveis à poluição.' },
  { icon: '👵', title: 'Idosos', desc: 'Capacidade pulmonar reduzida. Maior risco de complicações.' },
  { icon: '🏃', title: 'Asmáticos', desc: 'Poluição agrava sintomas. Risco aumentado de crises.' },
  { icon: '🤰', title: 'Grávidas', desc: 'Exposição afeta desenvolvimento fetal. Risco de prematuridade.' },
  { icon: '💼', title: 'Trabalhadores Rurais', desc: 'Exposição direta prolongada. Alto risco ocupacional.' },
];

const healthExplanations = [
  {
    icon: '1️⃣',
    title: 'Emissão de Partículas Finas',
    desc: 'As queimadas liberam PM2.5 (partículas com menos de 2,5 micrômetros), que penetram profundamente nos pulmões.',
  },
  {
    icon: '2️⃣',
    title: 'Gases Tóxicos',
    desc: 'Monóxido de carbono (CO), dióxido de nitrogênio (NO₂) e ozônio causam inflamação nas vias respiratórias.',
  },
  {
    icon: '3️⃣',
    title: 'Redução da Qualidade do Ar',
    desc: 'A fumaça reduz significativamente a visibilidade e concentração de oxigênio no ar.',
  },
  {
    icon: '4️⃣',
    title: 'Impacto em Longo Prazo',
    desc: 'Exposição prolongada aumenta risco de doenças cardiovasculares e respiratórias crônicas.',
  },
];

export default function HealthContent() {
  const searchParams = useSearchParams();
  const [fireAlerts, setFireAlerts] = useState<BurnAlert[]>([]);
  const [healthData, setHealthData] = useState<HealthData | null>(null);
  const [pollutants, setPollutants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedState, setSelectedState] = useState('SP');
  const [selectedCity, setSelectedCity] = useState('sp-sao-paulo');
  const [customLat, setCustomLat] = useState('');
  const [customLon, setCustomLon] = useState('');
  const [useCustomCoordinates, setUseCustomCoordinates] = useState(false);

  useEffect(() => {
    const state = searchParams.get('state') || 'SP';
    setSelectedState(state);

    const firstCityKey = Object.keys(statesCities[state]?.cities || {})[0];
    if (firstCityKey) {
      setSelectedCity(firstCityKey);
      const cityData = statesCities[state].cities[firstCityKey];
      loadHealthDataByCoordinates(cityData.lat, cityData.lon, `${cityData.name}, ${state}`);
      return;
    }

    loadHealthData(state);
  }, [searchParams]);

  const loadHealthDataByCoordinates = async (latitude: number, longitude: number, cityName: string) => {
    setLoading(true);
    try {
      const alerts = await INPEService.getFireAlerts(latitude, longitude, 200, 30);
      setFireAlerts(alerts);

      const avgRiskLevel = alerts.length > 0 ? alerts.reduce((acc, alert) => acc + alert.riskLevel, 0) / alerts.length : 0;
      const airQuality = Math.min(avgRiskLevel * 2.5, 500);

      let riskLevel: 'baixo' | 'médio' | 'alto' | 'crítico' = 'baixo';
      if (airQuality > 350) riskLevel = 'crítico';
      else if (airQuality > 250) riskLevel = 'alto';
      else if (airQuality > 100) riskLevel = 'médio';

      const affectedPopulation = Math.round(alerts.length * 1000 + 5000);

      setHealthData({
        riskLevel,
        airQuality: Math.round(airQuality),
        respiratoryRisk: airQuality > 200 ? 'MUITO ALTO' : airQuality > 100 ? 'ALTO' : 'MODERADO',
        affectedPopulation,
        diseases: [
          '🫁 Asma e bronquite',
          '🤧 Rinite e sinusite',
          '👁️ Irritação nos olhos',
          '🫁 DPOC (Doença Pulmonar Obstrutiva Crônica)',
          '🏥 Pneumonia',
        ],
        recommendations: [
          '😷 Use máscaras N95 ou PFF2',
          '🏠 Mantenha ambientes fechados com ar filtrado',
          '💧 Aumente ingestão de água',
          '👵 Grupos sensíveis: idosos, crianças, grávidas, asmáticos',
          '📞 Procure médico se apresentar sintomas respiratórios',
          '🚫 Evite exercícios físicos ao ar livre',
        ],
      });

      // Calcular gases poluentes
      if (alerts.length > 0) {
        const pollutantData = await INPEService.calculatePollutantGases(alerts, cityName);
        setPollutants(pollutantData);
      } else {
        setPollutants([]);
      }
    } catch (error) {
      console.error('Error loading health data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadHealthData = async (state: string) => {
    setLoading(true);
    try {
      let alerts: BurnAlert[] = [];

      if (state === 'SP') {
        alerts = await INPEService.getFireAlerts(-23.5, -51.5, 200, 30);
      } else {
        const stateData = await INPEService.getAlertsByState(state);
        alerts = stateData.fireAlerts;
      }

      setFireAlerts(alerts);

      const avgRiskLevel = alerts.length > 0 ? alerts.reduce((acc, alert) => acc + alert.riskLevel, 0) / alerts.length : 0;
      const airQuality = Math.min(avgRiskLevel * 2.5, 500);

      let riskLevel: 'baixo' | 'médio' | 'alto' | 'crítico' = 'baixo';
      if (airQuality > 350) riskLevel = 'crítico';
      else if (airQuality > 250) riskLevel = 'alto';
      else if (airQuality > 100) riskLevel = 'médio';

      const affectedPopulation = Math.round(alerts.length * 1000 + 5000);

      setHealthData({
        riskLevel,
        airQuality: Math.round(airQuality),
        respiratoryRisk: airQuality > 200 ? 'MUITO ALTO' : airQuality > 100 ? 'ALTO' : 'MODERADO',
        affectedPopulation,
        diseases: [
          '🫁 Asma e bronquite',
          '🤧 Rinite e sinusite',
          '👁️ Irritação nos olhos',
          '🫁 DPOC (Doença Pulmonar Obstrutiva Crônica)',
          '🏥 Pneumonia',
        ],
        recommendations: [
          '😷 Use máscaras N95 ou PFF2',
          '🏠 Mantenha ambientes fechados com ar filtrado',
          '💧 Aumente ingestão de água',
          '👵 Grupos sensíveis: idosos, crianças, grávidas, asmáticos',
          '📞 Procure médico se apresentar sintomas respiratórios',
          '🚫 Evite exercícios físicos ao ar livre',
        ],
      });

      // Calcular gases poluentes
      if (alerts.length > 0) {
        const pollutantData = await INPEService.calculatePollutantGases(alerts, state);
        setPollutants(pollutantData);
      } else {
        setPollutants([]);
      }
    } catch (error) {
      console.error('Error loading health data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'crítico':
        return 'bg-red-900 text-white';
      case 'alto':
        return 'bg-red-600 text-white';
      case 'médio':
        return 'bg-orange-500 text-white';
      default:
        return 'bg-yellow-400 text-gray-900';
    }
  };

  const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newState = e.target.value;
    setSelectedState(newState);
    
    // Mudar cidade para a primeira do novo estado
    const firstCity = Object.keys(statesCities[newState]?.cities || {})[0];
    if (firstCity) {
      setSelectedCity(firstCity);
      const cityData = statesCities[newState].cities[firstCity];
      loadHealthDataByCoordinates(cityData.lat, cityData.lon, `${cityData.name}, ${newState}`);
    }
  };

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCity = e.target.value;
    setSelectedCity(newCity);
    setUseCustomCoordinates(false);
    
    const cityData = statesCities[selectedState]?.cities[newCity];
    if (cityData) {
      loadHealthDataByCoordinates(cityData.lat, cityData.lon, `${cityData.name}, ${selectedState}`);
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
    loadHealthDataByCoordinates(lat, lon, `Coordenadas: ${lat.toFixed(2)}°, ${lon.toFixed(2)}°`);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando dados de saúde...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-8 rounded-lg shadow-md mb-8">
        <h1 className="text-4xl font-bold mb-4">🏥 Impacto na Saúde</h1>
        <p className="text-lg opacity-90">Efeitos das queimadas na saúde da população</p>
      </div>

      {/* City Selector */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-bold mb-6">🗺️ Selecionar Localização</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Dropdown de estados */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Escolha um estado:</label>
            <select
              value={selectedState}
              onChange={handleStateChange}
              className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 text-gray-800 font-medium"
            >
              {Object.entries(statesCities).map(([key, state]) => (
                <option key={key} value={key}>
                  {state.name} ({state.abbr})
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-2">💡 Selecione um estado primeiro</p>
          </div>

          {/* Dropdown de cidades */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Escolha uma cidade:</label>
            <select
              value={selectedCity}
              onChange={handleCityChange}
              className="w-full p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600 text-gray-800 font-medium"
            >
              {Object.entries(statesCities[selectedState]?.cities || {}).map(([key, city]) => (
                <option key={key} value={key}>
                  {city.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-2">💡 Selecione uma cidade para ver dados de gases poluentes</p>
          </div>

          {/* Coordenadas personalizadas */}
          <div className="md:col-span-2 lg:col-span-1">
            <label className="block text-sm font-semibold text-gray-700 mb-2">Ou insira coordenadas personalizadas:</label>
            <div className="flex gap-2 mb-2">
              <input
                type="number"
                placeholder="Latitude (ex: -23.5)"
                value={customLat}
                onChange={(e) => setCustomLat(e.target.value)}
                step="0.01"
                className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
              <input
                type="number"
                placeholder="Longitude (ex: -46.6)"
                value={customLon}
                onChange={(e) => setCustomLon(e.target.value)}
                step="0.01"
                className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <button
              onClick={handleCustomCoordinates}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              🔍 Buscar
            </button>
            <p className="text-xs text-gray-500 mt-2">💡 Latitude: -33.74 a 5.24 | Longitude: -73.99 a -34.79</p>
          </div>
        </div>

        {useCustomCoordinates && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border-l-4 border-blue-600">
            <p className="text-sm text-blue-800">
              ✅ Visualizando dados para: <strong>Latitude {customLat}°, Longitude {customLon}°</strong>
            </p>
          </div>
        )}
      </div>

      {/* Risk Alert */}
      {healthData && (
        <div className={`p-8 rounded-lg shadow-md mb-8 ${getRiskColor(healthData.riskLevel)}`}>
          <p className="text-2xl font-bold mb-2">🚨 Nível de Risco: {healthData.riskLevel.toUpperCase()}</p>
          <p className="text-lg mb-1">Qualidade do ar: {healthData.airQuality} µg/m³ (PM2.5)</p>
          <p className="text-lg">Risco Respiratório: {healthData.respiratoryRisk}</p>
        </div>
      )}

      {/* Overview Stats */}
      {healthData && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">📊 Dados Estimados</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-600">
              <p className="text-gray-600 text-sm">População Afetada</p>
              <p className="text-3xl font-bold text-blue-600">~{(healthData.affectedPopulation / 1000).toFixed(0)}k</p>
              <p className="text-sm text-gray-500 mt-2">Pessoas próximas a focos</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-600">
              <p className="text-gray-600 text-sm">Queimadas Detectadas</p>
              <p className="text-3xl font-bold text-red-600">{fireAlerts.length}</p>
              <p className="text-sm text-gray-500 mt-2">Nos últimos 30 dias</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-yellow-600">
              <p className="text-gray-600 text-sm">Qualidade do Ar</p>
              <p className="text-3xl font-bold text-yellow-600">
                {healthData.airQuality > 250 ? '❌' : healthData.airQuality > 100 ? '⚠️' : '✓'}
              </p>
              <p className="text-sm text-gray-500 mt-2">{healthData.airQuality} µg/m³</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-600">
              <p className="text-gray-600 text-sm">Grupos de Risco</p>
              <p className="text-3xl font-bold text-purple-600">👨‍👩‍👧‍👦</p>
              <p className="text-sm text-gray-500 mt-2">Vulneráveis</p>
            </div>
          </div>
        </div>
      )}

      {/* How Wildfires Affect Health */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">🔥 Como as Queimadas Afetam a Saúde?</h2>
        <div className="space-y-4">
          {healthExplanations.map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-lg shadow-md flex gap-4">
              <div className="text-4xl flex-shrink-0">{item.icon}</div>
              <div>
                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                <p className="text-gray-700">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pollutant Gases */}
      {pollutants.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">⚠️ Gases Poluentes Liberados nas Queimadas</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {pollutants.map((pollutant, idx) => (
              <div key={idx} className="bg-gradient-to-br from-red-50 to-orange-50 p-6 rounded-lg shadow-md border-l-4 border-red-600">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="font-bold text-red-800 text-lg">{pollutant.region}</p>
                    <p className="text-xs text-gray-500 mt-1">🔥 {pollutant.burnAlerts} queimada(s) detectada(s)</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-white p-3 rounded-md">
                    <p className="text-xs text-gray-600 font-semibold">CO</p>
                    <p className="text-lg font-bold text-red-700">{pollutant.CO}</p>
                    <p className="text-xs text-gray-500">ppm</p>
                  </div>
                  <div className="bg-white p-3 rounded-md">
                    <p className="text-xs text-gray-600 font-semibold">NO₂</p>
                    <p className="text-lg font-bold text-orange-700">{pollutant.NO2}</p>
                    <p className="text-xs text-gray-500">ppb</p>
                  </div>
                  <div className="bg-white p-3 rounded-md">
                    <p className="text-xs text-gray-600 font-semibold">SO₂</p>
                    <p className="text-lg font-bold text-yellow-700">{pollutant.SO2}</p>
                    <p className="text-xs text-gray-500">ppb</p>
                  </div>
                  <div className="bg-white p-3 rounded-md">
                    <p className="text-xs text-gray-600 font-semibold">O₃</p>
                    <p className="text-lg font-bold text-purple-700">{pollutant.O3}</p>
                    <p className="text-xs text-gray-500">ppb</p>
                  </div>
                  <div className="bg-white p-3 rounded-md col-span-2">
                    <p className="text-xs text-gray-600 font-semibold">PM2.5</p>
                    <p className="text-lg font-bold text-red-700">{pollutant.PM25} µg/m³</p>
                  </div>
                  <div className="bg-white p-3 rounded-md col-span-2">
                    <p className="text-xs text-gray-600 font-semibold">PM10</p>
                    <p className="text-lg font-bold text-red-700">{pollutant.PM10} µg/m³</p>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-md text-xs">
                  <p className="text-gray-600 mb-2">
                    <strong>ℹ️ Impacto à Saúde:</strong>
                  </p>
                  <ul className="text-gray-700 space-y-1">
                    <li>• CO: Reduz oxigênio no sangue</li>
                    <li>• NO₂: Inflamação respiratória</li>
                    <li>• SO₂: Irritação das vias aéreas</li>
                    <li>• O₃: Dano pulmonar</li>
                    <li>• PM2.5/PM10: Penetram nos pulmões</li>
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-blue-50 p-6 rounded-lg border-l-4 border-blue-600">
            <p className="font-bold text-blue-800 mb-2">📊 O que significam esses valores?</p>
            <ul className="text-gray-700 space-y-2 text-sm">
              <li><strong>CO (ppm):</strong> Ideal &lt; 9 ppm | Valores altos causam tontura e confusão</li>
              <li><strong>NO₂ (ppb):</strong> Ideal &lt; 53 ppb | Valores altos aumentam asma e bronquite</li>
              <li><strong>SO₂ (ppb):</strong> Ideal &lt; 75 ppb | Valores altos prejudicam pulmões</li>
              <li><strong>O₃ (ppb):</strong> Ideal &lt; 70 ppb | Valores altos causam tosse e falta de ar</li>
              <li><strong>PM2.5 (µg/m³):</strong> Ideal &lt; 12 µg/m³ | OMS recomenda &lt; 15</li>
              <li><strong>PM10 (µg/m³):</strong> Ideal &lt; 54 µg/m³ | OMS recomenda &lt; 45</li>
            </ul>
          </div>
        </div>
      )}

      {/* Associated Diseases */}
      {healthData && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">🤒 Doenças Associadas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {healthData.diseases.map((disease, idx) => (
              <div key={idx} className="bg-red-50 p-4 rounded-lg border-l-4 border-red-600">
                <p className="text-red-800 font-semibold">{disease}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vulnerable Groups */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">👥 Grupos Mais Vulneráveis</h2>
        <div className="space-y-4">
          {vulnerableGroups.map((group, idx) => (
            <div key={idx} className="bg-white p-6 rounded-lg shadow-md flex gap-4">
              <div className="text-4xl flex-shrink-0">{group.icon}</div>
              <div>
                <h3 className="text-lg font-bold mb-1">{group.title}</h3>
                <p className="text-gray-700">{group.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      {healthData && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">✅ Recomendações de Proteção</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {healthData.recommendations.map((rec, idx) => (
              <div key={idx} className="bg-green-50 p-4 rounded-lg border-l-4 border-green-600">
                <p className="text-green-800 font-semibold">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Environmental Impact */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">🌍 Impacto Ambiental</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-600">
            <p className="font-bold text-blue-800 mb-2">Mudanças Climáticas</p>
            <p className="text-gray-700">Queimadas liberam CO₂ e metano, acelerando aquecimento global</p>
          </div>
          <div className="bg-green-50 p-6 rounded-lg border-l-4 border-green-600">
            <p className="font-bold text-green-800 mb-2">Perda de Biodiversidade</p>
            <p className="text-gray-700">Destruição de habitats. Extinção de espécies. Desequilíbrio ecológico.</p>
          </div>
          <div className="bg-orange-50 p-6 rounded-lg border-l-4 border-orange-600">
            <p className="font-bold text-orange-800 mb-2">Ciclo da Água</p>
            <p className="text-gray-700">Redução de umidade do ar. Alteração de padrões de chuva.</p>
          </div>
          <div className="bg-purple-50 p-6 rounded-lg border-l-4 border-purple-600">
            <p className="font-bold text-purple-800 mb-2">Solo e Recursos</p>
            <p className="text-gray-700">Erosão acelerada. Perda de fertilidade. Contaminação de água.</p>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-8 rounded-lg shadow-md text-center">
        <h2 className="text-2xl font-bold mb-4">🌱 Juntos Pela Proteção Ambiental</h2>
        <p className="text-lg opacity-90 mb-4">
          O monitoramento em tempo real é essencial para proteger a saúde pública e o meio ambiente.
        </p>
        <p className="text-lg font-semibold">
          Reporte queimadas suspeitas através dos canais oficiais da INPE e autoridades ambientais.
        </p>
      </div>

      {/* Refresh Button */}
      <div className="text-center mt-8">
        <button
          onClick={() => loadHealthData(selectedState)}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          🔄 Atualizar Dados
        </button>
      </div>
    </div>
  );
}
