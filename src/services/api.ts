import { LocationData, SpeedAlert } from './mockData';

// API service - connects to backend when available
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export interface SendDestinationPayload {
  lat: number;
  lng: number;
  label?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export const fetchCurrentLocation = async (): Promise<ApiResponse<LocationData>> => {
  try {
    const resp = await fetch(`${API_BASE_URL}/location`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
};

export const fetchSpeedAlerts = async (): Promise<ApiResponse<SpeedAlert[]>> => {
  try {
    const resp = await fetch(`${API_BASE_URL}/alerts`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    return { success: true, data };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
};

export const sendDestination = async (payload: SendDestinationPayload): Promise<ApiResponse<void>> => {
  try {
    const envelope = { type: 'destination', timestamp: Date.now(), payload: { lat: payload.lat, lng: payload.lng, label: payload.label } };
    const resp = await fetch(`${API_BASE_URL}/send-destination`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(envelope.payload),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
};

export const updateSpeedLimit = async (limit: number): Promise<ApiResponse<void>> => {
  try {
    const envelope = { type: 'speedLimit', timestamp: Date.now(), payload: { speedLimit: limit } };
    const resp = await fetch(`${API_BASE_URL}/set-speed-limit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(envelope.payload),
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return { success: true };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
};

export const acknowledgeAlert = async (alertId: string): Promise<ApiResponse<void>> => {
  try {
    const resp = await fetch(`${API_BASE_URL}/alerts/${alertId}/acknowledge`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    console.log('✓ Alert acknowledged:', alertId);
    return { success: true };
  } catch (err) {
    console.error('Failed to acknowledge alert:', err);
    return { success: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
};
