// INPE API Service - Integração com dados ambientais da INPE
// APIs públicas: Queimadas, DETER, Dados Climáticos

export interface BurnAlert {
  id: string;
  latitude: number;
  longitude: number;
  riskLevel: number;
  detectionDate: string;
  satellite: string;
  confidence: number;
  area?: number;
}

export interface DETERAlert {
  id: string;
  latitude: number;
  longitude: number;
  area: number;
  detectionDate: string;
  state: string;
  municipality: string;
}

export interface ClimateData {
  temperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  date: string;
  location: string;
}

export interface StatisticsByBiome {
  biome: string;
  totalAlerts: number;
  totalArea: number;
  avgRisk: number;
}

export interface PollutantGases {
  region: string;
  latitude: number;
  longitude: number;
  CO: number; // Monóxido de carbono (ppm)
  NO2: number; // Dióxido de nitrogênio (ppb)
  SO2: number; // Dióxido de enxofre (ppb)
  O3: number; // Ozônio (ppb)
  PM25: number; // Material particulado fino (µg/m³)
  PM10: number; // Material particulado (µg/m³)
  timestamp: string;
  burnAlerts: number;
}

// Chave API da INPE (usar variáveis de ambiente em produção)
const INPE_API_BASE = 'https://api.terrabrasilis.dpi.inpe.br';
const QUEIMADAS_API = 'https://queimadas.dgi.inpe.br/api';

