export const kpiData = {
  biomassMonitored: { value: '8,450', unit: 'kg/day', trend: '+12.4%', sparkline: [10, 15, 20, 25, 30, 25, 35], status: 'High' },
  hyacinthCoverage: { value: '38.6', unit: 'ha', trend: '-5.2%', sparkline: [40, 42, 39, 38.6, 37, 39, 38.6], status: 'Moderate' },
  biogasPotential: { value: '3.2M', unit: 'm³', trend: '+8.1%', sparkline: [2.8, 2.9, 3.0, 3.1, 3.2, 3.1, 3.2], status: 'Optimal' },
  resourceRecovery: { value: '78.6', unit: '%', trend: '+2.4%', sparkline: [70, 72, 75, 76, 78, 77, 78.6], status: 'Improving' },
  ghgReduction: { value: '421', unit: 'tCO₂e', trend: '+15.2%', sparkline: [300, 350, 380, 400, 410, 420, 421], status: 'Excellent' },
  economicValue: { value: '12.85', unit: 'Lakh ₹', trend: '+9.8%', sparkline: [10, 10.5, 11, 11.8, 12, 12.5, 12.85], status: 'Profitable' }
};

export const mapZones = [
  {
    id: 'zone-01',
    name: 'Monitoring Zone 01',
    coordinates: [25.4358, 81.8463], // Near Prayagraj
    area: 12.5,
    coverageHa: 4.2,
    coveragePercent: 33.6,
    estimatedBiomass: 45.1,
    confidence: 88.5,
    density: 'Low' // Low, Moderate, High, Very High
  },
  {
    id: 'zone-07',
    name: 'Monitoring Zone 07',
    coordinates: [25.4300, 81.8500],
    area: 18.42,
    coverageHa: 11.83,
    coveragePercent: 64.2,
    estimatedBiomass: 126.3,
    confidence: 93.4,
    density: 'High'
  },
  {
    id: 'zone-12',
    name: 'Monitoring Zone 12',
    coordinates: [25.4250, 81.8600],
    area: 25.1,
    coverageHa: 20.5,
    coveragePercent: 81.6,
    estimatedBiomass: 218.4,
    confidence: 95.1,
    density: 'Very High'
  },
  {
    id: 'zone-15',
    name: 'Monitoring Zone 15',
    coordinates: [25.4400, 81.8400],
    area: 15.0,
    coverageHa: 7.5,
    coveragePercent: 50.0,
    estimatedBiomass: 80.0,
    confidence: 90.0,
    density: 'Moderate'
  }
];

export const timeSeriesData = [
  { month: 'Apr', area: 12.4, biomass: 130, coverage: 25 },
  { month: 'May', area: 18.2, biomass: 195, coverage: 35 },
  { month: 'Jun', area: 26.5, biomass: 280, coverage: 48 },
  { month: 'Jul', area: 38.6, biomass: 410, coverage: 65 },
  { month: 'Aug', area: 42.1, biomass: 450, coverage: 72 },
  { month: 'Sep', area: 35.4, biomass: 375, coverage: 58 },
];

export const riverQualityData = {
  pH: '7.6',
  DO: '5.1 mg/L',
  BOD: '3.8 mg/L',
  COD: '18.6 mg/L',
  TSS: '32.4 mg/L'
};

export const biomassAssessment = {
  freshBiomass: '8,450 kg/day',
  moisture: '92.1%',
  totalSolids: '7.9%',
  volatileSolids: '72.3%',
  cnRatio: '24.6'
};

export const bioenergyPotential = {
  biogasPotential: '312 m³ CH₄/g VS',
  methaneYield: '61.2%',
  energyPotential: '1,620 kWh/tonne',
  bioCngPotential: '118 Nm³/tonne'
};

export const economicsData = {
  costs: {
    collection: 3.25,
    processing: 4.10,
  },
  revenue: {
    energy: 3.80,
    fertilizer: 4.20,
    other: 1.50
  },
  netBenefit: 5.35 // Lakhs
};

export const environmentalImpact = {
  ghgReduction: '421 tCO₂e',
  wasteDiversion: '125.4 tonnes',
  nutrientRecovery: '215.6 kg',
  waterQuality: 'Improving'
};
