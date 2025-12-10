export interface LocationData {
  lat: number;
  lng: number;
  timestamp: Date;
  speed: number;
  heading: number;
  deviceId: string;
}

export interface SpeedAlert {
  id: string;
  timestamp: Date;
  speed: number;
  speedLimit: number;
  lat: number;
  lng: number;
  deviceId: string;
  acknowledged: boolean;
}

// Simulated device path around Paris
const parisPath = [
  { lat: 48.8566, lng: 2.3522 },
  { lat: 48.8606, lng: 2.3376 },
  { lat: 48.8738, lng: 2.2950 },
  { lat: 48.8867, lng: 2.3431 },
  { lat: 48.8530, lng: 2.3499 },
];

let currentPathIndex = 0;
let currentSpeed = 45;

export const generateMockLocation = (): LocationData => {
  const baseLocation = parisPath[currentPathIndex];
  currentPathIndex = (currentPathIndex + 1) % parisPath.length;
  
  // Add some randomness
  const jitter = 0.001;
  currentSpeed = Math.max(20, Math.min(150, currentSpeed + (Math.random() - 0.5) * 20));

  return {
    lat: baseLocation.lat + (Math.random() - 0.5) * jitter,
    lng: baseLocation.lng + (Math.random() - 0.5) * jitter,
    timestamp: new Date(),
    speed: Math.round(currentSpeed),
    heading: Math.random() * 360,
    deviceId: 'DEVICE-001',
  };
};

export const generateMockAlerts = (count: number = 5): SpeedAlert[] => {
  const alerts: SpeedAlert[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const location = parisPath[Math.floor(Math.random() * parisPath.length)];
    alerts.push({
      id: `alert-${Date.now()}-${i}`,
      timestamp: new Date(now.getTime() - Math.random() * 3600000), // Last hour
      speed: 100 + Math.floor(Math.random() * 60),
      speedLimit: 90,
      lat: location.lat + (Math.random() - 0.5) * 0.01,
      lng: location.lng + (Math.random() - 0.5) * 0.01,
      deviceId: 'DEVICE-001',
      acknowledged: Math.random() > 0.7,
    });
  }

  return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};
