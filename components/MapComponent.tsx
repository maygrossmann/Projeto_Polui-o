'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { BurnAlert, DETERAlert } from '@/lib/inpeApi';

interface MapComponentProps {
  latitude: number;
  longitude: number;
  alerts: (BurnAlert & { type: 'fire' } | DETERAlert & { type: 'deforestation' })[];
  onAlertSelected?: (alert: any) => void;
}

export default function MapComponent({
  latitude,
  longitude,
  alerts,
  onAlertSelected,
}: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Inicializar mapa
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([latitude, longitude], 6);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current);
    } else {
      mapInstanceRef.current.setView([latitude, longitude], 6);
    }

    // Limpar marcadores antigos
    mapInstanceRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        mapInstanceRef.current?.removeLayer(layer);
      }
    });

    // Adicionar marcadores para queimadas
    alerts
      .filter((a) => a.type === 'fire')
      .forEach((alert) => {
        const fire = alert as BurnAlert & { type: 'fire' };
        let color = '#FFFF00'; // Amarelo
        if (fire.riskLevel >= 80) color = '#FF0000'; // Vermelho
        else if (fire.riskLevel >= 60) color = '#FF6600'; // Laranja

        const icon = L.divIcon({
          html: `
            <div style="
              background-color: ${color};
              width: 30px;
              height: 30px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 18px;
              border: 2px solid white;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            ">
              🔥
            </div>
          `,
          iconSize: [30, 30],
          className: 'fire-marker',
        });

        const marker = L.marker([fire.latitude, fire.longitude], { icon }).addTo(
          mapInstanceRef.current!
        );

        marker.bindPopup(`
          <div style="font-family: Arial; min-width: 250px;">
            <h3>🔥 Foco de Queimada</h3>
            <p><strong>Risco:</strong> ${fire.riskLevel}%</p>
            <p><strong>Confiança:</strong> ${fire.confidence}%</p>
            <p><strong>Satélite:</strong> ${fire.satellite}</p>
            <p><strong>Data:</strong> ${new Date(fire.detectionDate).toLocaleDateString('pt-BR')}</p>
            <p><strong>Área:</strong> ${fire.area} ha</p>
          </div>
        `);
      });

    // Adicionar marcadores para desmatamento
    alerts
      .filter((a) => a.type === 'deforestation')
      .forEach((alert) => {
        const defor = alert as DETERAlert & { type: 'deforestation' };

        const icon = L.divIcon({
          html: `
            <div style="
              background-color: #0066CC;
              width: 30px;
              height: 30px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 18px;
              border: 2px solid white;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            ">
              🌳
            </div>
          `,
          iconSize: [30, 30],
          className: 'deforestation-marker',
        });

        const marker = L.marker([defor.latitude, defor.longitude], { icon }).addTo(
          mapInstanceRef.current!
        );

        marker.bindPopup(`
          <div style="font-family: Arial; min-width: 250px;">
            <h3>🌳 Desmatamento</h3>
            <p><strong>Área:</strong> ${defor.area} ha</p>
            <p><strong>Estado:</strong> ${defor.state}</p>
            <p><strong>Município:</strong> ${defor.municipality}</p>
            <p><strong>Data:</strong> ${new Date(defor.detectionDate).toLocaleDateString('pt-BR')}</p>
          </div>
        `);
      });
  }, [alerts, latitude, longitude]);

  return (
    <div className="w-full h-48 xs:h-56 sm:h-64 md:h-96 lg:h-screen-2/3 rounded-lg overflow-hidden shadow-md">
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
