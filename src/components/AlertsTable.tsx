import React from 'react';
import { AlertTriangle, CheckCircle, MapPin, Clock } from 'lucide-react';
import { SpeedAlert } from '@/services/mockData';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AlertsTableProps {
  alerts: SpeedAlert[];
  onAcknowledge: (alertId: string) => void;
  className?: string;
}

const AlertsTable: React.FC<AlertsTableProps> = ({ alerts, onAcknowledge, className }) => {
  const formatTime = (timestamp: Date | string | number) => {
    try {
      const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
      if (Number.isNaN(date.getTime())) {
        return 'Invalid time';
      }
      return new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(date);
    } catch (error) {
      console.warn('Error formatting time:', error, timestamp);
      return 'Invalid time';
    }
  };

  const formatDate = (timestamp: Date | string | number) => {
    try {
      const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
      if (Number.isNaN(date.getTime())) {
        return 'Invalid date';
      }
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
      }).format(date);
    } catch (error) {
      console.warn('Error formatting date:', error, timestamp);
      return 'Invalid date';
    }
  };

  return (
    <div className={cn("glass-card rounded-xl overflow-hidden", className)}>
      <div className="p-4 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-warning" />
          <h3 className="font-semibold text-foreground">Speed Alerts</h3>
          <span className="ml-2 px-2 py-0.5 rounded-full bg-destructive/20 text-destructive text-xs font-medium">
            {alerts.filter(a => !a.acknowledged).length} new
          </span>
        </div>
        <span className="text-xs text-muted-foreground">Live updates</span>
      </div>

      <div className="max-h-[400px] overflow-y-auto">
        <table className="w-full">
          <thead className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border/50">
            <tr className="text-xs text-muted-foreground uppercase tracking-wider">
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Time</th>
              <th className="px-4 py-3 text-left font-medium">Speed</th>
              <th className="px-4 py-3 text-left font-medium">Location</th>
              <th className="px-4 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {alerts.map((alert, index) => (
              <tr 
                key={alert.id}
                className={cn(
                  "transition-colors hover:bg-secondary/30",
                  !alert.acknowledged && "bg-destructive/5",
                  index === 0 && !alert.acknowledged && "animate-pulse-glow"
                )}
              >
                <td className="px-4 py-3">
                  {alert.acknowledged ? (
                    <CheckCircle className="w-5 h-5 text-success" />
                  ) : (
                    <div className="relative">
                      <AlertTriangle className="w-5 h-5 text-destructive" />
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full animate-ping" />
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    <div>
                      <div className="font-mono text-sm">{formatTime(alert.timestamp)}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(alert.timestamp)}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "font-mono font-bold text-lg",
                      alert.speed > alert.speedLimit + 30 ? "text-destructive" : "text-warning"
                    )}>
                      {alert.speed}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      / {alert.speedLimit} km/h
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-20 bg-secondary rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all",
                        alert.speed > alert.speedLimit + 30 ? "bg-destructive" : "bg-warning"
                      )}
                      style={{ width: `${Math.min(100, (alert.speed / alert.speedLimit) * 70)}%` }}
                    />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    <span className="font-mono text-xs">
                      {alert.lat.toFixed(4)}, {alert.lng.toFixed(4)}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  {!alert.acknowledged && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onAcknowledge(alert.id)}
                      className="text-xs"
                    >
                      Acknowledge
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {alerts.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No speed alerts recorded</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertsTable;
