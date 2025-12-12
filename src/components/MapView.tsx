import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import { LatLngExpression, DivIcon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Gauge } from 'lucide-react';
import { LocationData } from '@/services/mockData';
import { cn } from '@/lib/utils';

interface MapViewProps {
  location: LocationData | null;
  className?: string;
}

// Component to update map center when location changes
const MapUpdater: React.FC<{ center: LatLngExpression; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

const MapView: React.FC<MapViewProps> = ({ location, className }) => {
  const [destination] = useState<{ lat: number; lng: number } | null>(null);
  
  // Default center (Tunisia - Tunis)
  const defaultCenter: LatLngExpression = [36.8065, 10.1815];
  const mapCenter: LatLngExpression = location 
    ? [location.lat, location.lng] 
    : defaultCenter;

  // Create custom marker icons
  const vehicleIcon = new DivIcon({
    html: `<div style="background: #3b82f6; border-radius: 50%; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
    </div>`,
    className: 'custom-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

  const destinationIcon = new DivIcon({
    html: `<div style="background: #ef4444; border-radius: 50%; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
    </div>`,
    className: 'custom-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

  // Create polyline path if both location and destination exist
  const pathPositions: LatLngExpression[] = location && destination 
    ? [[location.lat, location.lng], [destination.lat, destination.lng]]
    : [];

  // Debug logging
  console.log('🗺 MapView render - location:', location ? `${location.lat}, ${location.lng}` : 'null', 'destination:', destination ? `${destination.lat}, ${destination.lng}` : 'null');

  return (
    <div className={cn("glass-card rounded-xl overflow-hidden", className)}>
      <div className="p-4 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <h3 className="font-semibold text-foreground">Live Tracking</h3>
        </div>
        {location && (
          <div className="flex items-center gap-4 text-sm">
            <span className="text-muted-foreground">
              Device: <span className="text-foreground font-mono">{location.deviceId}</span>
            </span>
          </div>
        )}
      </div>
      
      <div className="relative h-[400px] bg-secondary/30">
        <MapContainer
          center={defaultCenter}
          zoom={8}
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {location && (
            <>
              <MapUpdater center={mapCenter} zoom={13} />
              <Marker position={[location.lat, location.lng]} icon={vehicleIcon} />
            </>
          )}
          
          {destination && (
            <Marker position={[destination.lat, destination.lng]} icon={destinationIcon} />
          )}
          
          {pathPositions.length > 0 && (
            <Polyline positions={pathPositions} color="#f97316" weight={4} />
          )}
        </MapContainer>

        {/* Map info overlay */}
        <div className="absolute bottom-4 left-4 right-4 flex justify-between z-[1000] pointer-events-none">
          <div className="glass-card px-3 py-2 rounded-lg flex items-center gap-2 pointer-events-auto">
            <MapPin className="w-4 h-4 text-primary" />
            {location ? (
              <span className="font-mono text-sm">
                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
              </span>
            ) : (
              <span className="text-muted-foreground text-sm">Waiting for signal...</span>
            )}
          </div>
          
          {location && (() => {
            let speedColor = "text-success";
            if (location.speed > 120) {
              speedColor = "text-destructive";
            } else if (location.speed > 90) {
              speedColor = "text-warning";
            }
            
            return (
              <div className="glass-card px-3 py-2 rounded-lg flex items-center gap-2 pointer-events-auto">
                <Gauge className="w-4 h-4 text-primary" />
                <span className={cn("font-mono text-sm font-semibold", speedColor)}>
                  {location.speed} km/h
                </span>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

export default MapView;