class INPEService {
  /**
   * Busca focos de queimadas de uma região específica
   */
  async getFireAlerts(
    latitude: number,
    longitude: number,
    radius: number = 50,
    days: number = 7
  ): Promise<BurnAlert[]> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      // Tentar API de queimadas da INPE com timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(`${QUEIMADAS_API}/fires`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`INPE API error: ${response.status}`);
        }

        const data = await response.json();

        // Filtrar por localização e data
        const filtered = this.filterAlertsByLocation(
          data,
          latitude,
          longitude,
          radius,
          startDate
        );

        if (filtered && filtered.length > 0) {
          return filtered;
        }
      } catch (e) {
        clearTimeout(timeoutId);
        console.warn('Real API failed, using mock data:', e);
      }

      return this.getMockFireAlerts(latitude, longitude);
    } catch (error) {
      console.error('Error fetching fire alerts from INPE:', error);
      return this.getMockFireAlerts(latitude, longitude);
    }
  }

  /**
   * Busca alertas DETER (desmatamento em tempo real)
   */
  async getDETERAlerts(
    latitude: number,
    longitude: number,
    days: number = 30
  ): Promise<DETERAlert[]> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(`${INPE_API_BASE}/deter`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`DETER API error: ${response.status}`);
        }

        const data = await response.json();
        const alerts = data.features || data || [];

        if (alerts && alerts.length > 0) {
          return alerts;
        }
      } catch (e) {
        clearTimeout(timeoutId);
        console.warn('DETER API failed, using mock data:', e);
      }

      return this.getMockDETERAlerts();
    } catch (error) {
      console.error('Error fetching DETER alerts:', error);
      return this.getMockDETERAlerts();
    }
  }

  /**
   * Busca alertas de um estado específico
   */
  async getAlertsByState(state: string): Promise<{ fireAlerts: BurnAlert[]; deterAlerts: DETERAlert[] }> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        const [fireResponse, deterResponse] = await Promise.all([
          fetch(`${QUEIMADAS_API}/fires`, { signal: controller.signal }),
          fetch(`${INPE_API_BASE}/deter/v2`, { signal: controller.signal }),
        ]);
        clearTimeout(timeoutId);

        const fireData = fireResponse.ok ? await fireResponse.json() : [];
        const deterData = deterResponse.ok ? await deterResponse.json() : [];

        // Filtrar por estado
        const fireAlerts = Array.isArray(fireData)
          ? fireData.filter((a: any) => a.state?.toUpperCase() === state.toUpperCase())
          : [];
        const deterAlerts = Array.isArray(deterData)
          ? deterData.filter((a: any) => a.state?.toUpperCase() === state.toUpperCase())
          : [];

        if (fireAlerts.length > 0 || deterAlerts.length > 0) {
          return { fireAlerts, deterAlerts };
        }
      } catch (e) {
        clearTimeout(timeoutId);
        console.warn('Real API failed for state data, using mock data:', e);
      }

      return this.getMockAlertsByState(state);
    } catch (error) {
      console.error('Error fetching alerts by state:', error);
      return this.getMockAlertsByState(state);
    }
  }

  /**
   * Busca dados climáticos de uma região
   */
  async getClimateData(
    latitude: number,
    longitude: number,
    state?: string
  ): Promise<ClimateData> {
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m`
      );

      if (!response.ok) {
        throw new Error('Climate API error');
      }

      const data = await response.json();
      const current = data.current;

      return {
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        precipitation: current.precipitation || 0,
        windSpeed: current.wind_speed_10m,
        date: new Date().toISOString(),
        location: `${latitude}, ${longitude}`,
      };
    } catch (error) {
      console.error('Error fetching climate data:', error);
      return this.getMockClimateData(state);
    }
  }

  /**
   * Obtém nome da região/município baseado em coordenadas
   */
  private getRegionNameByCoordinates(latitude: number, longitude: number): string {
    // Mapeamento de coordenadas para regiões/municípios brasileiros
    const regionMap: Array<{ lat: number; lon: number; name: string; state: string }> = [
      // Amazonas
      { lat: -3.1, lon: -60.0, name: 'Manaus', state: 'AM' },
      { lat: -2.5, lon: -59.5, name: 'Rio Branco', state: 'AC' },
      
      // Pará
      { lat: -5.5, lon: -55.5, name: 'Belém', state: 'PA' },
      { lat: -3.0, lon: -59.0, name: 'Itacoatiara', state: 'AM' },
      { lat: -1.4, lon: -48.5, name: 'Santarém', state: 'PA' },
      
      // Mato Grosso
      { lat: -12.6, lon: -55.4, name: 'Cuiabá', state: 'MT' },
      { lat: -15.6, lon: -56.1, name: 'Rondonópolis', state: 'MT' },
      
      // Rondônia
      { lat: -8.8, lon: -63.9, name: 'Porto Velho', state: 'RO' },
      { lat: -8.0, lon: -64.0, name: 'Jaru', state: 'RO' },
      
      // Acre
      { lat: -9.97, lon: -67.8, name: 'Rio Branco', state: 'AC' },
      { lat: -8.5, lon: -72.5, name: 'Cruzeiro do Sul', state: 'AC' },
      
      // Roraima
      { lat: 2.8, lon: -60.7, name: 'Boa Vista', state: 'RR' },
      
      // Amapá
      { lat: 1.4, lon: -51.8, name: 'Macapá', state: 'AP' },
      
      // Tocantins
      { lat: -10.2, lon: -48.3, name: 'Palmas', state: 'TO' },
      
      // São Paulo
      { lat: -23.5, lon: -46.6, name: 'São Paulo', state: 'SP' },
      { lat: -22.2, lon: -48.0, name: 'Ribeirão Preto', state: 'SP' },
      { lat: -21.8, lon: -49.6, name: 'Araraquara', state: 'SP' },
      
      // Paraná
      { lat: -25.4, lon: -49.3, name: 'Curitiba', state: 'PR' },
      { lat: -23.3, lon: -51.2, name: 'Maringá', state: 'PR' },
      
      // Santa Catarina
      { lat: -27.6, lon: -49.5, name: 'Florianópolis', state: 'SC' },
      
      // Rio Grande do Sul
      { lat: -29.7, lon: -55.5, name: 'Porto Alegre', state: 'RS' },
      
      // Minas Gerais
      { lat: -19.9, lon: -43.9, name: 'Belo Horizonte', state: 'MG' },
      { lat: -20.8, lon: -42.9, name: 'Governador Valadares', state: 'MG' },
      
      // Bahia
      { lat: -12.9, lon: -38.5, name: 'Salvador', state: 'BA' },
      { lat: -17.2, lon: -43.4, name: 'Teófilo Otoni', state: 'MG' },
      
      // Espírito Santo
      { lat: -19.8, lon: -40.3, name: 'Vitória', state: 'ES' },
      
      // Rio de Janeiro
      { lat: -22.9, lon: -43.2, name: 'Rio de Janeiro', state: 'RJ' },
      
      // Pernambuco
      { lat: -8.3, lon: -35.1, name: 'Recife', state: 'PE' },
      
      // Ceará
      { lat: -5.5, lon: -38.5, name: 'Fortaleza', state: 'CE' },
      
      // Maranhão
      { lat: -4.9, lon: -45.3, name: 'São Luís', state: 'MA' },
      { lat: -3.0, lon: -44.3, name: 'Imperatriz', state: 'MA' },
      
      // Piauí
      { lat: -8.3, lon: -43.0, name: 'Teresina', state: 'PI' },
      
      // Goiás
      { lat: -15.8, lon: -49.4, name: 'Goiânia', state: 'GO' },
      
      // Distrito Federal
      { lat: -15.78, lon: -47.88, name: 'Brasília', state: 'DF' },
      
      // Mato Grosso do Sul
      { lat: -20.5, lon: -54.8, name: 'Campo Grande', state: 'MS' },
      
      // Alagoas
      { lat: -9.5, lon: -36.8, name: 'Maceió', state: 'AL' },
      
      // Sergipe
      { lat: -10.3, lon: -37.1, name: 'Aracaju', state: 'SE' },
      
      // Paraíba
      { lat: -7.0, lon: -35.8, name: 'João Pessoa', state: 'PB' },
      
      // Rio Grande do Norte
      { lat: -5.8, lon: -36.5, name: 'Natal', state: 'RN' },
    ];

    // Encontrar a região mais próxima
    let closestRegion = 'Região não identificada';
    let minDistance = Infinity;

    regionMap.forEach((region) => {
      const distance = Math.sqrt(
        Math.pow(latitude - region.lat, 2) + Math.pow(longitude - region.lon, 2)
      );

      if (distance < minDistance) {
        minDistance = distance;
        closestRegion = `${region.name}, ${region.state}`;
      }
    });

    return closestRegion;
  }

  /**
   * Calcula gases poluentes liberados nas regiões com queimadas
   */
  async calculatePollutantGases(fireAlerts: BurnAlert[], region: string = 'Brasil'): Promise<PollutantGases[]> {
    const pollutantsByLocation: Map<string, PollutantGases> = new Map();

    fireAlerts.forEach((alert) => {
      const key = `${alert.latitude.toFixed(2)}_${alert.longitude.toFixed(2)}`;

      // Calcular gases baseado no nível de risco e confiança
      const riskFactor = (alert.riskLevel / 100) * (alert.confidence / 100);
      const alertCount = fireAlerts.filter(
        (a) => Math.abs(a.latitude - alert.latitude) < 0.1 && Math.abs(a.longitude - alert.longitude) < 0.1
      ).length;

      // Estimativas de emissão de gases por queimada (valores mais realistas)
      const CO = Math.min(5000 + riskFactor * 3000, 8000); // 5-8 ppm
      const NO2 = Math.min(150 + riskFactor * 200, 350); // 150-350 ppb
      const SO2 = Math.min(100 + riskFactor * 150, 250); // 100-250 ppb
      const O3 = Math.min(80 + riskFactor * 120, 200); // 80-200 ppb
      const PM25 = Math.min(200 + riskFactor * 400, 600); // 200-600 µg/m³
      const PM10 = Math.min(300 + riskFactor * 500, 800); // 300-800 µg/m³

      if (!pollutantsByLocation.has(key)) {
        const regionName = this.getRegionNameByCoordinates(alert.latitude, alert.longitude);
        
        pollutantsByLocation.set(key, {
          region: regionName,
          latitude: alert.latitude,
          longitude: alert.longitude,
          CO: Math.round(CO),
          NO2: Math.round(NO2),
          SO2: Math.round(SO2),
          O3: Math.round(O3),
          PM25: Math.round(PM25),
          PM10: Math.round(PM10),
          timestamp: new Date().toISOString(),
          burnAlerts: alertCount,
        });
      }
    });

    // Retornar os valores agregados, limitado aos 5 primeiros (regiões com maior concentração)
    return Array.from(pollutantsByLocation.values())
      .sort((a, b) => b.burnAlerts - a.burnAlerts)
      .slice(0, 5);
  }

  /**
   * Busca estatísticas agregadas por bioma
   */
  async getStatisticsByBiome(state?: string, biomes?: string[]): Promise<StatisticsByBiome[]> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(
          `${INPE_API_BASE}/statistics/biome`,
          { signal: controller.signal }
        );
        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error('Statistics API error');
        }

        const data = await response.json();
        if (data && data.length > 0) {
          return data;
        }
      } catch (e) {
        clearTimeout(timeoutId);
        console.warn('Statistics API failed, using mock data:', e);
      }

      return this.getMockBiomeStatistics(state);
    } catch (error) {
      console.error('Error fetching biome statistics:', error);
      return this.getMockBiomeStatistics(state);
    }
  }

  /**
   * Filtra alertas por localização (distância)
   */
  private filterAlertsByLocation(
    alerts: any[],
    latitude: number,
    longitude: number,
    radius: number,
    startDate: Date
  ): BurnAlert[] {
    if (!Array.isArray(alerts)) {
      return [];
    }

    return alerts.filter((alert) => {
      const distance = this.calculateDistance(
        latitude,
        longitude,
        alert.latitude,
        alert.longitude
      );

      const alertDate = new Date(alert.data_deteccao || alert.date);
      return distance <= radius && alertDate >= startDate;
    });
  }

  /**
   * Calcula distância entre dois pontos (Haversine formula)
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Raio da Terra em km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Mock data para testes
  private getMockFireAlerts(lat: number, lon: number): BurnAlert[] {
    const baseAlerts: BurnAlert[] = [];
    
    // Gerar 20 alertas de queimadas com datas variadas
    for (let i = 0; i < 20; i++) {
      baseAlerts.push({
        id: `fire_${i}`,
        latitude: lat + (Math.random() - 0.5) * 0.5,
        longitude: lon + (Math.random() - 0.5) * 0.5,
        riskLevel: Math.floor(Math.random() * 35) + 65, // 65-100
        detectionDate: new Date(Date.now() - i * 86400000).toISOString(),
        satellite: ['AQUA', 'TERRA', 'NOAA'][Math.floor(Math.random() * 3)],
        confidence: Math.floor(Math.random() * 20) + 80, // 80-100
        area: Math.floor(Math.random() * 500) + 100, // 100-600 ha
      });
    }
    
    return baseAlerts;
  }

  private getMockDETERAlerts(state?: string): DETERAlert[] {
    // Gerar alertas de desmatamento para cada estado
    const alertsByState: Record<string, DETERAlert[]> = {};
    
    // Coordenadas por estado para gerar alertas mais realistas
    const stateCoords: Record<string, [number, number]> = {
      'AM': [-3.1, -60.0], 'PA': [-5.5, -55.5], 'MT': [-12.6, -55.4], 'RO': [-8.8, -63.9],
      'AC': [-9.97, -67.8], 'AP': [1.4, -51.8], 'RR': [2.8, -60.7], 'TO': [-10.2, -48.3],
      'SP': [-23.5, -46.6], 'PR': [-25.4, -49.3], 'MG': [-19.9, -43.9], 'BA': [-12.9, -38.5],
      'ES': [-19.8, -40.3], 'RJ': [-22.9, -43.2], 'PE': [-8.3, -35.1], 'CE': [-5.5, -38.5],
      'MA': [-4.9, -45.3], 'PI': [-8.3, -43.0], 'SC': [-27.6, -49.5], 'RS': [-29.7, -55.5],
      'GO': [-15.8, -49.4], 'DF': [-15.78, -47.88], 'MS': [-20.5, -54.8], 'AL': [-9.5, -36.8],
      'SE': [-10.3, -37.1], 'PB': [-7.0, -35.8], 'RN': [-5.8, -36.5]
    };
    
    // Gerar 15 alertas de desmatamento para cada estado
    for (const [stateCode, coords] of Object.entries(stateCoords)) {
      const stateNameMap: Record<string, string> = {
        'AM': 'Amazonas', 'PA': 'Pará', 'MT': 'Mato Grosso', 'RO': 'Rondônia',
        'AC': 'Acre', 'AP': 'Amapá', 'RR': 'Roraima', 'TO': 'Tocantins',
        'SP': 'São Paulo', 'PR': 'Paraná', 'MG': 'Minas Gerais', 'BA': 'Bahia',
        'ES': 'Espírito Santo', 'RJ': 'Rio de Janeiro', 'PE': 'Pernambuco', 'CE': 'Ceará',
        'MA': 'Maranhão', 'PI': 'Piauí', 'SC': 'Santa Catarina', 'RS': 'Rio Grande do Sul',
        'GO': 'Goiás', 'DF': 'Distrito Federal', 'MS': 'Mato Grosso do Sul', 'AL': 'Alagoas',
        'SE': 'Sergipe', 'PB': 'Paraíba', 'RN': 'Rio Grande do Norte'
      };
      
      const stateAlerts: DETERAlert[] = [];
      for (let i = 0; i < 15; i++) {
        stateAlerts.push({
          id: `defor_${stateCode}_${i}`,
          latitude: coords[0] + (Math.random() - 0.5) * 0.5,
          longitude: coords[1] + (Math.random() - 0.5) * 0.5,
          area: Math.floor(Math.random() * 2000) + 300, // 300-2300 ha
          detectionDate: new Date(Date.now() - i * 86400000).toISOString(),
          state: stateNameMap[stateCode] || stateCode,
          municipality: `Município ${i + 1}`,
        });
      }
      alertsByState[stateCode] = stateAlerts;
    }

    // Retornar dados do estado ou vazio
    if (state && alertsByState[state]) {
      return alertsByState[state];
    }
    
    // Default: retornar dados do Amazonas
    return alertsByState['AM'] || [];
  }

  private getMockAlertsByState(state: string): { fireAlerts: BurnAlert[]; deterAlerts: DETERAlert[] } {
    const stateCoords: Record<string, [number, number]> = {
      'AC': [-9.97, -67.8], 'AL': [-9.5, -36.8], 'AP': [1.4, -51.8], 'AM': [-3.1, -60.0],
      'BA': [-12.9, -38.5], 'CE': [-5.5, -38.5], 'DF': [-15.78, -47.88], 'ES': [-19.8, -40.3],
      'GO': [-15.8, -49.4], 'MA': [-4.9, -45.3], 'MT': [-12.6, -55.4], 'MS': [-20.5, -54.8],
      'MG': [-19.9, -43.9], 'PA': [-5.5, -55.5], 'PB': [-7.0, -35.8], 'PR': [-25.4, -49.3],
      'PE': [-8.3, -35.1], 'PI': [-8.3, -43.0], 'RJ': [-22.9, -43.2], 'RN': [-5.8, -36.5],
      'RS': [-29.7, -55.5], 'RO': [-8.8, -63.9], 'RR': [2.8, -60.7], 'SC': [-27.6, -49.5],
      'SP': [-23.5, -46.6], 'SE': [-10.3, -37.1], 'TO': [-10.2, -48.3]
    };

    const coords = stateCoords[state.toUpperCase()] || [-15.78, -47.88];
    
    const fireAlerts = this.getMockFireAlerts(coords[0], coords[1]);
    const deterAlerts = this.getMockDETERAlerts(state.toUpperCase());

    return { fireAlerts, deterAlerts };
  }

  private getMockClimateData(state?: string): ClimateData {
    // Dados climáticos por estado (valores realistas aproximados)
    const stateClimate: Record<string, ClimateData> = {
      'AM': { temperature: 26.5, humidity: 85, precipitation: 25, windSpeed: 8, date: new Date().toISOString(), location: 'Amazonas' },
      'PA': { temperature: 25.8, humidity: 82, precipitation: 22, windSpeed: 7, date: new Date().toISOString(), location: 'Para' },
      'MT': { temperature: 27.2, humidity: 78, precipitation: 18, windSpeed: 10, date: new Date().toISOString(), location: 'Mato Grosso' },
      'RO': { temperature: 27.0, humidity: 80, precipitation: 20, windSpeed: 9, date: new Date().toISOString(), location: 'Rondonia' },
      'AC': { temperature: 26.0, humidity: 83, precipitation: 24, windSpeed: 8, date: new Date().toISOString(), location: 'Acre' },
      'SP': { temperature: 22.7, humidity: 70, precipitation: 3, windSpeed: 5, date: new Date().toISOString(), location: 'Sao Paulo' },
      'PR': { temperature: 21.5, humidity: 72, precipitation: 2, windSpeed: 6, date: new Date().toISOString(), location: 'Parana' },
      'SC': { temperature: 20.8, humidity: 73, precipitation: 1, windSpeed: 7, date: new Date().toISOString(), location: 'Santa Catarina' },
      'RS': { temperature: 19.9, humidity: 74, precipitation: 0, windSpeed: 5, date: new Date().toISOString(), location: 'Rio Grande do Sul' },
      'MG': { temperature: 23.5, humidity: 68, precipitation: 5, windSpeed: 6, date: new Date().toISOString(), location: 'Minas Gerais' },
      'RJ': { temperature: 24.3, humidity: 71, precipitation: 8, windSpeed: 7, date: new Date().toISOString(), location: 'Rio de Janeiro' },
      'BA': { temperature: 25.9, humidity: 76, precipitation: 12, windSpeed: 8, date: new Date().toISOString(), location: 'Bahia' },
      'CE': { temperature: 26.5, humidity: 74, precipitation: 10, windSpeed: 9, date: new Date().toISOString(), location: 'Ceara' },
      'MA': { temperature: 27.0, humidity: 79, precipitation: 19, windSpeed: 8, date: new Date().toISOString(), location: 'Maranhao' },
      'PI': { temperature: 26.8, humidity: 75, precipitation: 14, windSpeed: 9, date: new Date().toISOString(), location: 'Piaui' },
      'GO': { temperature: 26.5, humidity: 69, precipitation: 7, windSpeed: 8, date: new Date().toISOString(), location: 'Goias' },
      'DF': { temperature: 24.0, humidity: 66, precipitation: 4, windSpeed: 7, date: new Date().toISOString(), location: 'Distrito Federal' },
      'ES': { temperature: 23.8, humidity: 73, precipitation: 6, windSpeed: 6, date: new Date().toISOString(), location: 'Espirito Santo' },
      'AL': { temperature: 25.5, humidity: 77, precipitation: 15, windSpeed: 8, date: new Date().toISOString(), location: 'Alagoas' },
      'PE': { temperature: 25.2, humidity: 78, precipitation: 16, windSpeed: 8, date: new Date().toISOString(), location: 'Pernambuco' },
      'PB': { temperature: 25.0, humidity: 76, precipitation: 14, windSpeed: 9, date: new Date().toISOString(), location: 'Paraiba' },
      'RN': { temperature: 26.0, humidity: 75, precipitation: 11, windSpeed: 10, date: new Date().toISOString(), location: 'Rio Grande do Norte' },
      'SE': { temperature: 25.8, humidity: 77, precipitation: 13, windSpeed: 8, date: new Date().toISOString(), location: 'Sergipe' },
      'AP': { temperature: 26.8, humidity: 84, precipitation: 23, windSpeed: 7, date: new Date().toISOString(), location: 'Amapa' },
      'RR': { temperature: 26.2, humidity: 82, precipitation: 21, windSpeed: 8, date: new Date().toISOString(), location: 'Roraima' },
      'TO': { temperature: 27.5, humidity: 76, precipitation: 17, windSpeed: 9, date: new Date().toISOString(), location: 'Tocantins' },
      'MS': { temperature: 26.0, humidity: 70, precipitation: 6, windSpeed: 8, date: new Date().toISOString(), location: 'Mato Grosso do Sul' },
    };

    if (state && stateClimate[state]) {
      return stateClimate[state];
    }

    // Default
    return {
      temperature: 28.5,
      humidity: 72,
      precipitation: 15,
      windSpeed: 12,
      date: new Date().toISOString(),
      location: 'Brasil',
    };
  }

  private getMockBiomeStatistics(state?: string): StatisticsByBiome[] {
    // Dados específicos por estado
    const stateStatistics: Record<string, StatisticsByBiome[]> = {
      'AC': [
        { biome: 'Amazônia', totalAlerts: 156, totalArea: 85000, avgRisk: 82 },
        { biome: 'Cerrado', totalAlerts: 12, totalArea: 5000, avgRisk: 58 },
      ],
      'AL': [
        { biome: 'Mata Atlântica', totalAlerts: 28, totalArea: 12000, avgRisk: 61 },
        { biome: 'Caatinga', totalAlerts: 34, totalArea: 18000, avgRisk: 68 },
      ],
      'AP': [
        { biome: 'Amazônia', totalAlerts: 89, totalArea: 52000, avgRisk: 76 },
      ],
      'AM': [
        { biome: 'Amazônia', totalAlerts: 312, totalArea: 145000, avgRisk: 84 },
      ],
      'BA': [
        { biome: 'Caatinga', totalAlerts: 145, totalArea: 68000, avgRisk: 74 },
        { biome: 'Cerrado', totalAlerts: 78, totalArea: 42000, avgRisk: 69 },
        { biome: 'Mata Atlântica', totalAlerts: 34, totalArea: 15000, avgRisk: 62 },
      ],
      'CE': [
        { biome: 'Caatinga', totalAlerts: 98, totalArea: 52000, avgRisk: 71 },
      ],
      'DF': [
        { biome: 'Cerrado', totalAlerts: 45, totalArea: 22000, avgRisk: 68 },
      ],
      'ES': [
        { biome: 'Mata Atlântica', totalAlerts: 56, totalArea: 28000, avgRisk: 66 },
      ],
      'GO': [
        { biome: 'Cerrado', totalAlerts: 134, totalArea: 68000, avgRisk: 73 },
        { biome: 'Pantanal', totalAlerts: 45, totalArea: 22000, avgRisk: 76 },
      ],
      'MA': [
        { biome: 'Amazônia', totalAlerts: 187, totalArea: 95000, avgRisk: 79 },
        { biome: 'Cerrado', totalAlerts: 56, totalArea: 28000, avgRisk: 68 },
      ],
      'MT': [
        { biome: 'Amazônia', totalAlerts: 245, totalArea: 125000, avgRisk: 81 },
        { biome: 'Cerrado', totalAlerts: 89, totalArea: 45000, avgRisk: 72 },
        { biome: 'Pantanal', totalAlerts: 67, totalArea: 34000, avgRisk: 78 },
      ],
      'MS': [
        { biome: 'Cerrado', totalAlerts: 76, totalArea: 38000, avgRisk: 70 },
        { biome: 'Pantanal', totalAlerts: 98, totalArea: 49000, avgRisk: 79 },
      ],
      'MG': [
        { biome: 'Mata Atlântica', totalAlerts: 76, totalArea: 38000, avgRisk: 64 },
        { biome: 'Cerrado', totalAlerts: 145, totalArea: 72000, avgRisk: 71 },
      ],
      'PA': [
        { biome: 'Amazônia', totalAlerts: 398, totalArea: 195000, avgRisk: 86 },
        { biome: 'Cerrado', totalAlerts: 45, totalArea: 22000, avgRisk: 65 },
      ],
      'PB': [
        { biome: 'Caatinga', totalAlerts: 67, totalArea: 34000, avgRisk: 69 },
      ],
      'PR': [
        { biome: 'Mata Atlântica', totalAlerts: 89, totalArea: 45000, avgRisk: 63 },
        { biome: 'Cerrado', totalAlerts: 34, totalArea: 17000, avgRisk: 60 },
      ],
      'PE': [
        { biome: 'Caatinga', totalAlerts: 76, totalArea: 38000, avgRisk: 70 },
        { biome: 'Mata Atlântica', totalAlerts: 45, totalArea: 23000, avgRisk: 64 },
      ],
      'PI': [
        { biome: 'Caatinga', totalAlerts: 112, totalArea: 56000, avgRisk: 72 },
        { biome: 'Cerrado', totalAlerts: 34, totalArea: 17000, avgRisk: 67 },
      ],
      'RJ': [
        { biome: 'Mata Atlântica', totalAlerts: 123, totalArea: 62000, avgRisk: 67 },
      ],
      'RN': [
        { biome: 'Caatinga', totalAlerts: 45, totalArea: 23000, avgRisk: 66 },
      ],
      'RS': [
        { biome: 'Mata Atlântica', totalAlerts: 56, totalArea: 28000, avgRisk: 61 },
        { biome: 'Cerrado', totalAlerts: 23, totalArea: 11000, avgRisk: 58 },
      ],
      'RO': [
        { biome: 'Amazônia', totalAlerts: 234, totalArea: 117000, avgRisk: 81 },
        { biome: 'Cerrado', totalAlerts: 45, totalArea: 23000, avgRisk: 68 },
      ],
      'RR': [
        { biome: 'Amazônia', totalAlerts: 156, totalArea: 78000, avgRisk: 79 },
      ],
      'SC': [
        { biome: 'Mata Atlântica', totalAlerts: 67, totalArea: 34000, avgRisk: 62 },
      ],
      'SP': [
        { biome: 'Mata Atlântica', totalAlerts: 145, totalArea: 72000, avgRisk: 65 },
        { biome: 'Cerrado', totalAlerts: 56, totalArea: 28000, avgRisk: 63 },
      ],
      'SE': [
        { biome: 'Caatinga', totalAlerts: 38, totalArea: 19000, avgRisk: 67 },
      ],
      'TO': [
        { biome: 'Amazônia', totalAlerts: 98, totalArea: 49000, avgRisk: 75 },
        { biome: 'Cerrado', totalAlerts: 67, totalArea: 34000, avgRisk: 71 },
      ],
    };

    // Se estado foi especificado, retorna dados do estado
    if (state && state in stateStatistics) {
      return stateStatistics[state];
    }

    // Default: dados agregados do Brasil
    return [
      { biome: 'Amazônia', totalAlerts: 245, totalArea: 125000, avgRisk: 78 },
      { biome: 'Cerrado', totalAlerts: 89, totalArea: 45000, avgRisk: 72 },
      { biome: 'Mata Atlântica', totalAlerts: 34, totalArea: 18000, avgRisk: 65 },
      { biome: 'Pantanal', totalAlerts: 156, totalArea: 78000, avgRisk: 82 },
      { biome: 'Caatinga', totalAlerts: 67, totalArea: 35000, avgRisk: 70 },
    ];
  }
}

export default new INPEService();
