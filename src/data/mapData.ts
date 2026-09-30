export const mapCenter: [number, number] = [25.4300, 81.8700]; // Near Prayagraj, UP

// Mock GeoJSON for Hyacinth patches (Polygons along river banks)
export const hyacinthPatches = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { density: 'Very High', area: '12.4 ha', station: 'Sangam' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [81.878, 25.428],
          [81.882, 25.429],
          [81.885, 25.426],
          [81.880, 25.424],
          [81.878, 25.428]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { density: 'High', area: '8.2 ha', station: 'Daraganj' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [81.865, 25.445],
          [81.870, 25.448],
          [81.873, 25.442],
          [81.868, 25.440],
          [81.865, 25.445]
        ]]
      }
    },
    {
      type: 'Feature',
      properties: { density: 'Moderate', area: '15.6 ha', station: 'Naini' },
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [81.850, 25.410],
          [81.858, 25.415],
          [81.860, 25.408],
          [81.855, 25.405],
          [81.850, 25.410]
        ]]
      }
    }
  ]
};

export const monitoringStations = [
  { id: 'PRY-01', name: 'Naini', coordinates: [25.412, 81.855], coverage: 42.5, status: 'Moderate' },
  { id: 'PRY-02', name: 'Daraganj', coordinates: [25.445, 81.868], coverage: 78.2, status: 'High' },
  { id: 'PRY-03', name: 'Sangam', coordinates: [25.426, 81.880], coverage: 92.4, status: 'Very High' },
  { id: 'PRY-04', name: 'Phaphamau', coordinates: [25.485, 81.875], coverage: 24.6, status: 'Low' },
  { id: 'PRY-05', name: 'Jhunsi', coordinates: [25.435, 81.905], coverage: 55.1, status: 'High' },
];

export const getDensityColor = (density: string) => {
  switch (density) {
    case 'Very High': return '#D96B6B'; // Red
    case 'High': return '#E4A044';      // Orange
    case 'Moderate': return '#FACC15';  // Yellow
    case 'Low': return '#59A978';       // Green
    default: return '#3388ff';
  }
};
