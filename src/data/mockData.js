// mockData.js
// Mock Data Engine for Continuous Casting Machine (CCM) Digital Twin

// Default limits for CCM parameters
export const defaultLimits = [
  { parameter: 'castingSpeed', minimum: 1.5, maximum: 4.5, unit: 'm/min', description: 'Casting Speed' },
  { parameter: 'moldTempTop', minimum: 180, maximum: 260, unit: '°C', description: 'Mold Temp (Top)' },
  { parameter: 'moldTempBottom', minimum: 180, maximum: 260, unit: '°C', description: 'Mold Temp (Bottom)' },
  { parameter: 'moldTempLeft', minimum: 180, maximum: 260, unit: '°C', description: 'Mold Temp (Left)' },
  { parameter: 'moldTempRight', minimum: 180, maximum: 260, unit: '°C', description: 'Mold Temp (Right)' },
  { parameter: 'waterFlowRate', minimum: 350, maximum: 500, unit: 'LPM', description: 'Cooling Water Flow' },
  { parameter: 'waterPressure', minimum: 2.0, maximum: 6.0, unit: 'Bar', description: 'Cooling Water Pressure' },
  { parameter: 'hydraulicPressure', minimum: 100, maximum: 180, unit: 'Bar', description: 'Hydraulic Pressure' },
  { parameter: 'motorCurrent', minimum: 100, maximum: 250, unit: 'A', description: 'Motor Current' },
  { parameter: 'voltage', minimum: 380, maximum: 440, unit: 'V', description: 'Voltage' },
  { parameter: 'power', minimum: 100, maximum: 220, unit: 'kW', description: 'Power' },
  { parameter: 'efficiency', minimum: 90, maximum: 99, unit: '%', description: 'Cooling Efficiency' },
  { parameter: 'surfaceCrackProb', minimum: 0, maximum: 3, unit: '%', description: 'Surface Crack Probability' },
  { parameter: 'defectProb', minimum: 0, maximum: 4, unit: '%', description: 'Defect Probability' }
];

// Helper to generate a random value in range
const randomInRange = (min, max, decimals = 2) => {
  return Number((Math.random() * (max - min) + min).toFixed(decimals));
};

// Generate current CCM data
export const generateMotorData = () => {
  const castingSpeed = randomInRange(2.55, 2.75);

  const moldTemperature = {
    top: randomInRange(224, 232),
    bottom: randomInRange(222, 230),
    left: randomInRange(226, 234),
    right: randomInRange(223, 231)
  };

  // Roller temperatures (1 to 16)
  const rollerTemperatures = Array.from({ length: 16 }, (_, i) => ({
    id: i + 1,
    temp: randomInRange(46 + Math.sin(i / 2) * 5, 54 + Math.sin(i / 2) * 5)
  }));

  const coolingWater = {
    flowRate: randomInRange(415, 428),
    pressure: randomInRange(3.7, 3.9),
    waterTemp: randomInRange(30, 32),
    efficiency: randomInRange(96.2, 97.8)
  };

  const hydraulicPressure = randomInRange(146, 150);

  const production = {
    heatId: 'Heat-20260708',
    steelGrade: 'IS2062 E250',
    target: 180,
    current: randomInRange(181.2, 182.8),
    yield: randomInRange(98.9, 99.2)
  };

  const energy = {
    motorCurrent: randomInRange(189, 195),
    voltage: randomInRange(413, 417),
    power: randomInRange(184, 188),
    powerFactor: randomInRange(0.95, 0.97)
  };

  const waterConsumption = randomInRange(283, 287);

  const quality = {
    surfaceCrackProb: randomInRange(1.0, 1.4),
    cornerCrack: randomInRange(0.2, 0.4),
    internalCrack: randomInRange(0.3, 0.5),
    defectProbability: randomInRange(1.8, 2.2),
    sigma: randomInRange(4.7, 4.9),
    cp: randomInRange(1.40, 1.44),
    cpk: randomInRange(1.34, 1.38),
    surfaceTemp: {
      zone1: randomInRange(888, 892),
      zone2: randomInRange(890, 894),
      zone3: randomInRange(886, 890),
      zone4: randomInRange(892, 896)
    },
    coolingUniformity: randomInRange(95.5, 96.5),
    slabThickness: randomInRange(219.5, 220.5),
    slabWidth: randomInRange(1499, 1501)
  };

  const vision = {
    alerts: [
      { id: 1, type: 'Nozzle 5 Flow Slightly Low', severity: 'Medium', status: 'Active', time: '12:05' },
      { id: 2, type: 'Roller 14 Temperature Rising', severity: 'Low', status: 'Active', time: '12:12' }
    ],
    summary: {
      objectsDetected: 18,
      normal: 15,
      warning: 2,
      critical: 1
    }
  };

  return {
    timestamp: new Date(),
    castingSpeed,
    moldTemperature,
    rollerTemperatures,
    coolingWater,
    hydraulicPressure,
    production,
    energy,
    waterConsumption,
    quality,
    vision
  };
};

