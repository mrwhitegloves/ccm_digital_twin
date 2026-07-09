// LiveMonitoringTab.jsx
import React from 'react';
import { IndustrialLineChart } from '@/components/IndustrialChart.jsx';
import { cn } from '@/lib/utils';

export const LiveMonitoringTab = ({
  timeSeriesData,
  currentData,
  limits
}) => {
  // Format time series data for charts
  const formatChartData = (data) => {
    return data.map((d) => ({
      time: new Date(d.timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }),
      moldTop: d.moldTemperature.top,
      moldBottom: d.moldTemperature.bottom,
      waterFlow: d.coolingWater.flowRate,
      waterPress: d.coolingWater.pressure,
      speed: d.castingSpeed,
      power: d.energy.power,
      current: d.energy.motorCurrent
    }));
  };

  const chartData = formatChartData(timeSeriesData);
  const moldTopLimit = limits.find(l => l.parameter === 'moldTempTop');
  const speedLimit = limits.find(l => l.parameter === 'castingSpeed');

  const ValueDisplay = ({ label, value, unit, status = 'normal' }) => (
    <div className="flex justify-between items-center py-1 border-b border-border/40 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn(
        "text-sm font-mono font-semibold",
        status === 'normal' && "text-status-normal",
        status === 'warning' && "text-status-warning",
        status === 'critical' && "text-status-critical animate-pulse-glow"
      )}>
        {typeof value === 'number' ? value.toFixed(1) : value} <span className="text-[10px] text-muted-foreground font-normal">{unit}</span>
      </span>
    </div>
  );

  const getStatus = (value, param) => {
    const limit = limits.find(l => l.parameter === param);
    if (!limit) return 'normal';
    if (value > limit.maximum || value < limit.minimum) return 'critical';
    if (value > limit.maximum * 0.92 || value < limit.minimum * 1.08) return 'warning';
    return 'normal';
  };

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel - Mold Temp & Water Cooling */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        <IndustrialLineChart
          title="Mold Temperature Profile"
          data={chartData}
          dataKey={['moldTop', 'moldBottom']}
          minThreshold={moldTopLimit?.minimum}
          maxThreshold={moldTopLimit?.maximum}
          height={100}
          colors={['hsl(0, 72%, 51%)', 'hsl(45, 93%, 55%)']}
        />

        <div className="industrial-card">
          <div className="industrial-card-header">Mold Temperature (°C)</div>
          <div className="p-3 space-y-1">
            <ValueDisplay
              label="Mold Jacket Top"
              value={currentData.moldTemperature.top}
              unit="°C"
              status={getStatus(currentData.moldTemperature.top, 'moldTempTop')}
            />
            <ValueDisplay
              label="Mold Jacket Bottom"
              value={currentData.moldTemperature.bottom}
              unit="°C"
              status={getStatus(currentData.moldTemperature.bottom, 'moldTempBottom')}
            />
            <div className="flex justify-between text-[11px] pt-1 text-muted-foreground border-t border-border/30">
              <span>Left: {currentData.moldTemperature.left.toFixed(1)}°C</span>
              <span>Right: {currentData.moldTemperature.right.toFixed(1)}°C</span>
            </div>
          </div>
        </div>

        <IndustrialLineChart
          title="Cooling Water Flow (LPM)"
          data={chartData}
          dataKey="waterFlow"
          height={100}
          colors={['hsl(190, 95%, 50%)']}
        />

        <div className="industrial-card">
          <div className="industrial-card-header">Water Spray Parameters</div>
          <div className="p-3">
            <ValueDisplay
              label="Flow Rate"
              value={currentData.coolingWater.flowRate}
              unit="LPM"
              status={getStatus(currentData.coolingWater.flowRate, 'waterFlowRate')}
            />
            <ValueDisplay
              label="Pressure"
              value={currentData.coolingWater.pressure}
              unit="Bar"
              status={getStatus(currentData.coolingWater.pressure, 'waterPressure')}
            />
            <ValueDisplay
              label="Inlet Temperature"
              value={currentData.coolingWater.waterTemp}
              unit="°C"
            />
            <ValueDisplay
              label="Cooling Efficiency"
              value={currentData.coolingWater.efficiency}
              unit="%"
              status={currentData.coolingWater.efficiency < 96.5 ? 'warning' : 'normal'}
            />
          </div>
        </div>
      </div>

      {/* Spacer for 3D Viewer */}
      <div className="flex-1 pointer-events-none" />

      {/* Right Panel - Speed, Production, Energy & Alerts */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        <IndustrialLineChart
          title="Casting Speed (m/min)"
          data={chartData}
          dataKey="speed"
          minThreshold={speedLimit?.minimum}
          maxThreshold={speedLimit?.maximum}
          height={100}
          colors={['hsl(142, 76%, 45%)']}
        />

        <div className="industrial-card">
          <div className="industrial-card-header">Production Status</div>
          <div className="p-3">
            <div className="flex justify-between py-1 border-b border-border/40 text-xs">
              <span className="text-muted-foreground">Current Heat:</span>
              <span className="font-mono text-cyan-400 font-semibold">{currentData.production.heatId}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-border/40 text-xs">
              <span className="text-muted-foreground">Steel Grade:</span>
              <span className="font-mono text-white font-semibold">{currentData.production.steelGrade}</span>
            </div>
            <ValueDisplay
              label="Tonnage Yield"
              value={currentData.production.current}
              unit="Tons"
            />
            <div className="flex justify-between py-1 text-xs">
              <span className="text-muted-foreground">Quality Yield:</span>
              <span className="font-mono text-status-normal font-semibold">{(currentData.production.yield).toFixed(2)}%</span>
            </div>
          </div>
        </div>

        <div className="industrial-card">
          <div className="industrial-card-header">Drive Motor Metrics</div>
          <div className="p-3">
            <ValueDisplay
              label="Motor Current"
              value={currentData.energy.motorCurrent}
              unit="A"
              status={getStatus(currentData.energy.motorCurrent, 'motorCurrent')}
            />
            <ValueDisplay
              label="Power Consumption"
              value={currentData.energy.power}
              unit="kW"
            />
            <div className="flex justify-between py-1 text-xs">
              <span className="text-muted-foreground">Power Factor:</span>
              <span className="font-mono text-white font-semibold">{currentData.energy.powerFactor.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1 text-xs">
              <span className="text-muted-foreground">Water Consumption:</span>
              <span className="font-mono text-cyan-400 font-semibold">{currentData.waterConsumption.toFixed(1)} m³</span>
            </div>
          </div>
        </div>

        {/* AI Alerts Module */}
        <div className="industrial-card border-red-500/20">
          <div className="industrial-card-header bg-gradient-to-r from-red-600/80 to-amber-600/80">
            Active AI Alerts ({currentData.vision.alerts.length})
          </div>
          <div className="p-2 space-y-1.5 max-h-[150px] overflow-y-auto">
            {currentData.vision.alerts.map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  "p-2 rounded border text-xs flex justify-between items-start gap-1",
                  alert.severity === 'Medium'
                    ? 'bg-amber-950/40 border-amber-800/40 text-amber-300'
                    : 'bg-blue-950/40 border-blue-900/40 text-blue-300'
                )}
              >
                <div>
                  <div className="font-bold flex items-center gap-1">
                    <span className={cn(
                      "inline-block w-1.5 h-1.5 rounded-full",
                      alert.severity === 'Medium' ? 'bg-amber-500 animate-pulse' : 'bg-blue-500'
                    )}></span>
                    {alert.type}
                  </div>
                  <div className="text-[10px] text-muted-foreground/80 mt-0.5">Severity: {alert.severity}</div>
                </div>
                <span className="font-mono text-[10px] bg-black/40 px-1 py-0.5 rounded">{alert.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
