// BoilerProcessQualityTab.jsx
import React from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Flame, Droplets, FlaskConical, BarChart3, TrendingUp, Sparkles } from 'lucide-react';
import { boilerParetoData } from '@/data/boilerMockData';

export function BoilerProcessQualityTab({ data, timeSeriesData }) {
  if (!data) return null;

  // Generate SPC data for steam pressure control limits
  const spcData = timeSeriesData ? timeSeriesData.slice(-15).map((d, i) => ({
    time: i + 1,
    pressure: d.superheatedSteamPressure || 9.46,
    target: 9.5,
    ucl: 9.8,
    lcl: 9.2
  })) : [];

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel Overlay */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        {/* Steam & Heat Transfer Parameters */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-cyan-900/30 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Steam & Heat Transfer
            </h4>
            <span className="text-[10px] text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 font-mono">
              98.8% Quality Score
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Steam Purity</span>
              <span className="font-mono font-bold text-green-400">{data.steamQuality?.purity}%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Steam Moisture</span>
              <span className="font-mono font-bold text-cyan-300">{data.steamQuality?.moisture}%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Heat Transfer Eff.</span>
              <span className="font-mono font-bold text-green-400">94.0%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Combustion Eff.</span>
              <span className="font-mono font-bold text-green-400">{data.furnace?.combustionEfficiency}%</span>
            </div>
          </div>
        </div>

        {/* Feed Water Chemistry */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <FlaskConical className="w-4 h-4 text-purple-400" />
            Water Chemistry & Purity
          </h4>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Feed Water pH</span>
              <span className="font-mono font-bold text-purple-300 text-sm">{data.chemistry?.pH}</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Conductivity</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">{data.chemistry?.conductivity} mS</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Dissolved Solids</span>
              <span className="font-mono font-bold text-green-400">{data.chemistry?.TDS}</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Silica Content</span>
              <span className="font-mono font-bold text-green-400">{data.chemistry?.silica}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Spacer for 3D View */}
      <div className="flex-1 pointer-events-none" />

      {/* Right Panel Overlay */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        {/* AI Quality Predictions */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            AI Quality Degradation Risks
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Scaling Risk</span>
              <span className="font-mono font-bold text-green-400">{data.quality?.scalingProb}%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Tube Corrosion</span>
              <span className="font-mono font-bold text-green-400">{data.quality?.tubeCorrosion}%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Steam Moisture Risk</span>
              <span className="font-mono font-bold text-cyan-300">{data.quality?.steamMoistureRisk}%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Radiative Heat Loss</span>
              <span className="font-mono font-bold text-yellow-400">{data.quality?.heatLoss}%</span>
            </div>
          </div>
        </div>

        {/* SPC Steam Pressure Control Chart */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between border-b border-cyan-900/30 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              Steam Pressure SPC Chart
            </h4>
            <span className="text-[10px] text-muted-foreground font-mono">Design: 9.5 MPa</span>
          </div>

          <div className="h-[120px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spcData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="time" stroke="#64748b" fontSize={9} tickLine={false} />
                <YAxis domain={[9.0, 10.0]} stroke="#64748b" fontSize={9} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '11px' }} />
                <Area type="monotone" dataKey="pressure" stroke="#00c8ff" fill="#00c8ff20" strokeWidth={1.5} />
                <Area type="monotone" dataKey="ucl" stroke="#ef4444" fill="none" strokeDasharray="3 3" />
                <Area type="monotone" dataKey="lcl" stroke="#ef4444" fill="none" strokeDasharray="3 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pareto Quality Loss Reasons */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            Quality Loss Pareto Causes
          </h4>
          <div className="h-[110px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={boilerParetoData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="cause" stroke="#64748b" fontSize={8} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={9} tickLine={false} />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BoilerProcessQualityTab;
