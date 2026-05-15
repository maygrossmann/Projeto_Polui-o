'use client';

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import INPEService, { BurnAlert, DETERAlert, ClimateData, StatisticsByBiome } from '@/lib/inpeApi';

interface CachedStateData {
  fireAlerts: BurnAlert[];
  deterAlerts: DETERAlert[];
  climate: ClimateData | null;
  stats: StatisticsByBiome[];
  timestamp: number;
}

interface StateFilterContextType {
  selectedState: string;
  setSelectedState: (state: string) => void;
  stateData: CachedStateData | null;
  isLoading: boolean;
  loadStateData: (state: string) => Promise<void>;
  cache: Map<string, CachedStateData>;
  clearCache: () => void;
}

const StateFilterContext = createContext<StateFilterContextType | undefined>(undefined);

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos de cache

// Mover coordenadas para fora do componente para evitar recriação
const STATE_COORD_MAP: Record<string, [number, number]> = {
  'AC': [-9.97, -67.81],
  'AL': [-9.71, -35.73],
  'AP': [1.41, -51.77],
  'AM': [-3.47, -62.21],
  'BA': [-12.97, -38.51],
  'CE': [-3.73, -38.54],
  'DF': [-15.79, -47.88],
  'ES': [-19.75, -40.28],
  'GO': [-15.89, -49.50],
  'MA': [-2.55, -44.30],
  'MT': [-12.64, -55.42],
  'MS': [-19.01, -54.81],
  'MG': [-19.86, -43.93],
  'PA': [-5.53, -52.29],
  'PB': [-7.06, -35.52],
  'PR': [-25.42, -49.27],
  'PE': [-8.38, -35.43],
  'PI': [-7.71, -42.78],
  'RJ': [-22.46, -43.15],
  'RN': [-5.49, -36.27],
  'RS': [-29.69, -53.48],
  'RO': [-11.19, -60.94],
  'RR': [1.89, -61.22],
  'SC': [-27.34, -49.44],
  'SP': [-23.55, -46.63],
  'SE': [-10.51, -37.07],
  'TO': [-10.17, -48.26],
};

export function StateFilterProvider({ children }: { children: React.ReactNode }) {
  const [selectedState, setSelectedState] = useState<string>('SP');
  const [stateData, setStateData] = useState<CachedStateData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const initializedRef = useRef(false);

  // Usar useRef para cache para evitar loops infinitos nas dependências do useCallback
  const cacheRef = useRef(new Map<string, CachedStateData>());

  // Carregar estado salvo no localStorage ao montar
  useEffect(() => {
    const savedState = localStorage.getItem('selectedState') || 'SP';
    setSelectedState(savedState);
    initializedRef.current = true;
  }, []);

  // Carregar dados de um estado específico com cache
  const loadStateData = useCallback(async (state: string) => {
    // Salvar estado no localStorage
    localStorage.setItem('selectedState', state);

    // Verificar cache
    if (cacheRef.current.has(state)) {
      const cachedData = cacheRef.current.get(state)!;
      if (Date.now() - cachedData.timestamp < CACHE_DURATION) {
        console.log(`Using cached data for ${state}`);
        setStateData(cachedData);
        return;
      }
    }

    setIsLoading(true);

    try {
      let fireAlerts: BurnAlert[] = [];
      let deterAlerts: DETERAlert[] = [];
      let climate: ClimateData | null = null;
      let stats: StatisticsByBiome[] = [];

      if (state === 'BRASIL' || state === 'BR') {
        // Dados agregados do Brasil
        const defaultLat = -14.235;
        const defaultLon = -51.925;
        
        [fireAlerts, deterAlerts, stats, climate] = await Promise.all([
          INPEService.getFireAlerts(defaultLat, defaultLon, 1000, 7),
          INPEService.getDETERAlerts(defaultLat, defaultLon, 30),
          INPEService.getStatisticsByBiome(),
          INPEService.getClimateData(defaultLat, defaultLon),
        ]);
      } else {
        // Dados por estado específico
        const stateAlerts = await INPEService.getAlertsByState(state);
        fireAlerts = stateAlerts.fireAlerts;
        deterAlerts = stateAlerts.deterAlerts;
        
        // Obter dados climáticos usando coordenadas do estado
        const stateCoords = STATE_COORD_MAP[state] || [-14.235, -51.925];
        climate = await INPEService.getClimateData(stateCoords[0], stateCoords[1], state);
        
        // Obter estatísticas por bioma do estado específico
        stats = await INPEService.getStatisticsByBiome(state);
      }

      const newData: CachedStateData = {
        fireAlerts,
        deterAlerts,
        climate,
        stats,
        timestamp: Date.now(),
      };

      // Atualizar cache (mantém na memória de forma persistente)
      cacheRef.current.set(state, newData);
      setStateData(newData);
    } catch (error) {
      console.error('Error loading state data:', error);
      setStateData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Carregar dados quando selectedState muda (após inicialização)
  useEffect(() => {
    if (initializedRef.current) {
      loadStateData(selectedState);
    }
  }, [selectedState, loadStateData]);

  // Função para limpar o cache
  const clearCache = useCallback(() => {
    cacheRef.current.clear();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('selectedState');
    }
    setSelectedState('SP');
    setStateData(null);
  }, []);

  return (
    <StateFilterContext.Provider
      value={{
        selectedState,
        setSelectedState,
        stateData,
        isLoading,
        loadStateData,
        cache: cacheRef.current,
        clearCache,
      }}
    >
      {children}
    </StateFilterContext.Provider>
  );
}

export function useStateFilter() {
  const context = useContext(StateFilterContext);
  if (!context) {
    throw new Error('useStateFilter deve ser usado dentro de StateFilterProvider');
  }
  return context;
}
