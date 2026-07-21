// boilerMockData.js
// Mock Data Engine for 200 TPH Industrial Boiler Digital Twin

export const defaultBoilerLimits = [
  { parameter: 'steamGeneration', minimum: 150, maximum: 220, unit: 'TPH', description: 'Steam Generation' },
  { parameter: 'drumPressure', minimum: 9.0, maximum: 13.0, unit: 'MPa', description: 'Steam Drum Pressure' },
  { parameter: 'superheatedSteamPressure', minimum: 8.0, maximum: 11.0, unit: 'MPa', description: 'Superheated Steam Pressure' },
  { parameter: 'steamTemperature', minimum: 500, maximum: 560, unit: '°C', description: 'Steam Temperature' },
  { parameter: 'feedWaterFlow', minimum: 160, maximum: 240, unit: 'TPH', description: 'Feed Water Flow' },
  { parameter: 'fuelConsumption', minimum: 12, maximum: 25, unit: 'T/hr', description: 'Fuel Consumption' },
  { parameter: 'furnaceTemperature', minimum: 1000, maximum: 1300, unit: '°C', description: 'Furnace Temperature' },
  { parameter: 'flueGasTemp', minimum: 280, maximum: 360, unit: '°C', description: 'Flue Gas Temperature' },
  { parameter: 'combustionEfficiency', minimum: 90, maximum: 99, unit: '%', description: 'Combustion Efficiency' },
  { parameter: 'tubeMetalTemp', minimum: 480, maximum: 580, unit: '°C', description: 'Water Tube Metal Temp' },
  { parameter: 'scalingProbability', minimum: 0, maximum: 3, unit: '%', description: 'Scaling Probability' },
  { parameter: 'tubeCorrosion', minimum: 0, maximum: 3, unit: '%', description: 'Tube Corrosion' }
];

const randomInRange = (min, max, decimals = 2) => {
  return Number((Math.random() * (max - min) + min).toFixed(decimals));
};

export const generateBoilerData = () => {
  const steamGeneration = randomInRange(195, 202);
  const drumPressure = randomInRange(11.0, 11.4);
  const superheatedSteamPressure = randomInRange(9.40, 9.55);
  const steamTemperature = randomInRange(538, 542);
  const feedWaterFlow = randomInRange(202, 208);
  const fuelConsumption = randomInRange(18.1, 18.7);

  const drum = {
    level: 'Normal',
    pressure: drumPressure,
    feedWaterTemp: randomInRange(225, 231),
    feedWaterFlow: feedWaterFlow
  };

  const furnace = {
    temperature: randomInRange(1160, 1176),
    oxygen: randomInRange(3.0, 3.4),
    flueGasTemp: randomInRange(314, 322),
    combustionEfficiency: randomInRange(96.5, 97.5)
  };

  const waterTube = {
    metalTemp: randomInRange(532, 540),
    expansion: randomInRange(0.78, 0.85),
    thermalStress: 'Low',
    wallThickness: randomInRange(18.6, 19.0)
  };

  const feedWaterSystem = {
    pumpCurrent: randomInRange(165, 171),
    pumpPressure: randomInRange(12.2, 12.6),
    valvePosition: randomInRange(80, 84),
    pumpVibration: randomInRange(1.9, 2.3)
  };

  const steamQuality = {
    purity: randomInRange(99.8, 99.95),
    moisture: randomInRange(0.06, 0.09),
    flow: steamGeneration
  };

  const energy = {
    boilerEfficiency: randomInRange(90.5, 91.8),
    heatRate: 'Normal',
    fuelConsumption: fuelConsumption
  };

  const chemistry = {
    pH: randomInRange(9.2, 9.4),
    conductivity: randomInRange(0.19, 0.23),
    TDS: 'Normal',
    silica: 'Normal'
  };

  const quality = {
    scalingProb: randomInRange(1.0, 1.4),
    tubeCorrosion: randomInRange(0.4, 0.8),
    steamMoistureRisk: randomInRange(0.3, 0.5),
    heatLoss: randomInRange(1.6, 2.0),
    steamQualityScore: randomInRange(98.5, 99.2)
  };

  const vision = {
    alerts: [
      { id: 1, type: 'Superheater Tube 12 Temperature Rising', severity: 'Medium', status: 'Active', time: '12:14' },
      { id: 2, type: 'Feed Pump Vibration High', severity: 'Low', status: 'Active', time: '12:19' },
      { id: 3, type: 'Economizer Outlet Temp High', severity: 'Critical', status: 'Active', time: '12:26' }
    ],
    summary: {
      objectsDetected: 32,
      normal: 26,
      warning: 4,
      critical: 2
    }
  };

  return {
    timestamp: new Date(),
    steamGeneration,
    drumPressure,
    superheatedSteamPressure,
    steamTemperature,
    feedWaterFlow,
    fuelConsumption,
    drum,
    furnace,
    waterTube,
    feedWaterSystem,
    steamQuality,
    energy,
    chemistry,
    quality,
    vision
  };
};

