export const SPEED_LIMIT_DEFAULT = 120; // km/h

export const MAP_CONFIG = {
  defaultCenter: { lat: 36.8065, lng: 10.1815 }, // Tunis, Tunisia
  defaultZoom: 12,
  style: 'mapbox://styles/mapbox/dark-v11',
};

export const REFRESH_INTERVALS = {
  location: 5000, // 5 seconds
  alerts: 3000,   // 3 seconds
};

export const ENCRYPTION_CONFIG = {
  algorithm: 'AES-256-GCM',
  keyLength: 32,
};
