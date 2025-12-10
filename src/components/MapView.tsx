import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Gauge } from 'lucide-react';
import { LocationData } from '@/services/mockData';
import { cn } from '@/lib/utils';

interface MapViewProps {
  location: LocationData | null;
  className?: string;
}

const MapView: React.FC<MapViewProps> = ({ location, className }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  // For now, display a styled placeholder map
  // Mapbox integration requires API key setup via Lovable Cloud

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
      
      <div ref={mapRef} className="relative h-[400px] bg-secondary/30">
        {/* Styled map placeholder with grid pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" className="text-primary" />
          </svg>
        </div>

        {/* Center indicator */}
        {location && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              {/* Pulse ring */}
              <div className="absolute -inset-4 rounded-full bg-primary/20 animate-ping" />
              <div className="absolute -inset-8 rounded-full bg-primary/10 animate-pulse" />
              
              {/* Vehicle marker */}
              <div 
                className="relative w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/50"
                style={{ transform: `rotate(${location.heading}deg)` }}
              >
                <Navigation className="w-6 h-6 text-primary-foreground" />
              </div>
            </div>
          </div>
        )}

        {/* Map info overlay */}
        <div className="absolute bottom-4 left-4 right-4 flex justify-between">
          <div className="glass-card px-3 py-2 rounded-lg flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" />
            {location ? (
              <span className="font-mono text-sm">
                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
              </span>
            ) : (
              <span className="text-muted-foreground text-sm">Waiting for signal...</span>
            )}
          </div>
          
          {location && (
            <div className="glass-card px-3 py-2 rounded-lg flex items-center gap-2">
              <Gauge className="w-4 h-4 text-primary" />
              <span className={cn(
                "font-mono text-sm font-semibold",
                location.speed > 120 ? "text-destructive" : 
                location.speed > 90 ? "text-warning" : "text-success"
              )}>
                {location.speed} km/h
              </span>
            </div>
          )}
        </div>

        {/* Setup notice */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2">
          <div className="glass-card px-4 py-2 rounded-full text-xs text-muted-foreground">
            Add Mapbox token in Cloud settings for full map
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;
