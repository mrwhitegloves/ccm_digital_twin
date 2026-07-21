// BoilerLiveMonitoringTab.jsx
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Gauge, Flame, Activity, ShieldAlert, Zap, Droplets, Thermometer, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function BoilerLiveMonitoringTab({ data, timeSeriesData, onSelectAlert }) {
  if (!data) return null;

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel Overlay */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        {/* Steam Drum Parameters */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-cyan-900/30 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Droplets className="w-4 h-4 text-cyan-400" />
              Steam Drum Parameters
            </h4>
            <span className="text-[10px] text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20 font-mono">
              {data.drum?.level || 'Normal'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Drum Pressure</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">{data.drum?.pressure} MPa</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Feed Water Temp</span>
              <span className="font-mono font-bold text-orange-400 text-sm">{data.drum?.feedWaterTemp}°C</span>
            </div>
            <div className="col-span-2 bg-secondary/40 p-2 rounded border border-cyan-900/20 flex justify-between items-center">
              <span className="text-[10px] text-muted-foreground">Feed Water Flow Rate</span>
              <span className="font-mono font-bold text-cyan-300">{data.drum?.feedWaterFlow} TPH</span>
            </div>
          </div>
        </div>


        {/* Furnace Parameters */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-cyan-900/30 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              Furnace & Combustion
            </h4>
            <span className="text-[10px] text-orange-400 font-mono">1168°C</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Furnace Temp</span>
              <span className="font-mono font-bold text-orange-400 text-sm">{data.furnace?.temperature}°C</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Flue Gas Temp</span>
              <span className="font-mono font-bold text-yellow-400 text-sm">{data.furnace?.flueGasTemp}°C</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Excess O2 %</span>
              <span className="font-mono font-bold text-cyan-300 text-sm">{data.furnace?.oxygen}%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Combustion Eff.</span>
              <span className="font-mono font-bold text-green-400 text-sm">{data.furnace?.combustionEfficiency}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Spacer for 3D Viewer */}
      <div className="flex-1 pointer-events-none" />

      {/* Right Panel Overlay */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        {/* Water Tube Health */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <Thermometer className="w-4 h-4 text-cyan-400" />
            Water Tube Health
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Tube Metal Temp</span>
              <span className="font-mono font-bold text-orange-400">{data.waterTube?.metalTemp}°C</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Tube Expansion</span>
              <span className="font-mono font-bold text-cyan-300">{data.waterTube?.expansion} mm</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Thermal Stress</span>
              <span className="font-mono font-bold text-green-400">{data.waterTube?.thermalStress}</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Wall Thickness</span>
              <span className="font-mono font-bold text-cyan-300">{data.waterTube?.wallThickness} mm</span>
            </div>
          </div>
        </div>

        {/* Feed Water System & Energy */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            Feed Water & Energy
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Pump Current</span>
              <span className="font-mono font-bold text-cyan-300">{data.feedWaterSystem?.pumpCurrent} A</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Pump Pressure</span>
              <span className="font-mono font-bold text-cyan-300">{data.feedWaterSystem?.pumpPressure} MPa</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Boiler Eff.</span>
              <span className="font-mono font-bold text-green-400">{data.energy?.boilerEfficiency}%</span>
            </div>
            <div className="bg-secondary/40 p-2 rounded border border-cyan-900/20">
              <span className="text-[10px] text-muted-foreground block">Fuel Consumption</span>
              <span className="font-mono font-bold text-orange-400">{data.energy?.fuelConsumption} T/hr</span>
            </div>
          </div>
        </div>

        {/* Active Alarms & Root Cause Analysis Trigger */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between border-b border-cyan-900/30 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              Active AI Diagnostics
            </h4>
            <span className="text-[10px] text-muted-foreground">Click for RCA</span>
          </div>

          <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
            {data.vision?.alerts?.map((alert) => (
              <div
                key={alert.id}
                onClick={() => onSelectAlert?.(alert)}
                className="p-2 rounded border border-cyan-900/30 bg-secondary/30 hover:bg-cyan-950/40 cursor-pointer transition-colors flex items-center justify-between text-xs"
              >
                <div className="flex flex-col">
                  <span className="font-medium text-foreground text-[11px]">{alert.type}</span>
                  <span className="text-[9px] text-muted-foreground">{alert.time}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span
                    className={cn(
                      'text-[9px] px-1.5 py-0.5 rounded font-mono uppercase',
                      alert.severity === 'Critical'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : alert.severity === 'Medium'
                          ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                          : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    )}
                  >
                    {alert.severity}
                  </span>
                  <ChevronRight className="w-3 h-3 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BoilerLiveMonitoringTab;
