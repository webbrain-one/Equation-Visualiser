
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { PhysicsParams, CalculationResult } from './types';
import { 
  INITIAL_PARAMS, 
  STEFAN_BOLTZMANN_CONSTANT, 
  WIEN_CONSTANT, 
  TEMPERATURE_RANGE, 
  AREA_RANGE, 
  EMISSIVITY_RANGE 
} from './constants';
import { getStefanBoltzmannInsight } from './services/geminiService';
import Mermaid from './components/Mermaid';
import PowerChart from './components/PowerChart';

const App: React.FC = () => {
  const [params, setParams] = useState<PhysicsParams>(INITIAL_PARAMS);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingInsight, setLoadingInsight] = useState<boolean>(false);

  // Derived calculations
  const results = useMemo<CalculationResult>(() => {
    const totalPower = params.emissivity * STEFAN_BOLTZMANN_CONSTANT * params.area * Math.pow(params.temperature, 4);
    const peakWavelength = WIEN_CONSTANT / params.temperature;
    return {
      totalPower,
      peakWavelength,
      energyDensity: (4 * STEFAN_BOLTZMANN_CONSTANT * Math.pow(params.temperature, 4)) / (3e8) // Simplified
    };
  }, [params]);

  const handleParamChange = (key: keyof PhysicsParams, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const fetchInsight = useCallback(async () => {
    setLoadingInsight(true);
    const insight = await getStefanBoltzmannInsight(params);
    setAiInsight(insight);
    setLoadingInsight(false);
  }, [params]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchInsight();
    }, 1500); // Debounce AI requests
    return () => clearTimeout(timer);
  }, [fetchInsight]);

  // Dynamic Mermaid Diagram String
  const mermaidChart = useMemo(() => {
    const powerLabel = results.totalPower.toExponential(2);
    const tempLabel = params.temperature;
    const waveLabel = (results.peakWavelength * 1e9).toFixed(1);

    return `
graph TD
    subgraph Input_Energy ["Energy Source"]
        A[Thermal Input]
    end

    A --> B{Object Equilibrium}
    
    subgraph Object_State ["Thermodynamic State"]
        B --> C["T = ${tempLabel} K"]
        B --> D["Area = ${params.area} m²"]
        B --> E["&epsilon; = ${params.emissivity}"]
    end

    C & D & E --> F(("STEFAN-BOLTZMANN<br/>PROCESS"))
    
    subgraph Emission ["Radiant Flux Output"]
        F --> G["Total Power P = &epsilon;&sigma;AT&sup4;"]
        F --> H["Peak &lambda; = ${waveLabel} nm"]
        G --> I["${powerLabel} Watts"]
    end

    I --> J[Surrounding Absorption]

    style F fill:#6366f1,stroke:#818cf8,stroke-width:4px,color:#fff
    style G fill:#1e293b,stroke:#334155
    style I fill:#0f172a,stroke:#475569,stroke-width:2px,color:#fbbf24
    style C fill:#4c1d95,stroke:#7c3aed
    `;
  }, [params, results]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row p-4 gap-6 max-w-[1600px] mx-auto">
      
      {/* Sidebar: Controls */}
      <aside className="w-full md:w-80 space-y-6 flex-shrink-0">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">SB</div>
            <h1 className="text-xl font-bold text-white tracking-tight">PhysLab 2.0</h1>
          </div>

          <div className="space-y-8">
            {/* Temperature Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-400">Temperature (K)</label>
                <span className="text-sm font-mono text-indigo-400">{params.temperature}K</span>
              </div>
              <input 
                type="range" 
                min={TEMPERATURE_RANGE.min} 
                max={TEMPERATURE_RANGE.max} 
                value={params.temperature} 
                onChange={(e) => handleParamChange('temperature', parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                <span>50K</span>
                <span>6000K (Sun)</span>
              </div>
            </div>

            {/* Area Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-400">Surface Area (m²)</label>
                <span className="text-sm font-mono text-emerald-400">{params.area}m²</span>
              </div>
              <input 
                type="range" 
                min={AREA_RANGE.min} 
                max={AREA_RANGE.max} 
                step="0.1"
                value={params.area} 
                onChange={(e) => handleParamChange('area', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            {/* Emissivity Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-400">Emissivity (ε)</label>
                <span className="text-sm font-mono text-amber-400">{params.emissivity}</span>
              </div>
              <input 
                type="range" 
                min={EMISSIVITY_RANGE.min} 
                max={EMISSIVITY_RANGE.max} 
                step="0.01"
                value={params.emissivity} 
                onChange={(e) => handleParamChange('emissivity', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="bg-indigo-900/20 border border-indigo-500/30 p-5 rounded-2xl">
          <div className="flex items-center gap-2 mb-3">
             <div className="animate-pulse w-2 h-2 rounded-full bg-indigo-400"></div>
             <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-widest">Gemini Insight</h4>
          </div>
          {loadingInsight ? (
            <div className="space-y-2">
              <div className="h-3 bg-indigo-400/20 rounded animate-pulse w-full"></div>
              <div className="h-3 bg-indigo-400/20 rounded animate-pulse w-5/6"></div>
            </div>
          ) : (
            <p className="text-sm text-indigo-100 leading-relaxed italic">
              "{aiInsight}"
            </p>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 space-y-6">
        
        {/* Results Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Power Radiated</p>
            <p className="text-3xl font-bold text-white font-mono">{results.totalPower.toExponential(2)} <span className="text-lg text-slate-400 font-normal">W</span></p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-lg">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Peak Wavelength</p>
            <p className="text-3xl font-bold text-white font-mono">{(results.peakWavelength * 1e9).toFixed(0)} <span className="text-lg text-slate-400 font-normal">nm</span></p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-lg sm:col-span-2 lg:col-span-1">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Stefan-Boltzmann Constant</p>
            <p className="text-xl font-medium text-slate-300 font-mono">5.67e-8 <span className="text-sm text-slate-500 font-normal">W·m⁻²·K⁻⁴</span></p>
          </div>
        </div>

        {/* Diagram & Chart Section */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          
          {/* Mermaid Process Diagram */}
          <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-white">Dynamic Process Flow</h2>
              <span className="px-3 py-1 bg-slate-800 text-slate-400 text-[10px] font-mono rounded-full border border-slate-700">Mermaid.js Renderer</span>
            </div>
            <Mermaid chart={mermaidChart} />
            <div className="mt-4 p-4 bg-slate-950/50 rounded-lg border border-slate-800">
              <code className="text-[11px] text-slate-500 block leading-tight font-mono">
                // Process: Energy Input → T⁴ Transformation → Stefan Output<br/>
                // Current State: T={params.temperature}K, &epsilon;={params.emissivity}, Area={params.area}m²
              </code>
            </div>
          </div>

          {/* Secondary Visuals Column */}
          <div className="xl:col-span-5 space-y-6">
            {/* T^4 Chart */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-white mb-6">Radiative Distribution</h2>
              <PowerChart 
                currentTemp={params.temperature} 
                area={params.area} 
                emissivity={params.emissivity} 
              />
            </div>

            {/* Quick Facts / Info Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
               <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                 <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 10-2 0v1a1 1 0 102 0zM13 16v-1a1 1 0 10-2 0v1a1 1 0 102 0zM14.95 15.05a1 1 0 010-1.414l.707-.707a1 1 0 011.414 1.414l-.707.707a1 1 0 01-1.414 0zM6.536 13.636a1 1 0 010 1.414l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 0z"></path></svg>
                 Physics Brief
               </h3>
               <ul className="text-xs text-slate-400 space-y-3">
                 <li className="flex gap-2">
                   <span className="text-indigo-400 font-bold">•</span>
                   <span>A "Black Body" absorbs all incident radiation and reflects none.</span>
                 </li>
                 <li className="flex gap-2">
                   <span className="text-indigo-400 font-bold">•</span>
                   <span>Doubling Temperature increases Power by 16 times (2⁴).</span>
                 </li>
                 <li className="flex gap-2">
                   <span className="text-indigo-400 font-bold">•</span>
                   <span>Perfect black bodies have emissivity = 1. Real objects are &lt; 1.</span>
                 </li>
               </ul>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};

export default App;
