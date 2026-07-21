// BoilerPredictiveMaintenanceTab.jsx
import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Wrench, AlertOctagon, Activity, Clock, ShieldCheck, CheckCircle } from 'lucide-react';
import { bathtubCurveData } from '@/data/boilerMockData';

export function BoilerPredictiveMaintenanceTab({ data }) {
  const failureProbabilities = [
    { name: 'Water Tube', prob: 8, color: 'bg-emerald-500' },
    { name: 'Superheater', prob: 3, color: 'bg-cyan-500' },
    { name: 'Economizer', prob: 6, color: 'bg-amber-500' },
    { name: 'Feed Pump', prob: 11, color: 'bg-red-500' },
    { name: 'ID Fan', prob: 4, color: 'bg-blue-500' },
    { name: 'FD Fan', prob: 2, color: 'bg-indigo-500' },
    { name: 'Safety Valve', prob: 5, color: 'bg-teal-500' }
  ];

  const rulList = [
    { component: 'Water Tube', days: 198, status: 'Healthy' },
    { component: 'Superheater', days: 244, status: 'Optimal' },
    { component: 'Economizer', days: 186, status: 'Attention' },
    { component: 'Feed Pump', days: 311, status: 'Optimal' },
    { component: 'ID Fan', days: 287, status: 'Healthy' },
    { component: 'FD Fan', days: 302, status: 'Healthy' }
  ];

  const recommendations = [
    { task: 'Inspect Tube Bank', deadline: 'within 10 Days', priority: 'High' },
    { task: 'Check Feed Pump Bearing', deadline: 'within 15 Days', priority: 'Medium' },
    { task: 'Hydraulic Test Recommended', deadline: 'within 45 Days', priority: 'Scheduled' },
    { task: 'Boiler Shutdown Inspection', deadline: 'within 120 Days', priority: 'Major' }
  ];

  const timeline = [
    { day: 'Today', title: 'Normal Operational Inspection' },
    { day: '7 Days', title: 'Tube Thermal Imaging Scan' },
    { day: '15 Days', title: 'Pump Shaft Bearing Lubrication' },
    { day: '30 Days', title: 'Ultrasonic Wall Thickness Test' },
    { day: '180 Days', title: 'Major Annual Overhaul Shutdown' }
  ];

  return (
    <div className="absolute inset-0 flex pointer-events-auto">
      {/* Left Panel Overlay */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-r border-border/30 h-[calc(100vh-160px)]">
        {/* Failure Probabilities */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <AlertOctagon className="w-4 h-4 text-amber-400" />
            Component Failure Probabilities
          </h4>
          <div className="space-y-2 text-xs">
            {failureProbabilities.map((item) => (
              <div key={item.name} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">{item.name}</span>
                  <span className="font-mono font-bold text-cyan-300">{item.prob}%</span>
                </div>
                <div className="w-full bg-secondary/60 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} transition-all duration-500`}
                    style={{ width: `${item.prob * 4}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bathtub Curve Chart */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <div className="flex items-center justify-between border-b border-cyan-900/30 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              RUL Bathtub Degradation Curve
            </h4>
          </div>

          <div className="h-[140px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={bathtubCurveData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                <XAxis dataKey="hour" stroke="#64748b" fontSize={9} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={9} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '11px' }}
                />
                <Line type="monotone" dataKey="earlyFailure" stroke="#ef4444" strokeWidth={1.5} dot={false} name="Early Failure" />
                <Line type="monotone" dataKey="usefulLife" stroke="#22c55e" strokeWidth={1.5} dot={false} name="Useful Life" />
                <Line type="monotone" dataKey="wearOut" stroke="#f59e0b" strokeWidth={1.5} dot={false} name="Wear Out" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-around text-[9px] text-muted-foreground border-t border-cyan-900/20 pt-1.5 font-mono">
            <span className="text-red-400">● Early Failure</span>
            <span className="text-green-400">● Useful Life</span>
            <span className="text-amber-400">● Wear Out</span>
          </div>
        </div>
      </div>

      {/* Spacer for 3D Viewer */}
      <div className="flex-1 pointer-events-none" />

      {/* Right Panel Overlay */}
      <div className="w-[300px] p-3 space-y-3 overflow-y-auto bg-background/40 backdrop-blur-sm border-l border-border/30 h-[calc(100vh-160px)]">
        {/* Remaining Useful Life & Recommendations */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            Equipment RUL Predictions
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {rulList.map((item) => (
              <div key={item.component} className="bg-secondary/40 p-2 rounded border border-cyan-900/20 flex flex-col">
                <span className="text-[10px] text-muted-foreground">{item.component}</span>
                <span className="font-mono font-bold text-cyan-300 text-sm">{item.days} Days</span>
              </div>
            ))}
          </div>
        </div>

        {/* Maintenance Recommendations */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-4 shadow-xl space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2 border-b border-cyan-900/30 pb-2">
            <Wrench className="w-4 h-4 text-yellow-400" />
            AI Maintenance Schedule
          </h4>
          <div className="space-y-1.5 text-xs">
            {recommendations.map((rec) => (
              <div key={rec.task} className="p-2 rounded bg-secondary/30 border border-cyan-900/20 flex justify-between items-center">
                <span className="text-[11px] font-medium text-foreground">{rec.task}</span>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/30">
                  {rec.deadline}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Log */}
        <div className="bg-background/90 backdrop-blur-md border border-cyan-800/40 rounded-xl p-3 shadow-xl space-y-2 text-xs">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground border-b border-cyan-900/20 pb-1">
            Predictive Timeline
          </h4>
          <div className="space-y-1 text-[11px]">
            {timeline.slice(0, 3).map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="font-mono text-cyan-400 text-[10px] w-14">{item.day}</span>
                <span className="text-muted-foreground truncate">{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BoilerPredictiveMaintenanceTab;
