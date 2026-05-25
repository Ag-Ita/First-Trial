export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  source?: string;
}

export interface BatteryLog {
  id: string;
  level: number; // 0 - 100
  charging: boolean;
  rate: number; // % drain or gain per hour (e.g. -6% or +15%)
  health: 'Good' | 'Fair' | 'Weak' | 'Overheat Warning';
  temperature: number; // Celsius
  timestamp: string; // e.g. "14:23"
}

export interface SensorLog {
  timestamp: string;
  lat: number;
  lng: number;
  accelX: number;
  accelY: number;
  accelZ: number;
  gyroAlpha: number;
  gyroBeta: number;
  gyroGamma: number;
  speed: number; // km/h
}

export interface AppUsageLog {
  id: string;
  name: string;
  category: 'Social' | 'Media' | 'Utility' | 'System' | 'Maps' | 'Workspace';
  durationMinutes: number;
  icon: string;
  lastActive: string;
}

export interface DriveFile {
  id: string;
  name: string;
  size: number;
  type: string;
  lastModified: string;
  hiddenMetadata?: Record<string, string>;
  anomalies?: string[];
  verdict?: string;
}

export interface PredictionData {
  batteryPrediction: string;
  movementAnomalyPrediction: string;
  suggestedInteractions: string[];
}

export interface FaceEngagementState {
  isLooking: boolean;
  confidence: number; // 0 - 100
  cameraStreamActive: boolean;
  lastDetected: string | null;
}

export interface SystemSettings {
  offlineMode: boolean;
  interests: string[];
  batteryDrainThreshold: number; // Alert if discharge rate exceeds this (e.g., -10%)
  hourIntervalActive: boolean; // schedule hourly talks
}
