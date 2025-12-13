import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, Navigation, Wifi, Clock } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import MapView from '@/components/MapView';
import AlertsTable from '@/components/AlertsTable';
import SendDestinationForm from '@/components/SendDestinationForm';
import SpeedLimitControl from '@/components/SpeedLimitControl';
import StatsCard from '@/components/StatsCard';
import SecurityStatus from '@/components/SecurityStatus';
import { fetchSpeedAlerts, acknowledgeAlert } from '@/services/api';
import { LocationData, SpeedAlert } from '@/services/mockData';
import ws from '@/services/ws';
import { REFRESH_INTERVALS } from '@/utils/constants';
import { toast } from '@/hooks/use-toast';

const DashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [location, setLocation] = useState<LocationData | null>(null);
  const [alerts, setAlerts] = useState<SpeedAlert[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isConnected, setIsConnected] = useState(false);
  const [mobileConnected, setMobileConnected] = useState(false);

  // Track WebSocket connection status
  useEffect(() => {
    const unsubStatus = ws.onStatusChange((connected) => {
      setIsConnected(connected);
      console.log('WebSocket status:', connected ? 'Connected ✓' : 'Disconnected ✗');
    });
    
    return unsubStatus;
  }, []);
  
  // Track mobile device connection status
  useEffect(() => {
    const unsub = ws.on('mobileStatus', (env) => {
      const payload = env.payload as { connected: boolean };
      setMobileConnected(payload.connected);
      console.log('📱 Mobile status:', payload.connected ? 'Connected ✓' : 'Disconnected ✗');
    });
    
    return unsub;
  }, []);

  // Fetch location data - ONLY VIA WEBSOCKET (no polling)
  useEffect(() => {
    console.log('🚀 Dashboard mounted - waiting for live location data...');
    
    // Subscribe to live location updates via WebSocket
    const unsub = ws.on('location', (env) => {
      try {
        const p = env.payload;
        console.log('📍 Location update received:', p);
        
        // Check if mobile is connected (location data means mobile is sending)
        const envObj = env as Record<string, unknown>;
        if (envObj.mobileConnected === true) {
          setMobileConnected(true);
        }
        
        if (typeof p === 'object' && p !== null) {
          const obj = p as Record<string, unknown>;
          if (typeof obj.lat === 'number' && typeof obj.lng === 'number') {
            // Ensure timestamp is a Date object
            const location = {
              ...obj,
              timestamp: obj.timestamp instanceof Date ? obj.timestamp : new Date(obj.timestamp as string | number)
            } as LocationData;
            console.log('✓ Location set:', location.lat, location.lng, 'Speed:', location.speed);
            setLocation(location);
            setLastUpdate(new Date(env.timestamp));
          } else {
            console.warn('⚠ Invalid location data:', obj);
          }
        }
      } catch (err) {
        console.error('❌ WS location handler error', err);
      }
    });

    return () => {
      unsub();
    };
  }, []);

  // Fetch alerts data
  useEffect(() => {
    const fetchAlerts = async () => {
      const response = await fetchSpeedAlerts();
      if (response.success && response.data) {
        setAlerts(response.data);
      }
    };

    fetchAlerts();
    const interval = setInterval(fetchAlerts, REFRESH_INTERVALS.alerts);

    // Subscribe to live alert events
    const unsubAlert = ws.on('alert', (env) => {
      try {
        const p = env.payload;
        if (typeof p === 'object' && p !== null) {
          const obj = p as Record<string, unknown>;
          if (typeof obj.id === 'string') {
            // Ensure timestamp is a Date object
            const alert = {
              ...obj,
              timestamp: obj.timestamp instanceof Date ? obj.timestamp : new Date(obj.timestamp as string | number)
            } as SpeedAlert;
            setAlerts((prev) => [alert, ...prev].slice(0, 100));
            
            // Show toast notification for new alert
            toast({
              title: '⚠️ Speed Limit Exceeded!',
              description: `Vehicle traveling at ${alert.speed.toFixed(0)} km/h (limit: ${alert.speedLimit} km/h)`,
              variant: 'destructive',
            });
            
            // Play alert sound if available
            if (typeof Audio !== 'undefined') {
              try {
                const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBCl+zPLTgjMGHm7A7+OZUQ8NSKXh8Ll');
                audio.volume = 0.3;
                audio.play().catch(() => {}); // Ignore if autoplay is blocked
              } catch {
                console.debug('Audio playback not supported');
              }
            }
          }
        }
      } catch (err) {
        console.debug('WS alert handler error', err);
      }
    });

    return () => {
      clearInterval(interval);
      unsubAlert();
    };
  }, []);

  const handleAcknowledge = async (alertId: string) => {
    const response = await acknowledgeAlert(alertId);
    if (response.success) {
      setAlerts(prev => 
        prev.map(alert => 
          alert.id === alertId ? { ...alert, acknowledged: true } : alert
        )
      );
    }
  };

  const unacknowledgedCount = alerts.filter(a => !a.acknowledged).length;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl border-b border-border/50 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                {activeTab === 'dashboard' && 'Dashboard'}
                {activeTab === 'map' && 'Live Map'}
                {activeTab === 'alerts' && 'Speed Alerts'}
                {activeTab === 'settings' && 'Settings'}
              </h2>
              <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                <Clock className="w-3.5 h-3.5" />
                Last update: {lastUpdate.toLocaleTimeString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
                (() => {
                  if (isConnected && mobileConnected) return 'bg-success/10 text-success';
                  if (isConnected) return 'bg-warning/10 text-warning';
                  return 'bg-destructive/10 text-destructive';
                })()
              }`}>
                <Wifi className="w-4 h-4" />
                <span className="font-medium">
                  {(() => {
                    if (isConnected && mobileConnected) return 'Mobile Connected';
                    if (isConnected) return 'Dashboard Connected';
                    return 'Disconnected';
                  })()}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                  title="Current Speed"
                  value={location ? `${location.speed} km/h` : '--'}
                  subtitle="Real-time tracking"
                  icon={Activity}
                  variant={(() => {
                    if (!location) return 'default';
                    if (location.speed > 120) return 'destructive';
                    if (location.speed > 90) return 'warning';
                    return 'success';
                  })()}
                />
                <StatsCard
                  title="Active Alerts"
                  value={unacknowledgedCount}
                  subtitle="Requires attention"
                  icon={AlertTriangle}
                  variant={unacknowledgedCount > 0 ? 'destructive' : 'default'}
                />
                <StatsCard
                  title="Device Status"
                  value="Online"
                  subtitle="Signal strength: Excellent"
                  icon={Wifi}
                  variant="success"
                />
                <StatsCard
                  title="Trip Distance"
                  value="247 km"
                  subtitle="Since last reset"
                  icon={Navigation}
                />
              </div>

              {/* Main content grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <MapView location={location} />
                </div>
                <div className="space-y-6">
                  <SecurityStatus 
                    wsConnected={isConnected} 
                    mobileConnected={mobileConnected}
                    sshEnabled={false}
                  />
                  <SendDestinationForm />
                  <SpeedLimitControl />
                </div>
              </div>

              {/* Alerts table */}
              <AlertsTable 
                alerts={alerts.slice(0, 5)} 
                onAcknowledge={handleAcknowledge} 
              />
            </div>
          )}

          {activeTab === 'map' && (
            <div className="animate-fade-in">
              <MapView location={location} className="h-[calc(100vh-180px)]" />
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="animate-fade-in">
              <AlertsTable alerts={alerts} onAcknowledge={handleAcknowledge} />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-fade-in space-y-6">
              <div className="glass-card rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4">SSH Configuration</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  To enable SSH communication with the mobile app, you need to set up Lovable Cloud 
                  and configure your SSH keys as secrets.
                </p>
                <div className="p-4 rounded-lg bg-secondary/30 border border-border/50">
                  <p className="text-sm font-mono text-muted-foreground">
                    SSH_PRIVATE_KEY • SSH_HOST • SSH_PORT • SSH_USER
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SendDestinationForm />
                <SpeedLimitControl />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
