// PredictiveMaintenanceTab.jsx
import React from 'react';
import { GaugeChart, ProgressBar } from '@/components/GaugeChart';
import { cn } from '@/lib/utils';
import { Calendar, AlertCircle, Wrench, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const PredictiveMaintenanceTab = ({
  currentData,
  healthScore,
  rul
}) => {
  // Mock data for failure probability
  const failureProbabilities = {
    roller: 8.4,
    bearing: 6.2,
    gearbox: 2.1,
    hydraulic: 4.5
  };

  // Remaining Useful Life (calculated relative to limits/scores)
  const remainingLife = {
    roller: rul.roller || 182,
    bearing: rul.bearing || 143,
    gearbox: rul.gearbox || 278,
    pump: rul.pump || 310
  };

  // AI recommendations
  const recommendations = [
    { id: 1, action: "Lubricate Roller Segment 8 Bearings", timeframe: "within 15 Days", type: "Lubrication", priority: "Low", desc: "Slight grease thinning detected." },
    { id: 2, action: "Inspect Secondary Cooling Nozzle 12", timeframe: "within 7 Days", type: "Inspection", priority: "Medium", desc: "Nozzle flow uniformity decreased by 6%." },
    { id: 3, action: "Replace Gearbox Output Shaft Seal", timeframe: "within 45 Days", type: "Replacement", priority: "Low", desc: "Seal wear indication detected via temperature trend." },
    { id: 4, action: "Main Hydraulic Pump Calibration", timeframe: "during Next Scheduled Shutdown", type: "Calibration", priority: "Medium", desc: "Minor pressure oscillation observed." }
  ];

  // Timeline events
  const timelineEvents = [
    { date: "Today", label: "Operations Normal", status: "completed", desc: "CCM is running at 2.65 m/min." },
    { date: "7 Days", label: "Inspect Spray Nozzles", status: "pending", desc: "Scheduled nozzle alignment & cleaning." },
    { date: "15 Days", label: "Grease Roller Bearings", status: "pending", desc: "Periodic segment 8 lubrication cycle." },
    { date: "40 Days", label: "Check Shaft Couplings", status: "pending", desc: "Scheduled vibration checks." },
    { date: "180 Days", label: "Major Refactory Overhaul", status: "scheduled", desc: "Planned tundish lining and segment rebuilds." }
  ];

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel - Health & Failure Probabilities */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        {/* KPI Sub-header */}
        <div className="grid grid-cols-2 gap-2">
          <div className="industrial-card p-2 text-center">
            <span className="text-[10px] text-muted-foreground uppercase block">System RUL</span>
            <span className="text-sm font-bold font-mono text-cyan-400">{remainingLife.roller} Days</span>
          </div>
          <div className="industrial-card p-2 text-center">
            <span className="text-[10px] text-muted-foreground uppercase block">Model Accuracy</span>
            <span className="text-sm font-bold font-mono text-status-normal">94.0%</span>
          </div>
        </div>

        {/* Gauges for Failure Probability */}
        <div className="industrial-card">
          <div className="industrial-card-header">Component Failure Probability</div>
          <div className="p-3 grid grid-cols-2 gap-y-3 gap-x-1">
            <GaugeChart
              value={failureProbabilities.roller}
              maxValue={100}
              title="Roller Segment"
              unit="%"
              size="sm"
            />
            <GaugeChart
              value={failureProbabilities.bearing}
              maxValue={100}
              title="Bearing Wear"
              unit="%"
              size="sm"
            />
            <GaugeChart
              value={failureProbabilities.gearbox}
              maxValue={100}
              title="Gearbox Dev"
              unit="%"
              size="sm"
            />
            <GaugeChart
              value={failureProbabilities.hydraulic}
              maxValue={100}
              title="Hydraulics"
              unit="%"
              size="sm"
            />
          </div>
        </div>

        {/* Remaining Useful Life Bars */}
        <div className="industrial-card">
          <div className="industrial-card-header">Remaining Useful Life (RUL)</div>
          <div className="p-3 space-y-2">
            <ProgressBar value={remainingLife.roller} maxValue={200} label="Roller Segments" unit="days" />
            <ProgressBar value={remainingLife.bearing} maxValue={160} label="Guide Bearings" unit="days" />
            <ProgressBar value={remainingLife.gearbox} maxValue={300} label="Drive Gearboxes" unit="days" />
            <ProgressBar value={remainingLife.pump} maxValue={340} label="Hydraulic Pumps" unit="days" />
          </div>
        </div>

        {/* Lubrication & Consumables */}
        <div className="industrial-card">
          <div className="industrial-card-header">Lubrication Quality</div>
          <div className="p-3 space-y-2">
            <ProgressBar value={91} maxValue={100} label="Hydraulic Oil Quality" unit="%" />
            <ProgressBar value={87} maxValue={100} label="Bearing Grease Volume" unit="%" />
          </div>
        </div>
      </div>

      {/* Spacer for 3D view */}
      <div className="flex-1 pointer-events-none" />

      {/* Right Panel - AI Recommendations & Timeline */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        {/* Recommendations */}
        <div className="industrial-card">
          <div className="industrial-card-header">AI Maintenance Recommendations</div>
          <div className="p-2 space-y-2 max-h-[220px] overflow-y-auto">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="p-2 rounded border bg-secondary/30 border-border/50 text-xs flex flex-col gap-1 hover:border-cyan-500/30 transition-colors"
              >
                <div className="flex justify-between items-center">
                  <span className={cn(
                    "px-1.5 py-0.5 rounded-[4px] text-[9px] font-bold uppercase",
                    rec.priority === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-cyan-500/20 text-cyan-400'
                  )}>
                    {rec.type}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-medium">{rec.timeframe}</span>
                </div>
                <div className="font-bold text-white mt-0.5">{rec.action}</div>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{rec.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Vertical Maintenance Timeline */}
        <div className="industrial-card">
          <div className="industrial-card-header">Predictive Maintenance Timeline</div>
          <div className="p-3">
            <div className="relative pl-4 border-l border-border/60 space-y-4">
              {timelineEvents.map((event, idx) => (
                <div key={idx} className="relative text-xs">
                  {/* Timeline dot */}
                  <span className={cn(
                    "absolute -left-[21.5px] top-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center border bg-background",
                    event.status === 'completed' && 'border-status-normal text-status-normal',
                    event.status === 'pending' && 'border-cyan-500 text-cyan-400',
                    event.status === 'scheduled' && 'border-muted-foreground text-muted-foreground'
                  )}>
                    {event.status === 'completed' ? (
                      <CheckCircle2 className="w-2.5 h-2.5" />
                    ) : event.status === 'pending' ? (
                      <Wrench className="w-2 h-2" />
                    ) : (
                      <Calendar className="w-2 h-2" />
                    )}
                  </span>

                  <div className="flex justify-between items-baseline mb-0.5">
                    <span className="font-bold text-white">{event.label}</span>
                    <span className="text-[10px] font-mono text-cyan-400 bg-secondary/40 px-1 py-0.5 rounded">
                      {event.date}
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-normal">{event.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};