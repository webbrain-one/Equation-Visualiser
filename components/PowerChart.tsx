
import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { STEFAN_BOLTZMANN_CONSTANT } from '../constants';

interface PowerChartProps {
  currentTemp: number;
  area: number;
  emissivity: number;
}

const PowerChart: React.FC<PowerChartProps> = ({ currentTemp, area, emissivity }) => {
  const data = useMemo(() => {
    const points = [];
    const min = Math.max(0, currentTemp - 1000);
    const max = currentTemp + 1000;
    const step = (max - min) / 20;

    for (let t = min; t <= max; t += step) {
      const p = emissivity * STEFAN_BOLTZMANN_CONSTANT * area * Math.pow(t, 4);
      points.push({
        temperature: Math.round(t),
        power: parseFloat(p.toExponential(2)),
      });
    }
    return points;
  }, [currentTemp, area, emissivity]);

  return (
    <div className="h-64 w-full bg-slate-900/50 rounded-xl border border-slate-700/50 p-4">
      <h3 className="text-sm font-semibold text-slate-400 mb-2 flex justify-between items-center">
        <span>T⁴ Power Curve (W vs K)</span>
        <span className="text-[10px] uppercase tracking-wider bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">Logarithmic Scaling</span>
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis 
            dataKey="temperature" 
            stroke="#94a3b8" 
            fontSize={12} 
            tickFormatter={(val) => `${val}K`}
          />
          <YAxis 
            stroke="#94a3b8" 
            fontSize={10} 
            scale="auto"
            tickFormatter={(val) => val.toExponential(0)}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
            itemStyle={{ color: '#818cf8' }}
          />
          <Area type="monotone" dataKey="power" stroke="#6366f1" fillOpacity={1} fill="url(#colorPower)" />
          <ReferenceLine x={currentTemp} stroke="#f43f5e" label={{ value: 'Current', position: 'top', fill: '#f43f5e', fontSize: 10 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PowerChart;
