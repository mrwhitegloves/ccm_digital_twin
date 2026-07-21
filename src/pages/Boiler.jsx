// Boiler.jsx
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { KPICard } from '@/components/KPICard.jsx';
import { Boiler3DViewer } from '@/components/Boiler3DViewer';
import { BoilerLiveMonitoringTab } from '@/components/tabs/BoilerLiveMonitoringTab';
import { BoilerPredictiveMaintenanceTab } from '@/components/tabs/BoilerPredictiveMaintenanceTab';
import { BoilerProcessQualityTab } from '@/components/tabs/BoilerProcessQualityTab';
import { BoilerAIVisionTab } from '@/components/tabs/BoilerAIVisionTab';
import { BoilerSimulationTab } from '@/components/tabs/BoilerSimulationTab';
import { SettingsModal, MaintenanceLogModal } from '@/components/SettingsModal';
import { ThemeToggle } from '@/components/ThemeToggle.jsx';
import {
  generateBoilerData,
  generateBoilerTimeSeries,
  calculateBoilerHealthScore,
  calculateBoilerRUL,
  getBoilerMachineStatus,
  getBoilerComponentStatuses,
  defaultBoilerLimits,
} from '@/data/boilerMockData';
import { cn } from '@/lib/utils';
import {
  Settings,
  FileText,
  Activity,
  Thermometer,
  Gauge,
  AlertTriangle,
  Flame,
  Layers,
  Database,
  Cpu,
  X,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { useTheme } from 'next-themes';

const Boiler = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // State
  const [activeTab, setActiveTab] = useState('live');
  const [currentData, setCurrentData] = useState(generateBoilerData());
  const [timeSeriesData, setTimeSeriesData] = useState(generateBoilerTimeSeries(25));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [maintenanceLogOpen, setMaintenanceLogOpen] = useState(false);
  const [simulatedData, setSimulatedData] = useState(null);
  const [selectedAlert, setSelectedAlert] = useState(null);

  const { theme } = useTheme();

  // Periodic live data updates every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const newData = generateBoilerData();
      setCurrentData(newData);
      setTimeSeriesData((prev) => [...prev.slice(1), { ...newData, timestamp: new Date() }]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const activeData = useMemo(() => {
    if (activeTab === 'simulation' && simulatedData) {
      return { ...currentData, ...simulatedData };
    }
    return currentData;
  }, [activeTab, currentData, simulatedData]);

  const healthScore = useMemo(() => calculateBoilerHealthScore(activeData), [activeData]);
  const rulData = useMemo(() => calculateBoilerRUL(healthScore), [healthScore]);
  const machineStatus = useMemo(() => getBoilerMachineStatus(activeData), [activeData]);
  const componentStatuses = useMemo(() => getBoilerComponentStatuses(activeData), [activeData]);

  const handleComponentClick = useCallback((componentName) => {
    console.log('Selected boiler component:', componentName);
  }, []);

  const tabs = [
    { id: 'live', label: 'Live Monitoring' },
    { id: 'predictive', label: 'Predictive Maintenance' },
    { id: 'quality', label: 'Process Quality' },
    { id: 'vision', label: 'AI Vision' },
    { id: 'simulation', label: 'Simulation' },
  ];

  return (
    <div className="h-screen w-screen bg-background flex flex-col relative overflow-hidden">
      {/* Top Header */}
      <header className="h-14 shrink-0 border-b border-border bg-card/60 backdrop-blur-md px-4 flex items-center justify-between z-30 shadow-sm">
        {/* Brand logo & titles */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-cyan-400 animate-pulse" />
            {/* <span className="font-bold text-sm tracking-wider bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                AARTI STEELS
              </span> */}
          </div>

          <div className="flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'tab-button rounded-lg text-xs py-1.5 px-3 font-medium transition-all duration-300',
                  activeTab === tab.id
                    ? 'active text-white'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right side controls (CCM vs Boiler Router Switch) */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 border border-border rounded-xl">
            <button
              onClick={() => navigate('/')}
              className={cn(
                'tab-button rounded-lg text-xs py-1.5 px-3 font-medium transition-all duration-300',
                location.pathname === '/'
                  ? 'active text-white'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
              )}
            >
              CCM
            </button>
            <button
              onClick={() => navigate('/boiler')}
              className={cn(
                'tab-button rounded-lg text-xs py-1.5 px-3 font-medium transition-all duration-300',
                location.pathname === '/boiler'
                  ? 'active text-white'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
              )}
            >
              Boiler
            </button>
          </div>

          <ThemeToggle />

          <button
            onClick={() => setMaintenanceLogOpen(true)}
            className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            title="Maintenance Log"
          >
            <FileText className="w-4 h-4" />
          </button>

          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          <div className="border-l border-border/40 pl-3 flex items-center">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest mr-1">Powered by</span>
            {
              theme === 'light' ? (
                <img src="/blackLogo.png" className="ml-4 w-36 h-8" alt="logo" />
              ) : (
                <img src="/logo.png" className="ml-4 w-36 h-6" alt="logo" />
              )
            }
          </div>
        </div>
      </header>

      {/* Top KPI Cards Bar */}
      <section className="border-b border-border bg-card/65 backdrop-blur-md shrink-0 z-30">
        <div className="flex items-center gap-3 px-4 py-2 overflow-x-auto">
          <KPICard
            title="Overall Health"
            value={`${healthScore.toFixed(0)}%`}
            subtext="AI Health Score"
            status={healthScore > 90 ? 'normal' : healthScore > 75 ? 'warning' : 'critical'}
            icon={<Activity className="w-3.5 h-3.5" />}
          />
          <KPICard
            title="Steam Gen"
            value={`${activeData.steamGeneration.toFixed(1)} TPH`}
            subtext="Target: 200 TPH"
            status="normal"
            icon={<Flame className="w-3.5 h-3.5 text-orange-400" />}
          />
          <KPICard
            title="Drum Pressure"
            value={`${activeData.drumPressure.toFixed(2)} MPa`}
            subtext="Design 11.4 MPa"
            status="normal"
            icon={<Gauge className="w-3.5 h-3.5 text-cyan-400" />}
          />
          <KPICard
            title="Steam Pressure"
            value={`${activeData.superheatedSteamPressure.toFixed(2)} MPa`}
            subtext="Design 9.5 MPa"
            status="normal"
            icon={<Gauge className="w-3.5 h-3.5 text-cyan-400" />}
          />
          <KPICard
            title="Steam Temp"
            value={`${activeData.steamTemperature.toFixed(1)}°C`}
            subtext="Design 540°C"
            status="normal"
            icon={<Thermometer className="w-3.5 h-3.5 text-orange-400" />}
          />
          <KPICard
            title="Feed Water Flow"
            value={`${activeData.feedWaterFlow.toFixed(0)} TPH`}
            subtext="Optimum 205 TPH"
            status="normal"
            icon={<Layers className="w-3.5 h-3.5 text-blue-400" />}
          />
          <KPICard
            title="Fuel Consumption"
            value={`${activeData.fuelConsumption.toFixed(1)} T/hr`}
            subtext="Coal Fuel Rate"
            status="normal"
            icon={<Database className="w-3.5 h-3.5 text-purple-400" />}
          />
          <KPICard
            title="Boiler Status"
            value={machineStatus}
            subtext="SCADA State"
            status={machineStatus === 'Running' ? 'normal' : 'warning'}
            icon={<Cpu className="w-3.5 h-3.5 text-green-400" />}
          />
          <KPICard
            title="Active Alarms"
            value={activeData.vision?.alerts?.length || 0}
            subtext="Click for RCA"
            status={activeData.vision?.alerts?.length > 0 ? 'warning' : 'normal'}
            icon={<AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />}
          />
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-1 relative w-full h-full overflow-hidden">
        {/* 3D Boiler Twin Viewer - positioned in center of main area below KPI cards */}
        {activeTab !== 'vision' && (
          <div className="absolute inset-y-2 left-[310px] right-[310px] z-50 flex items-center justify-center pointer-events-auto">
            <Boiler3DViewer
              componentData={activeData}
              onComponentClick={handleComponentClick}
            />
          </div>
        )}

        {/* Tab Modules Overlays */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {activeTab === 'live' && (
            <BoilerLiveMonitoringTab
              data={activeData}
              timeSeriesData={timeSeriesData}
              onSelectAlert={setSelectedAlert}
            />
          )}
          {activeTab === 'predictive' && <BoilerPredictiveMaintenanceTab data={activeData} />}
          {activeTab === 'quality' && <BoilerProcessQualityTab data={activeData} timeSeriesData={timeSeriesData} />}
          {activeTab === 'vision' && <BoilerAIVisionTab data={activeData} />}
          {activeTab === 'simulation' && (
            <BoilerSimulationTab data={activeData} onSimulateChange={setSimulatedData} />
          )}
        </div>
      </main>

      {/* Root Cause Analysis (RCA) Side Panel Drawer */}
      {selectedAlert && (
        <div className="fixed inset-y-0 right-0 w-[380px] bg-background/95 backdrop-blur-xl border-l border-cyan-800/50 shadow-2xl z-50 p-6 flex flex-col justify-between animate-in slide-in-from-right duration-300 pointer-events-auto">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-cyan-900/40 pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                <h3 className="text-sm font-bold text-cyan-400 tracking-wider uppercase">
                  ROOT CAUSE ANALYSIS (RCA)
                </h3>
              </div>
              <button
                onClick={() => setSelectedAlert(null)}
                className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Alert Header */}
            <div className="bg-secondary/40 p-3 rounded-lg border border-cyan-900/30 space-y-1">
              <span className="text-[10px] text-muted-foreground uppercase">Triggered Alarm</span>
              <h4 className="text-sm font-bold text-foreground">{selectedAlert.type}</h4>
              <div className="flex items-center gap-2 text-xs pt-1">
                <span className="text-muted-foreground">Severity:</span>
                <span className="font-mono font-bold text-yellow-400">{selectedAlert.severity}</span>
                <span className="text-muted-foreground">Time:</span>
                <span className="font-mono text-cyan-300">{selectedAlert.time}</span>
              </div>
            </div>

            {/* Possible Root Causes with AI Probabilities */}
            <div className="space-y-2">
              <h5 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-cyan-400" />
                Probable Root Causes
              </h5>
              <div className="space-y-1.5 text-xs">
                <div className="p-2 rounded bg-secondary/30 border border-cyan-900/20 flex justify-between items-center">
                  <span className="text-foreground">Feed Water Flow Low</span>
                  <span className="font-mono font-bold text-amber-400">87%</span>
                </div>
                <div className="p-2 rounded bg-secondary/30 border border-cyan-900/20 flex justify-between items-center">
                  <span className="text-foreground">Scale Formation in Tubes</span>
                  <span className="font-mono font-bold text-yellow-400">74%</span>
                </div>
                <div className="p-2 rounded bg-secondary/30 border border-cyan-900/20 flex justify-between items-center">
                  <span className="text-foreground">Burner Flame Imbalance</span>
                  <span className="font-mono font-bold text-cyan-300">68%</span>
                </div>
                <div className="p-2 rounded bg-secondary/30 border border-cyan-900/20 flex justify-between items-center">
                  <span className="text-foreground">Steam Flow Restriction</span>
                  <span className="font-mono font-bold text-cyan-300">51%</span>
                </div>
              </div>
            </div>

            {/* AI Recommended Actions */}
            <div className="space-y-2">
              <h5 className="text-xs font-bold text-green-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-green-400" />
                AI Recommended Actions
              </h5>
              <ol className="space-y-1.5 text-xs list-decimal list-inside text-muted-foreground pl-1">
                <li className="text-foreground font-medium">Inspect Feed Water Control Valve position & solenoid</li>
                <li className="text-foreground font-medium">Perform Thermal Camera Inspection on tube bank #12</li>
                <li className="text-foreground font-medium">Check Water Tube Wall Thickness via NDT</li>
                <li className="text-foreground font-medium">Schedule Ultrasonic Thickness Test during next shift</li>
              </ol>
            </div>
          </div>

          <button
            onClick={() => setSelectedAlert(null)}
            className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold uppercase rounded-lg shadow-lg transition-colors"
          >
            Acknowledge & Close RCA
          </button>
        </div>
      )}

      {/* Modals */}
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} limits={defaultBoilerLimits} onUpdateLimits={(newLimits) => console.log('Updated boiler limits:', newLimits)} />
      <MaintenanceLogModal open={maintenanceLogOpen} onOpenChange={setMaintenanceLogOpen} />
    </div>
  );
};

export default Boiler;