export const generateBoilerTimeSeries = (points = 25) => {
  const data = [];
  const now = Date.now();

  for (let i = points - 1; i >= 0; i--) {
    const timestamp = new Date(now - i * 3000);
    data.push({
      ...generateBoilerData(),
      timestamp,
    });
  }

  return data;
};

export const calculateBoilerHealthScore = (data, limits = defaultBoilerLimits) => {
  let score = 100;
  const deductions = {};

  limits.forEach(limit => {
    let value;
    if (limit.parameter === 'steamGeneration') value = data.steamGeneration;
    else if (limit.parameter === 'drumPressure') value = data.drumPressure;
    else if (limit.parameter === 'steamTemperature') value = data.steamTemperature;
    else if (limit.parameter === 'feedWaterFlow') value = data.feedWaterFlow;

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

export const calculateBoilerRUL = (healthScore) => {
  const factor = healthScore / 100;
  return {
    waterTube: Math.round(200 * factor * randomInRange(0.95, 1.02)),
    superheater: Math.round(250 * factor * randomInRange(0.96, 1.02)),
    economizer: Math.round(190 * factor * randomInRange(0.94, 1.01)),
    feedPump: Math.round(320 * factor * randomInRange(0.95, 1.02)),
    idFan: Math.round(290 * factor * randomInRange(0.95, 1.02)),
    fdFan: Math.round(310 * factor * randomInRange(0.96, 1.02)),
    safetyValve: Math.round(270 * factor * randomInRange(0.95, 1.02))
  };
};

export const getBoilerMachineStatus = (data) => {
  if (data.steamGeneration < 50) return 'Idle';
  if (data.superheatedSteamPressure > 10.5 || data.steamTemperature > 555) return 'Overload';
  return 'Running';
};

// Bathtub Curve dataset for Boiler Predictive Maintenance (Failure Rate vs Time)
export const bathtubCurveData = [
  { hour: 0, earlyFailure: 8.5, usefulLife: 1.0, wearOut: 0.5, total: 10.0 },
  { hour: 100, earlyFailure: 4.2, usefulLife: 1.0, wearOut: 0.5, total: 5.7 },
  { hour: 300, earlyFailure: 1.8, usefulLife: 1.0, wearOut: 0.6, total: 3.4 },
  { hour: 500, earlyFailure: 0.8, usefulLife: 1.0, wearOut: 0.7, total: 2.5 },
  { hour: 1000, earlyFailure: 0.2, usefulLife: 1.1, wearOut: 0.8, total: 2.1 },
  { hour: 2000, earlyFailure: 0.1, usefulLife: 1.1, wearOut: 1.0, total: 2.2 },
  { hour: 3000, earlyFailure: 0.1, usefulLife: 1.2, wearOut: 1.4, total: 2.7 },
  { hour: 4000, earlyFailure: 0.1, usefulLife: 1.2, wearOut: 2.8, total: 4.1 },
  { hour: 5000, earlyFailure: 0.1, usefulLife: 1.3, wearOut: 5.5, total: 6.9 },
  { hour: 6000, earlyFailure: 0.1, usefulLife: 1.3, wearOut: 9.8, total: 11.2 }
];

export const boilerMaintenanceLogs = [
  { date: '2026-07-15', issueType: 'Economizer Leak', actionTaken: 'Welded pinhole leak & pressure tested', component: 'Economizer Coil 4', downtime: 120 },
  { date: '2026-07-08', issueType: 'Feed Pump Vibration', actionTaken: 'Realigned pump shaft coupling', component: 'Boiler Feed Pump B', downtime: 60 },
  { date: '2026-06-28', issueType: 'Superheater Thermal Stress', actionTaken: 'Attemperator valve calibration', component: 'Superheater Outlet', downtime: 45 },
  { date: '2026-06-14', issueType: 'Soot Blower Jammed', actionTaken: 'Replaced drive motor gear', component: 'Soot Blower SB-02', downtime: 30 },
  { date: '2026-05-30', issueType: 'Burner Flame Imbalance', actionTaken: 'Cleaned fuel oil nozzle tip', component: 'Burner Assembly 1', downtime: 90 }
];

export const boilerParetoData = [
  { cause: 'Tube Scaling', count: 14, cumulative: 38 },
  { cause: 'Tube Corrosion', count: 9, cumulative: 62 },
  { cause: 'Gasket Leakage', count: 7, cumulative: 81 },
  { cause: 'Temp Deviation', count: 4, cumulative: 92 },
  { cause: 'Valve Wear', count: 3, cumulative: 100 }
];

export const boilerHistogramData = [
  { range: '9.2-9.3', count: 3 },
  { range: '9.3-9.4', count: 12 },
  { range: '9.4-9.5', count: 42 },
  { range: '9.5-9.6', count: 31 },
  { range: '9.6-9.7', count: 8 },
  { range: '9.7-9.8', count: 2 }
];

export const aiBoilerInsights = [
  "Superheater Tube 12 metal temperature trending +4.2°C above baseline. Attemperation spray recommended.",
  "Feed pump B bearing vibration frequency shift detected. Schedule alignment check in 15 days.",
  "Economizer outlet flue gas temperature elevated by 6°C indicating soot build-up. Soot blowing recommended.",
  "Water chemistry pH is optimal at 9.3. Scaling probability is low at 1.2%."
];

// Return status for all 18 boiler components
export const getBoilerComponentStatuses = (data, limits = defaultBoilerLimits) => {
  return [
    { name: 'Steam Drum', status: 'normal', details: { level: 'Normal', pressure: `${data.drumPressure} MPa`, temp: '320°C' } },
    { name: 'Water Wall Tubes', status: data.waterTube.metalTemp > 538 ? 'warning' : 'normal', details: { temp: `${data.waterTube.metalTemp}°C`, wall: `${data.waterTube.wallThickness} mm` } },
    { name: 'Superheater', status: 'warning', details: { temp: `${data.steamTemperature}°C`, pressure: `${data.superheatedSteamPressure} MPa` } },
    { name: 'Reheater', status: 'normal', details: { temp: '520°C', pressure: '2.4 MPa' } },
    { name: 'Economizer', status: 'critical', details: { outletTemp: '318°C', efficiency: '94%' } },
    { name: 'Air Preheater', status: 'normal', details: { gasOutTemp: '145°C', airInTemp: '35°C' } },
    { name: 'Feed Water Pump', status: 'warning', details: { current: `${data.feedWaterSystem.pumpCurrent} A`, vib: `${data.feedWaterSystem.pumpVibration} mm/s` } },
    { name: 'Feed Water Control Valve', status: 'normal', details: { pos: `${data.feedWaterSystem.valvePosition}%` } },
    { name: 'Safety Valve', status: 'normal', details: { setPressure: '11.8 MPa', status: 'Sealed' } },
    { name: 'Steam Outlet Header', status: 'normal', details: { pressure: `${data.superheatedSteamPressure} MPa` } },
    { name: 'ID Fan', status: 'normal', details: { current: '142 A', draft: '-15 mmWC' } },
    { name: 'FD Fan', status: 'normal', details: { current: '118 A', flow: '240 TPH' } },
    { name: 'PA Fan', status: 'normal', details: { current: '98 A', pressure: '8.2 kPa' } },
    { name: 'Burner Assembly', status: 'normal', details: { flame: 'Stable', ratio: '1:1.15' } },
    { name: 'Furnace', status: 'normal', details: { temp: `${data.furnace.temperature}°C`, draft: '-5 mmWC' } },
    { name: 'Ash Hopper', status: 'normal', details: { level: '35%', temp: '180°C' } },
    { name: 'Blowdown Line', status: 'normal', details: { status: 'Closed', TDS: 'Normal' } },
    { name: 'Soot Blower', status: 'normal', details: { cycle: 'Scheduled', status: 'Ready' } }
  ];
};
