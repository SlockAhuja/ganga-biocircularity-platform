export const kpiData = [
  {
    title: 'Hyacinth Coverage',
    value: '38.6',
    unit: 'ha',
    trend: '+12%',
    description: 'Current Area',
    iconName: 'MapPin'
  },
  {
    title: 'Estimated Biomass',
    value: '1,245',
    unit: 't',
    trend: 'High',
    description: 'Total Potential',
    iconName: 'Leaf'
  },
  {
    title: 'Biogas Potential',
    value: '3.2M',
    unit: 'm³',
    trend: '+2.1%',
    description: 'Estimated Yield',
    iconName: 'Flame'
  },
  {
    title: 'Resource Recovery',
    value: '78.6',
    unit: '%',
    trend: '+4.2%',
    description: 'Circularity Index',
    iconName: 'Recycle'
  }
];

export const insightData = [
  {
    title: 'High-density cluster',
    value: '11.83 ha',
    description: 'Concentrated vegetation detected in Monitoring Zone 07.',
    iconName: 'Target',
    color: 'red'
  },
  {
    title: 'Biomass opportunity',
    value: '126.3 tonnes',
    description: 'Estimated recoverable biomass in selected zone.',
    iconName: 'Leaf',
    color: 'green'
  },
  {
    title: 'Seasonal trend',
    value: '+28%',
    description: 'Demonstration increase compared with previous observation.',
    iconName: 'TrendingUp',
    color: 'orange'
  },
  {
    title: 'Mapping confidence',
    value: '93.4%',
    description: 'Demonstration classification confidence.',
    iconName: 'ShieldCheck',
    color: 'blue'
  }
];

export const waterQualityData = [
  { parameter: 'pH', value: 7.6, unit: '—', status: 'Good' },
  { parameter: 'DO', value: 5.1, unit: 'mg/L', status: 'Moderate' },
  { parameter: 'BOD', value: 3.8, unit: 'mg/L', status: 'Good' },
  { parameter: 'COD', value: 18.6, unit: 'mg/L', status: 'Moderate' },
  { parameter: 'TSS', value: 32.4, unit: 'mg/L', status: 'Poor' },
];

export const contaminantData = [
  { parameter: 'Cr', concentration: 1.25, factor: 0.73, status: 'Low' },
  { parameter: 'Pb', concentration: 2.18, factor: 0.65, status: 'Low' },
  { parameter: 'Cd', concentration: 0.35, factor: 0.62, status: 'Low' },
  { parameter: 'Ni', concentration: 1.82, factor: 0.70, status: 'Low' },
  { parameter: 'Hg', concentration: 0.08, factor: 0.55, status: 'Low' },
  { parameter: 'As', concentration: 0.42, factor: 0.60, status: 'Low' },
  { parameter: 'Zn', concentration: 12.6, factor: 0.58, status: 'Acceptable' },
  { parameter: 'Cu', concentration: 5.14, factor: 0.61, status: 'Acceptable' },
];

export const trendData = [
  { name: 'Jun', bod: 4.2, do: 4.8 },
  { name: 'Jul', bod: 4.5, do: 4.5 },
  { name: 'Aug', bod: 4.0, do: 4.9 },
  { name: 'Sep', bod: 3.8, do: 5.1 },
  { name: 'Oct', bod: 3.5, do: 5.4 },
];

export const economicsData = [
  { name: 'Collection & Transport', cost: 3.25, type: 'Expense' },
  { name: 'Processing Cost', cost: 4.10, type: 'Expense' },
  { name: 'Energy Revenue (Biogas)', cost: 3.80, type: 'Revenue' },
  { name: 'Fertilizer Revenue', cost: 4.20, type: 'Revenue' },
  { name: 'Other Product Revenue', cost: 1.50, type: 'Revenue' },
];

export const bioenergyData = [
  { name: 'BMP', value: 312 },
  { name: 'Biogas Yield', value: 580 },
  { name: 'Energy Potential', value: 1620 },
  { name: 'Bio-CNG', value: 118 },
];
