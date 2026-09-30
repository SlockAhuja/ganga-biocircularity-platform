export const kpiData = {
  biomassMonitored: '8,450 kg/day',
  hyacinthCoverage: '38.6 ha',
  biogasPotential: '3.2M m³',
  resourceRecovery: '78.6%',
  ghgReduction: '421 tCO₂e',
  economicValue: '₹12.85 L'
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