// Generate time series history
export const generateTimeSeries = (points = 20) => {
  const data = [];
  const now = Date.now();

  for (let i = points - 1; i >= 0; i--) {
    const timestamp = new Date(now - i * 3000); // 3 second intervals
    data.push({
      ...generateMotorData(),
      timestamp,
    });
  }

  return data;
};

// CCM Health Score calculation
export const calculateHealthScore = (data, limits) => {
  let score = 100;
  const deductions = {};

  limits.forEach(limit => {
    let value;

    if (limit.parameter === 'castingSpeed') value = data.castingSpeed;
    else if (limit.parameter === 'waterFlowRate') value = data.coolingWater.flowRate;
    else if (limit.parameter === 'waterPressure') value = data.coolingWater.pressure;
    else if (limit.parameter === 'hydraulicPressure') value = data.hydraulicPressure;
    else if (limit.parameter === 'moldTempTop') value = data.moldTemperature.top;

    if (value !== undefined) {
      const range = limit.maximum - limit.minimum;
      const midpoint = (limit.maximum + limit.minimum) / 2;
      const deviation = Math.abs(value - midpoint) / (range / 2);

      if (value > limit.maximum || value < limit.minimum) {
        deductions[limit.parameter] = 10;
      } else if (deviation > 0.8) {
        deductions[limit.parameter] = 3;
      }
    }
  });

  Object.values(deductions).forEach(d => (score -= d));
  return Math.max(0, Math.min(100, score));
};

// CCM Remaining Useful Life (RUL) estimation (in days)
export const calculateRUL = (healthScore) => {
  const baseRollerRUL = 200;
  const baseBearingRUL = 160;
  const baseGearboxRUL = 300;
  const basePumpRUL = 340;

  const factor = healthScore / 100;
  return {
    roller: Math.round(baseRollerRUL * factor * randomInRange(0.9, 1.02)),
    bearing: Math.round(baseBearingRUL * factor * randomInRange(0.88, 1.01)),
    gearbox: Math.round(baseGearboxRUL * factor * randomInRange(0.92, 1.03)),
    pump: Math.round(basePumpRUL * factor * randomInRange(0.9, 1.02)),
    motor: Math.round(180 * factor), // backup references for Index page checks
  };
};

// Machine general status
export const getMachineStatus = (data) => {
  if (data.castingSpeed < 0.5) return 'Idle';
  if (data.coolingWater.flowRate < 360 || data.moldTemperature.top > 255) return 'Overload';
  return 'Running';
};

// Calculate load percentage
export const getLoadPercentage = (data) => {
  // Map casting speed 1.5 - 4.5 to load percentage
  const load = ((data.castingSpeed - 1.5) / 3.0) * 100;
  return Math.min(100, Math.max(0, Math.round(load)));
};

// Mock maintenance logs for CCM
export const maintenanceLogs = [
  { date: '2026-07-02', issueType: 'Nozzle Clogging', actionTaken: 'High-pressure water flush & cleaning', component: 'Secondary Cooling Zone 3', downtime: 45 },
  { date: '2026-06-25', issueType: 'Roller Bearing Wear', actionTaken: 'Replaced bearing set', component: 'Roller Segment 14', downtime: 150 },
  { date: '2026-06-18', issueType: 'Mold Gasket Leak', actionTaken: 'Replaced silicon seal ring', component: 'Copper Mold Jacket', downtime: 90 },
  { date: '2026-06-10', issueType: 'Hydraulic Valve Lag', actionTaken: 'Replaced proportional valve spool', component: 'Straightener Hydraulic System', downtime: 60 },
  { date: '2026-05-28', issueType: 'Torch Cutter Calibrator Fail', actionTaken: 'Recalibrated laser sensor & nozzle', component: 'Torch Cutting Section', downtime: 30 },
  { date: '2026-05-15', issueType: 'Tundish Slide Gate Gasket Wear', actionTaken: 'Refractory lining replacement', component: 'Tundish gate', downtime: 240 }
];

