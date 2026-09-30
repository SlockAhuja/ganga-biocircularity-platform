import { useState } from 'react';
import { Layers } from 'lucide-react';
import { MapContainer, TileLayer, Polygon } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { mapZones } from '../../data/mockData';

export default function BeforeAfterMap() {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  // Generate an approximate polygon around a center coordinate
  const generatePolygon = (lat: number, lng: number, size: number): [number, number][] => {
    return [
      [lat - size, lng - size],
      [lat + size, lng - size],
      [lat + size, lng + size],
      [lat - size, lng + size],
    ];
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setSliderPosition((x / rect.width) * 100);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const touch = e.touches[0];
    const x = Math.max(0, Math.min(touch.clientX - rect.left, rect.width));
    setSliderPosition((x / rect.width) * 100);
  };

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-main-text flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary" />
          Intervention Comparison (Before / After)
        </h2>
        <div className="flex gap-4 text-sm font-medium">
          <span className="text-secondary-text">Before: 82 ha</span>
          <span className="text-primary">After: 38 ha</span>
        </div>
      </div>

      <div 
        className="relative h-[400px] w-full rounded-lg overflow-hidden border border-border select-none"
        onMouseMove={handleMouseMove}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onTouchMove={handleTouchMove}
        onTouchEnd={() => setIsDragging(false)}
      >
        {/* Map Base (Before) */}
        <div className="absolute inset-0">
          <MapContainer 
            center={[25.4358, 81.8463]} 
            zoom={14} 
            zoomControl={false}
            scrollWheelZoom={false}
            dragging={false}
            doubleClickZoom={false}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
            {/* Before Polygons (Simulated wider spread) */}
            {mapZones.map((zone) => (
              <Polygon 
                key={`before-${zone.id}`}
                positions={generatePolygon(zone.coordinates[0], zone.coordinates[1], 0.008)} // Larger size
                pathOptions={{ color: '#D96B6B', fillColor: '#D96B6B', fillOpacity: 0.6, weight: 1 }}
              />
            ))}
          </MapContainer>
          <div className="absolute top-4 left-4 z-[400] bg-black/50 text-white px-3 py-1 rounded text-sm font-bold backdrop-blur-sm">BEFORE (APR 2026)</div>
        </div>

        {/* Map Overlay (After) */}
        <div 
          className="absolute inset-0 border-r-2 border-white pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
        >
          <div className="absolute inset-0 w-full h-full pointer-events-auto">
            <MapContainer 
              center={[25.4358, 81.8463]} 
              zoom={14} 
              zoomControl={false}
              scrollWheelZoom={false}
              dragging={false}
              doubleClickZoom={false}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
              {/* After Polygons (Simulated reduced spread) */}
              {mapZones.map((zone) => (
                <Polygon 
                  key={`after-${zone.id}`}
                  positions={generatePolygon(zone.coordinates[0], zone.coordinates[1], 0.003)} // Smaller size
                  pathOptions={{ color: '#5BAE7A', fillColor: '#5BAE7A', fillOpacity: 0.6, weight: 1 }}
                />
              ))}
            </MapContainer>
          </div>
          <div className="absolute top-4 left-4 z-[400] bg-primary/80 text-white px-3 py-1 rounded text-sm font-bold backdrop-blur-sm">AFTER (SEP 2026)</div>
        </div>

        {/* Slider Handle */}
        <div 
          className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-[500] flex items-center justify-center pointer-events-auto shadow-md"
          style={{ left: `calc(${sliderPosition}% - 2px)` }}
          onMouseDown={() => setIsDragging(true)}
          onTouchStart={() => setIsDragging(true)}
        >
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg border border-gray-200">
            <div className="flex gap-1">
              <div className="w-0.5 h-3 bg-gray-400 rounded-full"></div>
              <div className="w-0.5 h-3 bg-gray-400 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
