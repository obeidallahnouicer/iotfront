import { LocationData, SpeedAlert, generateMockLocation, generateMockAlerts } from './mockData';

// API service - connects to backend when available
// Currently uses mock data for demonstration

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

// Mock implementations - replace with real API calls when backend is connected
export const fetchCurrentLocation = async (): Promise<ApiResponse<LocationData>> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  return {
    success: true,
    data: generateMockLocation(),
  };
};

export const fetchSpeedAlerts = async (): Promise<ApiResponse<SpeedAlert[]>> => {
  await new Promise(resolve => setTimeout(resolve, 100));
  
  return {
    success: true,
    data: generateMockAlerts(8),
  };
};

export const sendDestination = async (payload: SendDestinationPayload): Promise<ApiResponse<void>> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  console.log('Sending destination:', payload);
  
  return {
    success: true,
  };
};

export const updateSpeedLimit = async (limit: number): Promise<ApiResponse<void>> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  console.log('Updating speed limit:', limit);
  
  return {
    success: true,
  };
};

export const acknowledgeAlert = async (alertId: string): Promise<ApiResponse<void>> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  
  console.log('Acknowledging alert:', alertId);
  
  return {
    success: true,
  };
};
