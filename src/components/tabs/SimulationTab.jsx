// SimulationTab.jsx
import React from 'react';
import { cn } from '@/lib/utils';
import { Play, RotateCcw, AlertTriangle, ShieldCheck, Thermometer, Zap, Droplet } from 'lucide-react';

export const SimulationTab = ({
  simSpeed,
  setSimSpeed,
  simFlow,
  setSimFlow,
  simPressure,
  setSimPressure,
  simTemp,
  setSimTemp,
  simGrade,
  setSimGrade,
  simResults
}) => {
  const resetSimulation = () => {
    setSimSpeed(2.65);
    setSimFlow(420);
    setSimPressure(3.8);
    setSimTemp(30);
    setSimGrade('IS2062');
  };

  const getRiskStatus = (crackProb) => {
    if (crackProb > 5.0) return { label: 'HIGH RISK', color: 'text-status-critical bg-status-critical/10 border-status-critical/30' };
    if (crackProb > 2.5) return { label: 'MODERATE RISK', color: 'text-status-warning bg-status-warning/10 border-status-warning/30' };
    return { label: 'LOW RISK', color: 'text-status-normal bg-status-normal/10 border-status-normal/30' };
  };

  const risk = getRiskStatus(simResults.crackProb);

  // Dynamic recommendation based on outputs
  const getSimRecommendation = () => {
    if (simResults.predictedTemp > 930) {
      return "DANGER: High breakout risk! Reduce casting speed immediately to 2.4 m/min or increase cooling flow rate above 440 LPM to lower slab temperature.";
    }
    if (simResults.crackProb > 4.5) {
      return "WARNING: High crack probability. Steel solidification rate is uneven. Adjust secondary cooling spray flow rate to balance cooling uniformity.";
    }
    if (simSpeed > 3.8) {
      return "ADVISORY: Speed is near maximum bounds. Guide roller thermal stress is elevated. Inspect guide bearing wear factors.";
    }
    return "SUCCESS: Simulation parameters are balanced. Operation is within safe and optimal metallurgical limits for Steels casting lines.";
  };

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel - Simulation Inputs */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        <div className="industrial-card">
          <div className="industrial-card-header flex items-center justify-between">
            <span>What-If Input Parameters</span>
            <button
              onClick={resetSimulation}
              className="p-1 rounded hover:bg-white/10 text-cyan-400 transition-colors"
              title="Reset Parameters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="p-3 space-y-4">
            {/* Slider 1: Casting Speed */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Casting Speed</span>
                <span className="font-mono text-cyan-400 font-bold">{simSpeed.toFixed(2)} m/min</span>
              </div>
              <input
                type="range"
                min="1.5"
                max="4.5"
                step="0.05"
                value={simSpeed}
                onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
                className="w-full h-1 bg-secondary rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[9px] text-muted-foreground/80">
                <span>1.5 Min</span>
                <span>4.5 Max</span>
              </div>
            </div>

            {/* Slider 2: Cooling Flow */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Cooling Flow Rate</span>
                <span className="font-mono text-cyan-400 font-bold">{simFlow} LPM</span>
              </div>
              <input
                type="range"
                min="300"
                max="500"
                step="5"
                value={simFlow}
                onChange={(e) => setSimFlow(parseInt(e.target.value))}
                className="w-full h-1 bg-secondary rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[9px] text-muted-foreground/80">
                <span>300 Min</span>
                <span>500 Max</span>
              </div>
            </div>

            {/* Slider 3: Water Pressure */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Cooling Water Pressure</span>
                <span className="font-mono text-cyan-400 font-bold">{simPressure.toFixed(1)} Bar</span>
              </div>
              <input
                type="range"
                min="2.0"
                max="6.0"
                step="0.1"
                value={simPressure}
                onChange={(e) => setSimPressure(parseFloat(e.target.value))}
                className="w-full h-1 bg-secondary rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[9px] text-muted-foreground/80">
                <span>2.0 Min</span>
                <span>6.0 Max</span>
              </div>
            </div>

            {/* Slider 4: Ambient Temp */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Ambient Temperature</span>
                <span className="font-mono text-cyan-400 font-bold">{simTemp}°C</span>
              </div>
              <input
                type="range"
                min="25"
                max="45"
                step="1"
                value={simTemp}
                onChange={(e) => setSimTemp(parseInt(e.target.value))}
                className="w-full h-1 bg-secondary rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[9px] text-muted-foreground/80">
                <span>25 Min</span>
                <span>45 Max</span>
              </div>
            </div>

            {/* Dropdown: Steel Grade */}
            <div className="space-y-1.5 pt-1">
              <label className="text-xs text-muted-foreground block">Target Steel Grade</label>
              <select
                value={simGrade}
                onChange={(e) => setSimGrade(e.target.value)}
                className="w-full bg-slate-900 border border-border/50 text-xs text-white rounded p-2 focus:border-cyan-500/50 outline-none"
              >
                <option value="IS2062">IS2062 E250 (Mild Carbon)</option>
                <option value="EN8">EN8 (Medium Carbon)</option>
                <option value="EN9">EN9 (High Carbon)</option>
                <option value="SS304">SS304 (Austenitic Stainless)</option>
                <option value="SS316">SS316 (Marine Stainless)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Spacer for 3D View */}
      <div className="flex-1 pointer-events-none" />

      {/* Right Panel - Simulation Predictive Outputs */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        {/* Risk Assessment Box */}
        <div className={cn("p-3 rounded border text-center font-bold text-sm", risk.color)}>
          <span className="text-[10px] text-muted-foreground uppercase block font-normal mb-0.5">Predicted Crack Risk</span>
          {risk.label} ({simResults.crackProb.toFixed(1)}%)
        </div>

        {/* Outputs list */}
        <div className="industrial-card">
          <div className="industrial-card-header">Predictive Model Results</div>
          <div className="p-3 space-y-3.5">
            {/* Predicted Slab Temperature */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-orange-500" />
                Slab Exit Temp
              </span>
              <span className={cn(
                "font-mono font-bold",
                simResults.predictedTemp > 930 ? "text-status-critical" :
                  simResults.predictedTemp > 900 ? "text-status-warning" : "text-status-normal"
              )}>
                {simResults.predictedTemp.toFixed(1)}°C
              </span>
            </div>

            {/* Energy Impact */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-yellow-500" />
                Energy Usage Dev
              </span>
              <span className={cn(
                "font-mono font-bold",
                simResults.energyInc > 0 ? "text-status-warning" : "text-status-normal"
              )}>
                +{simResults.energyInc.toFixed(1)}%
              </span>
            </div>

            {/* Water Usage Impact */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5 text-cyan-500" />
                Water Consumption
              </span>
              <span className="font-mono text-cyan-400 font-bold">
                {simResults.waterUsage >= 0 ? '+' : ''}{simResults.waterUsage}%
              </span>
            </div>

            {/* Roller Life Degradation */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Roller Life impact</span>
                <span className={cn(
                  "font-mono font-bold",
                  simResults.rollerLife < -15 ? "text-status-critical" : "text-status-normal"
                )}>
                  {simResults.rollerLife} Days
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className={cn(
                    "progress-fill",
                    simResults.rollerLife < -25 ? "bg-status-critical" :
                      simResults.rollerLife < -10 ? "bg-status-warning" : "bg-status-normal"
                  )}
                  style={{ width: `${Math.max(0, 100 + simResults.rollerLife)}%` }}
                />
              </div>
            </div>

            {/* Estimated Production Tonnage */}
            <div className="flex justify-between items-center text-xs border-t border-border/40 pt-2.5">
              <span className="text-muted-foreground font-semibold">Simulated Hourly Yield:</span>
              <span className="font-mono font-bold text-white text-sm">
                {simResults.production} Tons/hr
              </span>
            </div>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="industrial-card">
          <div className="industrial-card-header flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI Predictive Simulation Advice</span>
          </div>
          <div className="p-3 text-xs leading-relaxed text-muted-foreground">
            {getSimRecommendation()}
          </div>
        </div>
      </div>
    </div>
  );
};
