// ProcessQualityTab.jsx
import React from 'react';
import {
  ControlChart,
  ParetoChart,
  IndustrialBarChart,
  CorrelationMatrix
} from '@/components/IndustrialChart';
import { ProgressBar } from '@/components/GaugeChart';
import { cn } from '@/lib/utils';
import {
  paretoData,
  histogramData
} from '@/data/mockData';

export const ProcessQualityTab = ({
  timeSeriesData,
  currentData
}) => {
  // Format data for SPC Control Chart (slab thickness)
  const formatSpcData = (data) => {
    return data.map((d) => ({
      time: new Date(d.timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }),
      thickness: d.quality.slabThickness
    }));
  };

  const spcData = formatSpcData(timeSeriesData);
  const qData = currentData.quality;

  const MetricDisplay = ({ label, value, unit, status = 'normal' }) => (
    <div className="flex justify-between items-center py-1 border-b border-border/40 last:border-0 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn(
        "font-mono font-semibold",
        status === 'normal' && "text-status-normal",
        status === 'warning' && "text-status-warning",
        status === 'critical' && "text-status-critical"
      )}>
        {typeof value === 'number' ? value.toFixed(2) : value} <span className="text-[10px] text-muted-foreground font-normal">{unit}</span>
      </span>
    </div>
  );

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel - Core Quality Metrics & Temperatures */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        {/* Quality Score KPI */}
        <div className="industrial-card p-3 text-center bg-gradient-to-r from-emerald-950/20 to-teal-950/20 border-emerald-500/20">
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest block mb-0.5">Quality Yield Score</span>
          <span className="text-2xl font-bold font-mono text-status-normal">98.2%</span>
          <span className="text-[9px] text-status-normal/80 block mt-1">Status: Stable - Six Sigma Grade</span>
        </div>

        {/* Slab Dimensions */}
        <div className="industrial-card">
          <div className="industrial-card-header">Slab Dimensions</div>
          <div className="p-3 space-y-2">
            <MetricDisplay
              label="Slab Thickness"
              value={qData.slabThickness}
              unit="mm"
              status={Math.abs(qData.slabThickness - 220) > 1.5 ? 'warning' : 'normal'}
            />
            <div className="text-[10px] text-muted-foreground flex justify-between px-1">
              <span>Target: 220 mm</span>
              <span>Tolerance: ±2 mm</span>
            </div>

            <MetricDisplay
              label="Slab Width"
              value={qData.slabWidth}
              unit="mm"
            />
            <div className="text-[10px] text-muted-foreground flex justify-between px-1">
              <span>Target: 1500 mm</span>
              <span>Tolerance: ±5 mm</span>
            </div>
          </div>
        </div>

        {/* Slab Temperatures */}
        <div className="industrial-card">
          <div className="industrial-card-header">Slab Surface Temperatures</div>
          <div className="p-3 space-y-1.5">
            <MetricDisplay label="Secondary Cooling Zone 1" value={qData.surfaceTemp.zone1} unit="°C" />
            <MetricDisplay label="Secondary Cooling Zone 2" value={qData.surfaceTemp.zone2} unit="°C" />
            <MetricDisplay label="Straightener Entry" value={qData.surfaceTemp.zone3} unit="°C" />
            <MetricDisplay label="Torch Cutter Entry" value={qData.surfaceTemp.zone4} unit="°C" />
          </div>
        </div>

        {/* Cooling Uniformity */}
        <div className="industrial-card">
          <div className="industrial-card-header">Strand Uniformity</div>
          <div className="p-3 space-y-2">
            <ProgressBar value={Math.round(qData.coolingUniformity)} maxValue={100} label="Cooling Uniformity" unit="%" />
          </div>
        </div>
      </div>

      {/* Spacer for 3D View */}
      <div className="flex-1 pointer-events-none" />

      {/* Right Panel - Control Charts, Pareto, Defect Stats */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        {/* SPC Control Chart */}
        <ControlChart
          title="Slab Thickness SPC Control"
          data={spcData}
          dataKey="thickness"
          ucl={222.0}
          lcl={218.0}
          height={110}
        />

        {/* Quality Defect Stats */}
        <div className="industrial-card">
          <div className="industrial-card-header">AI Quality Prediction (Defect probabilities)</div>
          <div className="p-3 space-y-1.5">
            <MetricDisplay label="Surface Crack Prob" value={qData.surfaceCrackProb} unit="%" status={qData.surfaceCrackProb > 2.0 ? 'warning' : 'normal'} />
            <MetricDisplay label="Corner Crack Prob" value={qData.cornerCrack} unit="%" />
            <MetricDisplay label="Internal Pinhole Prob" value={qData.internalCrack} unit="%" />
            <MetricDisplay label="Defect Rate Overall" value={qData.defectProbability} unit="%" status={qData.defectProbability > 3.0 ? 'warning' : 'normal'} />
          </div>
        </div>

        {/* Statistical Capability Indices */}
        <div className="industrial-card">
          <div className="industrial-card-header">Process Capability Indices</div>
          <div className="p-3 grid grid-cols-2 gap-2 text-center">
            <div className="p-2 border border-border/40 rounded bg-secondary/20">
              <span className="text-[9px] text-muted-foreground uppercase block">Process Sigma</span>
              <span className="text-xs font-bold font-mono text-cyan-400">{qData.sigma.toFixed(2)}</span>
            </div>
            <div className="p-2 border border-border/40 rounded bg-secondary/20">
              <span className="text-[9px] text-muted-foreground uppercase block">Capability Cp</span>
              <span className="text-xs font-bold font-mono text-cyan-400">{qData.cp.toFixed(2)}</span>
            </div>
            <div className="p-2 border border-border/40 rounded bg-secondary/20 col-span-2">
              <span className="text-[9px] text-muted-foreground uppercase block">Adjustment Cpk</span>
              <span className="text-xs font-bold font-mono text-status-normal">{qData.cpk.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Defect Pareto Chart */}
        <ParetoChart
          title="Defects Pareto Analysis"
          data={paretoData}
          height={120}
        />

        {/* Thickness Deviation Histogram */}
        <IndustrialBarChart
          title="Thickness Deviation Histogram"
          data={histogramData}
          dataKey="count"
          xAxisKey="range"
          height={110}
          colors={['hsl(190, 95%, 50%)']}
        />

        {/* Process Correlation Matrix */}
        <CorrelationMatrix
          title="Process Parameters Correlation"
          className="mt-2"
        />
      </div>
    </div>
  );
};
