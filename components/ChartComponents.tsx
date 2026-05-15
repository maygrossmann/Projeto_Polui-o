'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { StatisticsByBiome } from '@/lib/inpeApi';

interface ChartComponentsProps {
  stats: StatisticsByBiome[];
}

const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];

export function BiomeRiskChart({ stats }: ChartComponentsProps) {
  const chartData = stats.map((s) => ({
    name: s.biome,
    risco: s.avgRisk,
    alertas: s.totalAlerts,
  }));

  return (
    <div className="w-full h-full flex flex-col">
      <h3 className="text-base xs:text-lg md:text-xl font-bold mb-3 xs:mb-4">📊 Risco por Bioma</h3>
      <div className="flex-1 w-full min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} height={100} tick={{ fontSize: 12 }} interval={0} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={{ fontSize: 12, backgroundColor: '#fff', border: '1px solid #ccc' }} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
            <Bar dataKey="risco" fill="#FF6B6B" name="Risco (%)" radius={[8, 8, 0, 0]} />
            <Bar dataKey="alertas" fill="#45B7D1" name="Alertas" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function BiomeAreaChart({ stats }: ChartComponentsProps) {
  const chartData = stats.map((s) => ({
    name: s.biome,
    area: Math.round(s.totalArea / 1000), // em mil hectares
  }));

  const renderLabel = (entry: any) => `${entry.name}: ${entry.area}k ha`;

  return (
    <div className="w-full h-full flex flex-col">
      <h3 className="text-base xs:text-lg md:text-xl font-bold mb-3 xs:mb-4">📈 Área Afetada por Bioma</h3>
      <div className="flex-1 w-full min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <PieChart margin={{ top: 10, right: 30, left: 30, bottom: 10 }}>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={true}
              label={renderLabel}
              outerRadius={80}
              innerRadius={20}
              fill="#8884d8"
              dataKey="area"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ fontSize: 12, backgroundColor: '#fff', border: '1px solid #ccc' }} formatter={(value) => `${value}k ha`} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function StatisticsGrid({ stats }: ChartComponentsProps) {
  return (
    <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 xs:gap-4 md:gap-6">
      {stats.map((stat) => (
        <div key={stat.biome} className="bg-white p-3 xs:p-4 md:p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <h4 className="font-bold text-sm xs:text-base md:text-lg mb-2 xs:mb-3 truncate">{stat.biome}</h4>
          <div className="space-y-1.5 xs:space-y-2">
            <div className="flex justify-between text-xs xs:text-sm">
              <span className="text-gray-600">Alertas:</span>
              <span className="font-bold text-blue-600">{stat.totalAlerts}</span>
            </div>
            <div className="flex justify-between text-xs xs:text-sm">
              <span className="text-gray-600">Risco Médio:</span>
              <span
                className={`font-bold ${
                  stat.avgRisk > 75 ? 'text-red-600' : stat.avgRisk > 60 ? 'text-orange-600' : 'text-yellow-600'
                }`}
              >
                {stat.avgRisk}%
              </span>
            </div>
            <div className="flex justify-between text-xs xs:text-sm">
              <span className="text-gray-600">Área (mil ha):</span>
              <span className="font-bold text-green-600">{Math.round(stat.totalArea / 1000)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
