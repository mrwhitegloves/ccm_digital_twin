// Index.jsx
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from "react-router-dom";
import { KPICard } from '@/components/KPICard.jsx';
import CCM3DViewer from '@/components/CCM3DViewer';
import { LiveMonitoringTab } from '@/components/tabs/LiveMonitoringTab';
import { PredictiveMaintenanceTab } from '@/components/tabs/PredictiveMaintenanceTab';
import { ProcessQualityTab } from '@/components/tabs/ProcessQualityTab';
import { AIVisionTab } from '@/components/tabs/AIVisionTab';
import { SimulationTab } from '@/components/tabs/SimulationTab';
import { SettingsModal, MaintenanceLogModal } from '@/components/SettingsModal';
import { ThemeToggle } from '@/components/ThemeToggle.jsx';
import {
  generateMotorData, // Returns CCM data
  generateTimeSeries,
  calculateHealthScore,
  calculateRUL,
  getMachineStatus,
  getLoadPercentage,
  getComponentStatuses,
  defaultLimits,
} from '@/data/mockData';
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
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { DigitalTwinViewer2 } from '@/components/DigitalTwinViewer2';

const Dashboard = () => {
  // Navigation & UI State
  const location = useLocation();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('live');
  const [currentData, setCurrentData] = useState(generateMotorData());
  const [timeSeriesData, setTimeSeriesData] = useState(generateTimeSeries(25));
  const [limits, setLimits] = useState(defaultLimits);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [maintenanceLogOpen, setMaintenanceLogOpen] = useState(false);

  // Simulation Sliders State (What-If analysis)
  const [simSpeed, setSimSpeed] = useState(2.65);
  const [simFlow, setSimFlow] = useState(420);
  const [simPressure, setSimPressure] = useState(3.8);
  const [simTemp, setSimTemp] = useState(30);
  const [simGrade, setSimGrade] = useState('IS2062');

  const { theme } = useTheme();

  console.log("location 1: ", location.pathname);
  console.log("location 2: ", location.search);
  console.log("location 3: ", location.hash);

  // Calculate alerts based on current limits
  const calculateAlerts = useCallback((data, limits) => {
    let alertCount = 0;
    limits.forEach((limit) => {
      let value;
      if (limit.parameter === 'castingSpeed') value = data.castingSpeed;
      else if (limit.parameter === 'waterFlowRate') value = data.coolingWater.flowRate;
      else if (limit.parameter === 'waterPressure') value = data.coolingWater.pressure;
      else if (limit.parameter === 'hydraulicPressure') value = data.hydraulicPressure;
      else if (limit.parameter === 'moldTempTop') value = data.moldTemperature.top;

      if (value !== undefined && (value > limit.maximum || value < limit.minimum)) {
        alertCount++;
      }
    });
    return alertCount;
  }, []);

  // Update live CCM data every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      // Only update live data if not currently inspecting simulation what-if tab
      if (activeTab !== 'simulation') {
        const newData = generateMotorData();
        setCurrentData(newData);

        setTimeSeriesData((prev) => {
          const updated = [...prev.slice(1), newData];
          return updated;
        });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeTab]);

  // Derived metrics for the Active view (live or simulated)
  const simulatedData = useMemo(() => {
    // Math formulas mapping slider inputs to metallurgical outputs
    const predictedTemp = 850 + (simSpeed - 1.5) * 80 - (simFlow - 300) * 0.45 + (simTemp - 25) * 1.6;
    const crackProb = Math.max(0.1, (predictedTemp > 910 ? (predictedTemp - 910) * 0.16 : 0) + (simFlow < 360 ? (360 - simFlow) * 0.06 : 0));
    const energyInc = Math.max(0, (simSpeed - 2.65) * 16.5);
    const waterUsage = Math.round(((simFlow - 420) / 420) * 100);
    const rollerLife = Math.max(-60, Math.round(-(simSpeed - 2.65) * 28 - (predictedTemp - 890) * 0.45));
    const failureProb = Math.max(1, Math.round(5 + (predictedTemp > 920 ? (predictedTemp - 920) * 0.12 : 0)));
    const production = Math.round(182 * (simSpeed / 2.65));

    return {
      timestamp: new Date(),
      castingSpeed: simSpeed,
      moldTemperature: {
        top: 228 + (simSpeed - 2.65) * 8,
        bottom: 226 + (simSpeed - 2.65) * 6,
        left: 230 + (simSpeed - 2.65) * 7,
        right: 227 + (simSpeed - 2.65) * 7,
      },
      rollerTemperatures: Array.from({ length: 16 }, (_, i) => ({
        id: i + 1,
        temp: 48 + (simSpeed - 2.65) * 5 + Math.sin(i / 2) * 5
      })),
      coolingWater: {
        flowRate: simFlow,
        pressure: simPressure,
        waterTemp: simTemp,
        efficiency: Math.max(90, 97.2 - (simTemp - 30) * 0.45)
      },
      hydraulicPressure: simPressure * 38.5,
      production: {
        heatId: 'Heat-20260708',
        steelGrade: simGrade + ' E250',
        target: 180,
        current: production,
        yield: 99.1
      },
      energy: {
        power: 186 * (simSpeed / 2.65),
        motorCurrent: 192 * (simSpeed / 2.65),
      },
      waterConsumption: 285 * (simFlow / 420),
      quality: {
        slabThickness: 220 + (simSpeed - 2.65) * 0.7,
        slabWidth: 1500,
        surfaceTemp: {
          zone1: predictedTemp - 5,
          zone2: predictedTemp,
          zone3: predictedTemp - 8,
          zone4: predictedTemp + 4
        },
        defectProbability: crackProb + 1.2,
        surfaceCrackProb: crackProb,
        cornerCrack: crackProb * 0.25,
        internalCrack: crackProb * 0.35,
        sigma: Math.max(3.2, 4.8 - (crackProb > 1 ? (crackProb - 1) * 0.5 : 0)),
        cp: Math.max(0.9, 1.42 - (crackProb > 1 ? (crackProb - 1) * 0.15 : 0)),
        cpk: Math.max(0.85, 1.36 - (crackProb > 1 ? (crackProb - 1) * 0.18 : 0)),
        coolingUniformity: Math.max(88, 96 - (simFlow < 380 ? (380 - simFlow) * 0.1 : 0))
      },
      vision: {
        alerts: crackProb > 4.5 ? [
          { id: 1, type: 'Surface Crack Alert', severity: 'Medium', status: 'Active', time: new Date().toLocaleTimeString().slice(0, 5) }
        ] : [],
        summary: {
          objectsDetected: 18,
          normal: crackProb > 4.5 ? 16 : 18,
          warning: crackProb > 4.5 ? 1 : 0,
          critical: crackProb > 5.5 ? 1 : 0
        }
      },
      simResults: {
        predictedTemp,
        crackProb,
        energyInc,
        waterUsage,
        rollerLife,
        failureProb,
        production
      }
    };
  }, [simSpeed, simFlow, simPressure, simTemp]);

  // Determine active dataset based on selection (Simulation tab vs Live tabs)
  const activeData = activeTab === 'simulation' ? simulatedData : currentData;

  const healthScore = calculateHealthScore(activeData, limits);
  const rul = calculateRUL(healthScore);
  const machineStatus = getMachineStatus(activeData);
  const activeAlerts = calculateAlerts(activeData, limits);
  console.log("activeData: ", activeData)

  const getHealthStatus = (score) => {
    if (score >= 85) return 'normal';
    if (score >= 70) return 'warning';
    return 'critical';
  };

  const getMachineStatusColor = (status) => {
    if (status === 'Running') return 'normal';
    if (status === 'Idle') return 'warning';
    return 'critical';
  };

  const tabs = [
    { id: 'live', label: 'Live Monitoring' },
    { id: 'predictive', label: 'Predictive Maintenance' },
    { id: 'quality', label: 'Process Quality' },
    { id: 'vision', label: 'AI Vision' },
    { id: 'simulation', label: 'Simulation' },
  ];

  const handleComponentClick = (component) => {
    console.log('CCM Section inspected:', component);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Top Header Navigation */}
      <header className="h-14 border-b border-border bg-card/85 backdrop-blur-md sticky top-0 z-50">
        <div className="h-full flex items-center justify-between px-4">

          {/* Logo and Tab Buttons */}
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

          {/* Right controls & EngenX branding */}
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
              title="Limits Settings"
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
        </div>
      </header>

      {/* 8 KPI Cards Bar */}
      <div className="border-b border-border bg-card/65 backdrop-blur-md sticky top-14 z-40">
        <div className="flex items-center gap-3 px-4 py-2 overflow-x-auto">
          <KPICard
            title="Overall Machine Health"
            value={healthScore}
            unit="%"
            status={getHealthStatus(healthScore)}
            icon={<Activity className="w-4 h-4" />}
          />
          <KPICard
            title="Casting Speed"
            value={activeData.castingSpeed}
            unit="m/min"
            status={getHealthStatus(healthScore)}
            icon={<Gauge className="w-4 h-4" />}
          />
          <KPICard
            title="Current Heat"
            value={activeData.production.heatId}
            status="normal"
            icon={<Database className="w-4 h-4" />}
          />
          <KPICard
            title="Steel Grade"
            value={activeData.production.steelGrade.split(' ')[0]}
            status="normal"
            icon={<Layers className="w-4 h-4" />}
          />
          <KPICard
            title="Current Production"
            value={Math.round(activeData.production.current)}
            unit="Tons"
            status="normal"
            icon={<Layers className="w-4 h-4" />}
          />
          <KPICard
            title="Machine Status"
            value={machineStatus}
            status={getMachineStatusColor(machineStatus)}
            icon={<Flame className="w-4 h-4" />}
          />
          <KPICard
            title="Active Alerts"
            value={activeAlerts}
            status={activeAlerts > 1 ? 'critical' : activeAlerts > 0 ? 'warning' : 'normal'}
            icon={<AlertTriangle className="w-4 h-4" />}
          />
          <KPICard
            title="AI Health Score"
            value={Math.max(60, healthScore - 2)}
            unit="%"
            status={getHealthStatus(healthScore)}
            icon={<Cpu className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* 3D CCM Twin Viewer - positioned in center, under active tab overlays */}
      <div className="absolute top-44 bottom-2 left-[310px] right-[310px] z-50 flex items-center justify-center">
        {/* <CCM3DViewer
            componentData={activeData}
            onComponentClick={handleComponentClick}
            activeTab={activeTab}
          /> */}
        <DigitalTwinViewer2
          componentData={activeData}
          onComponentClick={handleComponentClick}
          activeTab={activeTab}
        />
      </div>
      {/* Main Content Area */}
      <main className="flex-1 relative w-full h-[calc(100vh-220px)]">

        {/* Tab Modules Overlays */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {activeTab === 'live' && (
            <LiveMonitoringTab
              timeSeriesData={timeSeriesData}
              currentData={activeData}
              limits={limits}
            />
          )}
          {activeTab === 'predictive' && (
            <PredictiveMaintenanceTab
              currentData={activeData}
              healthScore={healthScore}
              rul={rul}
            />
          )}
          {activeTab === 'quality' && (
            <ProcessQualityTab
              timeSeriesData={timeSeriesData}
              currentData={activeData}
            />
          )}
          {activeTab === 'vision' && (
            <AIVisionTab
              currentData={activeData}
            />
          )}
          {activeTab === 'simulation' && (
            <SimulationTab
              simSpeed={simSpeed}
              setSimSpeed={setSimSpeed}
              simFlow={simFlow}
              setSimFlow={setSimFlow}
              simPressure={simPressure}
              setSimPressure={setSimPressure}
              simTemp={simTemp}
              setSimTemp={setSimTemp}
              simGrade={simGrade}
              setSimGrade={setSimGrade}
              simResults={activeData.simResults}
            />
          )}
        </div>
      </main>

      {/* Modal overlays */}
      <SettingsModal
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        limits={limits}
        onUpdateLimits={setLimits}
      />

      <MaintenanceLogModal
        open={maintenanceLogOpen}
        onOpenChange={setMaintenanceLogOpen}
      />
    </div>
  );
};

export default Dashboard;