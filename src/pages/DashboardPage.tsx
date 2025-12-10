import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, Navigation, Wifi, Clock } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import MapView from '@/components/MapView';
import AlertsTable from '@/components/AlertsTable';
import SendDestinationForm from '@/components/SendDestinationForm';
import SpeedLimitControl from '@/components/SpeedLimitControl';
import StatsCard from '@/components/StatsCard';
import { fetchCurrentLocation, fetchSpeedAlerts, acknowledgeAlert } from '@/services/api';
import { LocationData, SpeedAlert } from '@/services/mockData';
import { REFRESH_INTERVALS } from '@/utils/constants';

const DashboardPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [location, setLocation] = useState<LocationData | null>(null);
  const [alerts, setAlerts] = useState<SpeedAlert[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Fetch location data
  useEffect(() => {
    const fetchLocation = async () => {
      const response = await fetchCurrentLocation();
      if (response.success && response.data) {
        setLocation(response.data);
        setLastUpdate(new Date());
      }
    };

    fetchLocation();
    const interval = setInterval(fetchLocation, REFRESH_INTERVALS.location);
    return () => clearInterval(interval);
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
    return () => clearInterval(interval);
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
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 text-success text-sm">
                <Wifi className="w-4 h-4" />
                <span className="font-medium">Connected</span>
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
                  variant={location && location.speed > 120 ? 'destructive' : location && location.speed > 90 ? 'warning' : 'success'}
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
