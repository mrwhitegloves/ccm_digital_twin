// BoilerSimulationTab.jsx
import React, { useState, useEffect } from 'react';
import { Sliders, Cpu, Sparkles, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BoilerSimulationTab({ data, onSimulateChange }) {
  // Simulator input state
  const [boilerLoad, setBoilerLoad] = useState(195);
  const [steamPressure, setSteamPressure] = useState(9.5);
  const [steamTemp, setSteamTemp] = useState(540);
  const [feedWaterFlow, setFeedWaterFlow] = useState(205);
  const [fuelFlow, setFuelFlow] = useState(18.4);
  const [ambientTemp, setAmbientTemp] = useState(32);

  const [coalGrade, setCoalGrade] = useState('Grade A');
  const [boilerMode, setBoilerMode] = useState('Auto');
  const [fuelType, setFuelType] = useState('Bituminous Coal');
  const [shift, setShift] = useState('Shift A');

  // Calculated simulation outputs
  const [efficiency, setEfficiency] = useState(91.2);
  const [steamOutput, setSteamOutput] = useState(198.5);
  const [fuelSaving, setFuelSaving] = useState(2.1);
  const [leakRisk, setLeakRisk] = useState(0.3);
  const [tubeLifeImpact, setTubeLifeImpact] = useState(-4);
  const [safetyStatus, setSafetyStatus] = useState('Safe');

  // Trigger dynamic update to parent and 3D visualizer
  useEffect(() => {
    const calcEff = Number((91.5 - (steamTemp > 545 ? 1.5 : 0) + (boilerLoad > 200 ? 0.8 : 0)).toFixed(1));
    const calcOut = Number((boilerLoad * 0.99).toFixed(1));
    const calcRisk = Number((0.2 + (steamPressure > 11 ? 1.8 : 0) + (steamTemp > 550 ? 2.5 : 0)).toFixed(1));
    const isSafe = steamPressure <= 11.5 && steamTemp <= 555;

    setEfficiency(calcEff);
    setSteamOutput(calcOut);
    setLeakRisk(calcRisk);
    setSafetyStatus(isSafe ? 'Safe' : 'Warning');

    onSimulateChange?.({
      steamGeneration: calcOut,
      superheatedSteamPressure: steamPressure,
      steamTemperature: steamTemp,
      feedWaterFlow,
      fuelConsumption: fuelFlow,
      waterTube: {
        metalTemp: steamTemp - 4,
        wallThickness: 18.8,
        expansion: 0.82,
        thermalStress: steamTemp > 548 ? 'Elevated' : 'Low'
      },
      furnace: {
        temperature: steamTemp + 620,
        oxygen: 3.2,
        flueGasTemp: 318,
        combustionEfficiency: calcEff
      }
    });
  }, [boilerLoad, steamPressure, steamTemp, feedWaterFlow, fuelFlow, ambientTemp]);

  const handleReset = () => {
    setBoilerLoad(195);
    setSteamPressure(9.5);
    setSteamTemp(540);
    setFeedWaterFlow(205);
    setFuelFlow(18.4);
    setAmbientTemp(32);
    setCoalGrade('Grade A');
    setBoilerMode('Auto');
  };

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel Overlay - Sliders & Inputs */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-cyan-900/30 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              What-if Simulation Controls
            </h4>
            <button
              onClick={handleReset}
              className="p-1 rounded hover:bg-cyan-950 text-cyan-400 transition-colors"
              title="Reset Parameters"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Sliders */}
          <div className="space-y-2.5 text-xs">
            {/* Boiler Load */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Boiler Load</span>
                <span className="font-mono text-cyan-300">{boilerLoad} TPH</span>
              </div>
              <input
                type="range"
                min="150"
                max="220"
                value={boilerLoad}
                onChange={(e) => setBoilerLoad(Number(e.target.value))}
                className="w-full accent-cyan-500 bg-secondary/60 h-1.5 rounded cursor-pointer"
              />
            </div>

            {/* Steam Pressure */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Steam Pressure</span>
                <span className="font-mono text-cyan-300">{steamPressure} MPa</span>
              </div>
              <input
                type="range"
                min="8.0"
                max="12.0"
                step="0.1"
                value={steamPressure}
                onChange={(e) => setSteamPressure(Number(e.target.value))}
                className="w-full accent-cyan-500 bg-secondary/60 h-1.5 rounded cursor-pointer"
              />
            </div>

            {/* Steam Temp */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Steam Temperature</span>
                <span className="font-mono text-orange-400">{steamTemp}°C</span>
              </div>
              <input
                type="range"
                min="500"
                max="560"
                value={steamTemp}
                onChange={(e) => setSteamTemp(Number(e.target.value))}
                className="w-full accent-orange-500 bg-secondary/60 h-1.5 rounded cursor-pointer"
              />
            </div>

            {/* Feed Water Flow */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-muted-foreground">Feed Water Flow</span>
                <span className="font-mono text-cyan-300">{feedWaterFlow} TPH</span>
              </div>
              <input
                type="range"
                min="180"
                max="230"
                value={feedWaterFlow}
                onChange={(e) => setFeedWaterFlow(Number(e.target.value))}
                className="w-full accent-cyan-500 bg-secondary/60 h-1.5 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Dropdowns */}
          <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-cyan-900/20">
            <div>
              <label className="text-[10px] text-muted-foreground block mb-1">Coal Grade</label>
              <select
                value={coalGrade}
                onChange={(e) => setCoalGrade(e.target.value)}
                className="w-full bg-secondary/60 border border-cyan-900/30 rounded p-1 text-[11px] text-foreground focus:outline-none"
              >
                <option value="Grade A">Grade A</option>
                <option value="Grade B">Grade B</option>
                <option value="Lignite">Lignite</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground block mb-1">Boiler Mode</label>
              <select
                value={boilerMode}
                onChange={(e) => setBoilerMode(e.target.value)}
                className="w-full bg-secondary/60 border border-cyan-900/30 rounded p-1 text-[11px] text-foreground focus:outline-none"
              >
                <option value="Auto">Auto</option>
                <option value="Manual">Manual</option>
                <option value="Eco">Eco Mode</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Spacer for 3D View */}
      <div className="flex-1 pointer-events-none" />

      {/* Right Panel Overlay - Predictions & AI Recommendations */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        {/* Simulation Output Predictions */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-cyan-900/30 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              Predicted Performance Outcomes
            </h4>
            <span
              className={cn(
                'text-[10px] px-2 py-0.5 rounded font-mono',
                safetyStatus === 'Safe' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
              )}
            >
              {safetyStatus}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Predicted Eff.</span>
              <span className="font-mono font-bold text-green-400 text-sm">{efficiency}%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Steam Output</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">{steamOutput} TPH</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Fuel Saving Est.</span>
              <span className="font-mono font-bold text-cyan-300">+{fuelSaving}%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Leakage Risk</span>
              <span className="font-mono font-bold text-yellow-400">{leakRisk}%</span>
            </div>
          </div>
        </div>

        {/* AI Recommendations List */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            AI Optimization Actions
          </h4>
          <div className="space-y-1.5 text-xs">
            <div className="p-2 rounded bg-secondary/30 border border-cyan-900/20 text-[11px] flex justify-between">
              <span className="text-foreground">Reduce Furnace Temp by 5°C</span>
              <span className="font-mono text-green-400">+0.4% Eff</span>
            </div>
            <div className="p-2 rounded bg-secondary/30 border border-cyan-900/20 text-[11px] flex justify-between">
              <span className="text-foreground">Increase Feed Water Flow</span>
              <span className="font-mono text-cyan-400">Stable Level</span>
            </div>
            <div className="p-2 rounded bg-secondary/30 border border-cyan-900/20 text-[11px] flex justify-between">
              <span className="text-foreground">Recommended Inspection</span>
              <span className="font-mono text-yellow-400">In 21 Days</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BoilerSimulationTab;
