'use client';

import { useStateFilter } from '@/contexts/StateFilterContext';

const FILTER_OPTIONS = [
  { code: 'BRASIL', name: 'Brasil (Completo)' },
];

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

interface StateFilterProps {
  isMobile?: boolean;
}

export default function StateFilter({ isMobile = false }: StateFilterProps) {
  const { selectedState, setSelectedState, loadStateData } = useStateFilter();

  const handleStateChange = (state: string) => {
    setSelectedState(state);
    loadStateData(state);
  };

  const allOptions = [...FILTER_OPTIONS, ...BRAZILIAN_STATES];
  const selectedOption = allOptions.find(s => s.code === selectedState);
  const displayName = selectedOption?.name || 'São Paulo';

  if (isMobile) {
    return (
      <div className="w-full">
        <label className="block text-xs font-semibold mb-2">📍 Filtro</label>
        <select
          value={selectedState}
          onChange={(e) => handleStateChange(e.target.value)}
          className="w-full px-3 py-2.5 rounded-lg bg-white text-blue-600 font-semibold border-2 border-blue-200 focus:outline-none focus:border-blue-400 text-sm"
        >
          {FILTER_OPTIONS.map(option => (
            <option key={option.code} value={option.code}>
              {option.name}
            </option>
          ))}
          <optgroup label="Estados">
            {BRAZILIAN_STATES.map(state => (
              <option key={state.code} value={state.code}>
                {state.code} - {state.name}
              </option>
            ))}
          </optgroup>
        </select>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 xs:gap-3 ml-auto">
      <span className="text-white font-semibold text-xs xs:text-sm">📍 {displayName}</span>
      <select
        value={selectedState}
        onChange={(e) => handleStateChange(e.target.value)}
        className="px-2 xs:px-3 py-2 text-xs xs:text-sm rounded-lg bg-white text-blue-600 font-semibold border-2 border-blue-200 focus:outline-none focus:border-blue-400"
      >
        {FILTER_OPTIONS.map(option => (
          <option key={option.code} value={option.code}>
            {option.name}
          </option>
        ))}
        <optgroup label="Estados">
          {BRAZILIAN_STATES.map(state => (
            <option key={state.code} value={state.code}>
              {state.code} - {state.name}
            </option>
          ))}
        </optgroup>
      </select>
    </div>
  );
}
