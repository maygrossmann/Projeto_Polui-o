'use client';

import { BurnAlert, DETERAlert } from '@/lib/inpeApi';

type AlertType = (BurnAlert & { type: 'fire' }) | (DETERAlert & { type: 'deforestation' });

interface AlertCardProps {
  alert: AlertType;
}

export default function AlertCard({ alert }: AlertCardProps) {
  const isFire = alert.type === 'fire';
  const fire = alert as BurnAlert;
  const defor = alert as DETERAlert;

  return (
    <div className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
      <div className="flex items-start gap-3 xs:gap-4 flex-col xs:flex-row">
        <div className="text-2xl xs:text-3xl md:text-4xl flex-shrink-0">{isFire ? '🔥' : '🌳'}</div>
        <div className="flex-1 w-full">
          <h4 className="font-bold text-base xs:text-lg md:text-xl mb-2 md:mb-3">
            {isFire ? 'Foco de Queimada' : 'Desmatamento'}
          </h4>
          <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 xs:gap-3 text-xs xs:text-sm md:text-base text-gray-600">
            <div>
              <span className="font-semibold">Data:</span>{' '}
              {new Date(alert.detectionDate).toLocaleDateString('pt-BR')}
            </div>
            <div>
              <span className="font-semibold">Hora:</span>{' '}
              {new Date(alert.detectionDate).toLocaleTimeString('pt-BR')}
            </div>
            <div>
              <span className="font-semibold">Latitude:</span> {alert.latitude.toFixed(4)}
            </div>
            <div>
              <span className="font-semibold">Longitude:</span> {alert.longitude.toFixed(4)}
            </div>

            {isFire && (
              <>
                <div>
                  <span className="font-semibold">Risco:</span>{' '}
                  <span
                    className={
                      fire.riskLevel > 75
                        ? 'text-red-600 font-bold'
                        : fire.riskLevel > 60
                        ? 'text-orange-600 font-bold'
                        : 'text-yellow-600 font-bold'
                    }
                  >
                    {fire.riskLevel}%
                  </span>
                </div>
                <div>
                  <span className="font-semibold">Confiança:</span> {fire.confidence}%
                </div>
                <div>
                  <span className="font-semibold">Satélite:</span> {fire.satellite}
                </div>
                <div>
                  <span className="font-semibold">Área:</span> {fire.area} ha
                </div>
              </>
            )}

            {!isFire && (
              <>
                <div>
                  <span className="font-semibold">Área:</span> {defor.area} ha
                </div>
                <div>
                  <span className="font-semibold">Estado:</span> {defor.state}
                </div>
                <div className="col-span-1 xs:col-span-2">
                  <span className="font-semibold">Município:</span> {defor.municipality}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
