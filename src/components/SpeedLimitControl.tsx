import React, { useState } from 'react';
import { Gauge, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { updateSpeedLimit } from '@/services/api';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface SpeedLimitControlProps {
  className?: string;
}

const SpeedLimitControl: React.FC<SpeedLimitControlProps> = ({ className }) => {
  const [speedLimit, setSpeedLimit] = useState(90);
  const [isLoading, setIsLoading] = useState(false);

  const handleUpdate = async () => {
    setIsLoading(true);
    try {
      const response = await updateSpeedLimit(speedLimit);
      if (response.success) {
        toast({
          title: "Speed limit updated",
          description: `New limit of ${speedLimit} km/h sent to device.`,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update speed limit.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("glass-card rounded-xl p-4", className)}>
      <div className="flex items-center gap-2 mb-4">
        <Gauge className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Speed Limit</h3>
      </div>

      <div className="space-y-6">
        <div className="text-center">
          <span className={cn(
            "text-5xl font-bold font-mono",
            speedLimit > 120 ? "text-destructive" :
            speedLimit > 100 ? "text-warning" : "text-primary"
          )}>
            {speedLimit}
          </span>
          <span className="text-lg text-muted-foreground ml-2">km/h</span>
        </div>

        <Slider
          value={[speedLimit]}
          onValueChange={(value) => setSpeedLimit(value[0])}
          min={30}
          max={200}
          step={5}
          className="py-4"
        />

        <div className="flex justify-between text-xs text-muted-foreground">
          <span>30 km/h</span>
          <span>200 km/h</span>
        </div>

        <Button
          onClick={handleUpdate}
          variant="outline"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Updating...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Update Device
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default SpeedLimitControl;
