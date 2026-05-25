import { useState, useEffect, useRef } from 'react';
import { Compass, Navigation, Radio, MapPin, Search, Layers, RefreshCw } from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { SensorLog } from '../types';

interface TelemetryMapProps {
  currentSensor: SensorLog;
  onUpdateSensor: (updates: Partial<SensorLog>) => void;
  offline: boolean;
  onLogHistory: (log: SensorLog) => void;
  accessFineLocation?: boolean;
  cpuGovernor?: 'performance' | 'balanced' | 'saver';
}

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

export default function TelemetryMap({ 
  currentSensor, 
  onUpdateSensor, 
  offline, 
  onLogHistory,
  accessFineLocation = true,
  cpuGovernor = 'balanced'
}: TelemetryMapProps) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [routeSimulation, setRouteSimulation] = useState<'stationary' | 'commute' | 'patrol'>('commute');
  const [useGoogleMaps, setUseGoogleMaps] = useState(false);
  const [radarPulse, setRadarPulse] = useState(0);
  const [routeHistory, setRouteHistory] = useState<{ lat: number; lng: number; time: string }[]>([]);

  // Simulation step
  const simStepRef = useRef(0);

  // Periodic radar pulsing
  useEffect(() => {
    const pulseTimer = setInterval(() => {
      setRadarPulse(prev => (prev + 1) % 4);
    }, 1200);
    return () => clearInterval(pulseTimer);
  }, []);

  // Update real sensor bindings if supported
  useEffect(() => {
    let watchId: number | null = null;
    if (!accessFineLocation) return;
    if (navigator.geolocation && routeSimulation === 'stationary') {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          onUpdateSensor({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            speed: Math.round(position.coords.speed || 0 * 3.6), // convert m/s to km/h
          });
        },
        (err) => console.log('Geolocation error or blocked, simulating:', err),
        { enableHighAccuracy: true }
      );
    }
    return () => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, [routeSimulation, accessFineLocation]);

  // Motion sensors (Device Orientation & Motion)
  useEffect(() => {
    const handleMotion = (e: DeviceMotionEvent) => {
      if (e.accelerationIncludingGravity) {
        onUpdateSensor({
          accelX: parseFloat((e.accelerationIncludingGravity.x || 0).toFixed(2)),
          accelY: parseFloat((e.accelerationIncludingGravity.y || 0).toFixed(2)),
          accelZ: parseFloat((e.accelerationIncludingGravity.z || 0).toFixed(2)),
        });
      }
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      onUpdateSensor({
        gyroAlpha: parseFloat((e.alpha || 0).toFixed(1)),
        gyroBeta: parseFloat((e.beta || 0).toFixed(1)),
        gyroGamma: parseFloat((e.gamma || 0).toFixed(1)),
      });
    };

    window.addEventListener('devicemotion', handleMotion);
    window.addEventListener('deviceorientation', handleOrientation);

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  // Map route simulator (runs every minute or fast mode 5s)
  useEffect(() => {
    if (routeSimulation === 'stationary') return;
    if (!accessFineLocation) return;

    const timer = setInterval(() => {
      simStepRef.current += 1;
      let newLat = currentSensor.lat;
      let newLng = currentSensor.lng;
      let newSpeed = currentSensor.speed;

      if (routeSimulation === 'commute') {
        // Simulates driving loop with speed variation
        const angle = (simStepRef.current * 0.05) % (Math.PI * 2);
        newLat = 37.774929 + Math.sin(angle) * 0.015;
        newLng = -122.419416 + Math.cos(angle) * 0.015;
        newSpeed = Math.round(35 + Math.sin(angle * 2.5) * 15);
      } else if (routeSimulation === 'patrol') {
        // Grid pattern traversal
        const offset = 0.005;
        const index = simStepRef.current % 4;
        const centerLat = 37.781;
        const centerLng = -122.399;
        
        if (index === 0) { newLat = centerLat + offset; newLng = centerLng + offset; }
        else if (index === 1) { newLat = centerLat + offset; newLng = centerLng - offset; }
        else if (index === 2) { newLat = centerLat - offset; newLng = centerLng - offset; }
        else { newLat = centerLat - offset; newLng = centerLng + offset; }
        newSpeed = 12; // slow patrol speed
      }

      onUpdateSensor({
        lat: parseFloat(newLat.toFixed(6)),
        lng: parseFloat(newLng.toFixed(6)),
        speed: newSpeed,
      });

      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      
      setRouteHistory(prev => {
        const appended = [...prev, { lat: newLat, lng: newLng, time: timeStr }];
        if (appended.length > 25) appended.shift();
        return appended;
      });

      // Pass coordinate telemetry lock to database logger
      onLogHistory({
        ...currentSensor,
        lat: newLat,
        lng: newLng,
        speed: newSpeed,
      });
    }, 5000); // 5 sec interval for visual interest

    return () => clearInterval(timer);
  }, [routeSimulation, currentSensor, accessFineLocation]);

  const triggerGpsLocate = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onUpdateSensor({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          speed: 0,
        });
        setGpsLoading(false);
        setRouteSimulation('stationary');
      },
      () => {
        setGpsLoading(false);
      }
    );
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col h-full shadow-lg" id="telemetry-mapping-system">
      {/* Visual Header */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Navigation className="text-cyan-400 w-5 h-5 animate-pulse" />
          <h2 className="text-sm font-semibold tracking-wide text-slate-100 uppercase font-mono">
            Sensor Coordinate Mapping System
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`w-2 h-2 rounded-full ${offline ? 'bg-orange-500 animate-ping' : 'bg-green-500 animate-ping'}`}></span>
          <span className="text-xs text-slate-400 font-mono">
            {offline ? 'OFFLINE VECTOR GPS' : 'ONLINE LINKED GPS'}
          </span>
        </div>
      </div>

      {/* Control Tabs */}
      <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex flex-wrap gap-2 items-center justify-between">
        <div className="flex space-x-1 bg-slate-950 p-1 rounded border border-slate-800 text-xs font-mono">
          <button
            onClick={() => setRouteSimulation('commute')}
            className={`px-2.5 py-1 rounded transition-colors ${routeSimulation === 'commute' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-400 hover:text-slate-100'}`}
          >
            Urban Loop
          </button>
          <button
            onClick={() => setRouteSimulation('patrol')}
            className={`px-2.5 py-1 rounded transition-colors ${routeSimulation === 'patrol' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-400 hover:text-slate-100'}`}
          >
            Patrol Grid
          </button>
          <button
            onClick={() => {
              setRouteSimulation('stationary');
              triggerGpsLocate();
            }}
            className={`px-2.5 py-1 rounded transition-colors ${routeSimulation === 'stationary' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-400 hover:text-slate-100'}`}
          >
            Real GPS Watch
          </button>
        </div>

        {hasValidKey && !offline && (
          <button
            onClick={() => setUseGoogleMaps(prev => !prev)}
            className="flex items-center space-x-1 border border-slate-700 bg-slate-950 rounded px-2.5 py-1 text-xs font-mono text-slate-300 hover:text-cyan-400 active:scale-95 transition"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{useGoogleMaps ? 'Show Offline Vector Map' : 'Load Google Maps'}</span>
          </button>
        )}
      </div>

      {/* Map Content Viewport */}
      <div className="flex-1 relative min-h-[280px] bg-slate-950 flex items-center justify-center overflow-hidden">
        {useGoogleMaps && hasValidKey && !offline ? (
          /* Google Maps Mode */
          <APIProvider apiKey={API_KEY} version="weekly">
            <Map
              defaultCenter={{ lat: currentSensor.lat, lng: currentSensor.lng }}
              center={{ lat: currentSensor.lat, lng: currentSensor.lng }}
              zoom={14}
              mapId="AEGIS_OFFLINE_TRACK"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              <AdvancedMarker position={{ lat: currentSensor.lat, lng: currentSensor.lng }}>
                <Pin background="#06b6d4" glyphColor="#1e1b4b" borderColor="#0891b2" />
              </AdvancedMarker>
            </Map>
          </APIProvider>
        ) : (
            /* Cyber Tactical Offline Vector Map (Fallback / Pure Offline Simulation) */
            <div className="absolute inset-0 flex flex-col justify-between p-4 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black select-none">
              {/* Radar Sweeper & Coordinates Display Overlay */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-35">
                {/* SVG Scanning grid */}
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="tactical-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#0891b2" strokeWidth="0.5" strokeOpacity="0.4" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#tactical-grid)" />
                  
                  {/* Concentric Radar Rings */}
                  <circle cx="50%" cy="50%" r="60" fill="none" stroke="#22d3ee" strokeWidth="1" strokeDasharray="3 3" />
                  <circle cx="50%" cy="50%" r="140" fill="none" stroke="#0891b2" strokeWidth="0.7" strokeDasharray="6 4" />
                  <circle cx="50%" cy="50%" r="220" fill="none" stroke="#0891b2" strokeWidth="0.4" />
                  
                  {/* Rotating Sweeper Line with throttled speed if CPU Governor is Saver */}
                  <line 
                    x1="50%" 
                    y1="50%" 
                    x2="100%" 
                    y2="100%" 
                    stroke="#06b6d4" 
                    strokeWidth="1.5" 
                    className="origin-center animate-[spin_8s_linear_infinite]" 
                    style={cpuGovernor === 'saver' ? { animationDuration: '24s' } : undefined}
                  />
                </svg>
              </div>

              {/* Map Information Corner Cards */}
              <div className="z-10 bg-slate-950/80 backdrop-blur-md rounded border border-slate-800 p-2.5 max-w-[200px] font-mono text-[10px] text-cyan-400 space-y-1">
                <div className="text-white text-xs font-semibold mb-1 flex items-center space-x-1.5 border-b border-slate-800 pb-1">
                  <Radio className="w-3.5 h-3.5 text-orange-500 animate-ping" />
                  <span>MATRIX OFFLINE RADAR</span>
                </div>
                <div>LAT: {accessFineLocation ? currentSensor.lat.toFixed(5) : '37.77 (APPROX)'}</div>
                <div>LNG: {accessFineLocation ? currentSensor.lng.toFixed(5) : '-122.41 (APPROX)'}</div>
                <div>HEADING: {currentSensor.gyroAlpha}° N</div>
                <div>SPEED: {accessFineLocation ? currentSensor.speed : 0} km/h</div>
                <div className={`${accessFineLocation ? 'text-slate-400' : 'text-rose-500 font-bold'}`}>
                  STATUS: {accessFineLocation ? 'GPS_STABLE (LOCAL)' : 'FALLBACK COORD (CELL)'}
                </div>
              </div>

              {/* ACCESS_FINE_LOCATION REJECTED COMPANION PANEL OVERLAY */}
              {!accessFineLocation && (
                <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center p-4">
                  <Navigation className="w-8 h-8 text-rose-500 animate-bounce mb-2" />
                  <span className="text-rose-400 font-bold uppercase tracking-widest text-[11px]">ACCESS_FINE_LOCATION BLOCKED</span>
                  <p className="text-[10px] text-slate-500 max-w-[230px] leading-relaxed mt-1">
                    Dynamic sensor coordinate tracking disabled. Simulated accurate telemetry trace flattened due to missing Android permission.
                  </p>
                </div>
              )}

              {/* Central Vector Target indicator representing the phone */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center justify-center">
                <div className="relative">
                  {/* Multi-tier Pulsating Rings */}
                  <div 
                    className="absolute -inset-4 rounded-full border border-cyan-400/30 transition-all duration-1000"
                    style={{
                      transform: `scale(${1 + radarPulse * 0.4})`,
                      opacity: (100 - radarPulse * 25) / 100
                    }}
                  ></div>
                  <div 
                    className="absolute -inset-8 rounded-full border border-cyan-500/10 transition-all duration-1000"
                    style={{
                      transform: `scale(${1.5 + radarPulse * 0.5})`,
                      opacity: (100 - radarPulse * 30) / 100
                    }}
                  ></div>
                  
                  <div className="w-8 h-8 rounded-full bg-cyan-950 border-2 border-cyan-400 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.6)] animate-pulse">
                    <Compass className="w-4 h-4 text-cyan-200 animate-spin" style={{ animationDuration: '20s' }} />
                  </div>
                </div>
                <span className="mt-1.5 bg-slate-950 border border-slate-800 text-[9px] font-mono text-cyan-200 px-1 py-0.5 rounded uppercase tracking-wider">
                  Device Node (Aegis-1)
                </span>
              </div>

              {/* Visual Simulated Waypoints list */}
              <div className="z-10 ml-auto bg-slate-950/80 backdrop-blur-md rounded border border-slate-800 p-2 max-w-[160px] font-mono text-[9px] text-slate-300">
                <div className="font-semibold text-white uppercase tracking-wider mb-1">Capped Sectors</div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-1 text-green-400">
                    <MapPin className="w-2.5 h-2.5" />
                    <span>HQ Cell (Linked)</span>
                  </div>
                  <div className="flex items-center space-x-1 text-slate-500">
                    <MapPin className="w-2.5 h-2.5" />
                    <span>Sector-4B (Dormant)</span>
                  </div>
                  <div className={`flex items-center space-x-1 ${accessFineLocation ? 'text-orange-400 animate-pulse' : 'text-slate-600'}`}>
                    <MapPin className="w-2.5 h-2.5" />
                    <span>{accessFineLocation ? 'Node-Discharge Alert' : 'Sector Blocked'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {gpsLoading && (
            <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center backdrop-blur-sm z-30 font-mono text-cyan-400 text-xs">
              <RefreshCw className="w-6 h-6 animate-spin mr-2" />
              Locking GPS Satellites...
            </div>
          )}
      </div>

      {/* Sensor Dashboard Feet Panel */}
      <div className="bg-slate-950/90 border-t border-slate-800 p-3 grid grid-cols-3 gap-2 font-mono text-[10px]">
        <div className="bg-slate-900 border border-slate-800 rounded p-1.5 flex flex-col justify-between">
          <span className="text-slate-500 uppercase tracking-widest block text-[8px]">Device G-Force</span>
          <span className="text-slate-200 text-xs font-semibold mt-1">
            X: {currentSensor.accelX}g | Y: {currentSensor.accelY}g
          </span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded p-1.5 flex flex-col justify-between">
          <span className="text-slate-500 uppercase tracking-widest block text-[8px]">Gyro Attitude</span>
          <span className="text-slate-200 text-xs font-semibold mt-1">
            P: {currentSensor.gyroBeta}° | R: {currentSensor.gyroGamma}°
          </span>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded p-1.5 flex flex-col justify-between">
          <span className="text-slate-500 uppercase tracking-widest block text-[8px]">Sensor Speed (GPS)</span>
          <span className="text-cyan-400 text-xs font-bold mt-1">
            {currentSensor.speed} <span className="text-[9px] text-slate-400">km/h</span>
          </span>
        </div>
      </div>
    </div>
  );
}
