import React, { useState } from 'react';
import { Send, MapPin, Navigation, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { sendDestination } from '@/services/api';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface SendDestinationFormProps {
  className?: string;
}

const SendDestinationForm: React.FC<SendDestinationFormProps> = ({ className }) => {
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [label, setLabel] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);

    if (isNaN(latNum) || isNaN(lngNum)) {
      toast({
        title: "Invalid coordinates",
        description: "Please enter valid latitude and longitude values.",
        variant: "destructive",
      });
      return;
    }

    if (latNum < -90 || latNum > 90 || lngNum < -180 || lngNum > 180) {
      toast({
        title: "Coordinates out of range",
        description: "Latitude must be between -90 and 90, longitude between -180 and 180.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await sendDestination({ lat: latNum, lng: lngNum, label: label || undefined });
      
      if (response.success) {
        toast({
          title: "Destination sent",
          description: `Coordinates (${latNum.toFixed(4)}, ${lngNum.toFixed(4)}) sent to device.`,
        });
        setLat('');
        setLng('');
        setLabel('');
      } else {
        throw new Error(response.error || 'Failed to send destination');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send destination. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const presetLocations = [
    { name: 'Tunis Center', lat: 36.8065, lng: 10.1815 },
    { name: 'Carthage', lat: 36.8531, lng: 10.3231 },
    { name: 'Sousse', lat: 35.8256, lng: 10.6411 },
    { name: 'Sfax', lat: 34.7406, lng: 10.7603 },
  ];

  return (
    <div className={cn("glass-card rounded-xl p-4", className)}>
      <div className="flex items-center gap-2 mb-4">
        <Navigation className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Send Destination</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="lat" className="text-xs text-muted-foreground">Latitude</Label>
            <Input
              id="lat"
              type="text"
              placeholder="48.8566"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="font-mono bg-secondary/50 border-border/50"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lng" className="text-xs text-muted-foreground">Longitude</Label>
            <Input
              id="lng"
              type="text"
              placeholder="2.3522"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="font-mono bg-secondary/50 border-border/50"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="label" className="text-xs text-muted-foreground">Label (optional)</Label>
          <Input
            id="label"
            type="text"
            placeholder="Destination name..."
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="bg-secondary/50 border-border/50"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Quick select</Label>
          <div className="flex flex-wrap gap-2">
            {presetLocations.map((loc) => (
              <button
                key={loc.name}
                type="button"
                onClick={() => {
                  setLat(loc.lat.toString());
                  setLng(loc.lng.toString());
                  setLabel(loc.name);
                }}
                className="px-3 py-1.5 text-xs rounded-full bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-colors flex items-center gap-1.5"
              >
                <MapPin className="w-3 h-3" />
                {loc.name}
              </button>
            ))}
          </div>
        </div>

        <Button 
          type="submit" 
          variant="glow" 
          className="w-full"
          disabled={isLoading || !lat || !lng}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Send to Device
            </>
          )}
        </Button>
      </form>
    </div>
  );
};

export default SendDestinationForm;