// Defect Pareto chart data (CCM defects)
export const paretoData = [
  { cause: 'Surface Cracks', count: 12, cumulative: 34 },
  { cause: 'Corner Cracks', count: 9, cumulative: 60 },
  { cause: 'Spray Blockages', count: 6, cumulative: 77 },
  { cause: 'Scale Build-up', count: 4, cumulative: 89 },
  { cause: 'Pinholes', count: 3, cumulative: 97 },
  { cause: 'Other Defect', count: 1, cumulative: 100 }
];

// Histogram data for slab thickness deviation (220mm target)
export const histogramData = [
  { range: '219.0-219.3', count: 4 },
  { range: '219.3-219.6', count: 14 },
  { range: '219.6-219.9', count: 28 },
  { range: '219.9-220.2', count: 46 },
  { range: '220.2-220.5', count: 25 },
  { range: '220.5-220.8', count: 9 },
  { range: '220.8-221.0', count: 2 }
];

// AI Insights for CCM
export const aiInsights = [
  "Secondary Cooling Spray Nozzle 5 shows flow restriction (94% confidence). Clean recommended during next tundish change.",
  "Mold Top Temperature trending 3.5°C higher over last 2 hours. Monitor casting speed to avoid breakouts.",
  "Roller Segment 14 alignment deviation (0.24mm). Bearing wear predicted in 20 days.",
  "Hydraulic pressure fluctuation detected in straightener. Inspect pressure regulator valve.",
  "Slab thickness uniformity is at optimal Sigma level 4.8. Steel grade chemistry is stable."
];

// Status calculations for 3D model sections
export const getComponentStatuses = (data, limits) => {
  const getStatus = (value, param) => {
    const limit = limits.find(l => l.parameter === param);
    if (!limit) return 'normal';
    if (value > limit.maximum || value < limit.minimum) return 'critical';
    if (value > limit.maximum * 0.92 || value < limit.minimum * 1.08) return 'warning';
    return 'normal';
  };

  return [
    {
      name: 'Ladle',
      status: 'normal',
      details: { temp: '1550°C', weight: '120 Tons', status: 'Pouring' }
    },
    {
      name: 'Tundish',
      status: 'normal',
      details: { temp: '1480°C', weight: '25 Tons', level: '85%' }
    },
    {
      name: 'Mold',
      status: getStatus(data.moldTemperature.top, 'moldTempTop'),
      details: { top: `${data.moldTemperature.top}°C`, bottom: `${data.moldTemperature.bottom}°C`, waterTemp: '34°C' }
    },
    {
      name: 'Roller Segment',
      status: data.quality.defectProbability > 2.2 ? 'warning' : 'normal',
      details: { temp: '48°C', alignment: '0.24 mm', bearingTemp: '61°C' }
    },
    {
      name: 'Secondary Cooling',
      status: getStatus(data.coolingWater.flowRate, 'waterFlowRate'),
      details: { flow: `${data.coolingWater.flowRate} LPM`, pressure: `${data.coolingWater.pressure} Bar`, efficiency: `${data.coolingWater.efficiency}%` }
    },
    {
      name: 'Straightener',
      status: getStatus(data.hydraulicPressure, 'hydraulicPressure'),
      details: { pressure: `${data.hydraulicPressure} Bar`, speed: `${data.castingSpeed} m/min` }
    },
    {
      name: 'Torch Cutting',
      status: 'normal',
      details: { temp: '1100°C', mode: 'Automatic', flame: 'OK' }
    },
    {
      name: 'Finished Slab',
      status: 'normal',
      details: { thickness: `${data.quality.slabThickness} mm`, width: `${data.quality.slabWidth} mm`, temp: '880°C' }
    }
  ];
};
