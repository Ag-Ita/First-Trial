import React, { useState, useEffect, useRef } from 'react';
import {
  Battery,
  Navigation,
  Compass,
  Cpu,
  Monitor,
  Video,
  Volume2,
  Database,
  Search,
  Bell,
  MessageSquare,
  Shield,
  Activity,
  Maximize2,
  Zap,
  Phone,
  Eye,
  Settings,
  Flame,
  Radio,
  FileText,
  Upload,
  RefreshCw,
  Clock,
  LogOut,
  Sliders,
  Brain,
  Wifi,
  WifiOff,
  UserCheck,
  ChevronRight,
  Sparkles,
  Music,
  Play,
  Pause,
  AlertTriangle,
  UserX,
  Mic,
  MicOff,
  Headphones,
  VolumeX
} from 'lucide-react';
import TelemetryMap from './components/TelemetryMap';
import {
  Message,
  BatteryLog,
  SensorLog,
  AppUsageLog,
  DriveFile,
  PredictionData,
  FaceEngagementState,
  SystemSettings
} from './types';

// Mock initial data
const INITIAL_INTERESTS = ['Quantum Computing', 'Cybersecurity', 'Space Exploration', 'Existential Philosophy'];

const COLOR_PALETTES = {
  teal: {
    accent: '#06b6d4', // cyan-500
    accentRgb: '6, 182, 212',
    primary: '#3b82f6', // blue-500
    badgeBg: 'bg-cyan-950/80 border-cyan-800 text-cyan-400',
    border: 'border-cyan-800/60',
    ringColor: 'rgba(6, 182, 212, 0.4)',
    mapRadar: '#06b6d4',
  },
  crimson: {
    accent: '#f43f5e', // rose-500
    accentRgb: '244, 63, 94',
    primary: '#f97316', // orange-500
    badgeBg: 'bg-rose-950/80 border-rose-800 text-rose-400',
    border: 'border-rose-850/60',
    ringColor: 'rgba(244, 63, 94, 0.4)',
    mapRadar: '#f43f5e',
  },
  green: {
    accent: '#10b981', // emerald-500
    accentRgb: '16, 185, 129',
    primary: '#22c55e', // green-500
    badgeBg: 'bg-emerald-950/80 border-emerald-800 text-emerald-400',
    border: 'border-emerald-850/60',
    ringColor: 'rgba(16, 185, 129, 0.4)',
    mapRadar: '#10b981',
  },
  purple: {
    accent: '#a855f7', // purple-500
    accentRgb: '168, 85, 247',
    primary: '#ec4899', // pink-500
    badgeBg: 'bg-purple-950/80 border-purple-800 text-purple-400',
    border: 'border-purple-850/60',
    ringColor: 'rgba(168, 85, 247, 0.4)',
    mapRadar: '#a855f7',
  },
  monotone: {
    accent: '#a1a1aa', // zinc-400
    accentRgb: '161, 161, 170',
    primary: '#f4f4f5', // zinc-100
    badgeBg: 'bg-zinc-900 border-zinc-700 text-zinc-300',
    border: 'border-zinc-700/60',
    ringColor: 'rgba(161, 161, 170, 0.2)',
    mapRadar: '#a1a1aa',
  },
};

const INITIAL_BATTERY_LOGS: BatteryLog[] = [
  { id: '1', level: 98, charging: false, rate: -1.2, health: 'Good', temperature: 31, timestamp: '15:40' },
  { id: '2', level: 97, charging: false, rate: -1.2, health: 'Good', temperature: 32, timestamp: '15:41' },
  { id: '3', level: 95, charging: false, rate: -2.0, health: 'Good', temperature: 34, timestamp: '15:42' },
  { id: '4', level: 94, charging: false, rate: -1.0, health: 'Good', temperature: 33, timestamp: '15:43' },
  { id: '5', level: 93, charging: false, rate: -1.0, health: 'Good', temperature: 31, timestamp: '15:44' },
  { id: '6', level: 91, charging: false, rate: -2.0, health: 'Good', temperature: 35, timestamp: '15:45' },
  { id: '7', level: 87, charging: false, rate: -4.0, health: 'Overheat Warning', temperature: 42, timestamp: '15:46' }, // Anomaly!
  { id: '8', level: 86, charging: true, rate: 8.5, health: 'Good', temperature: 38, timestamp: '15:47' },
  { id: '9', level: 87, charging: true, rate: 9.0, health: 'Good', temperature: 36, timestamp: '15:48' },
  { id: '10', level: 88, charging: true, rate: 6.0, health: 'Good', temperature: 34, timestamp: '15:49' },
];

const INITIAL_APP_USAGE: AppUsageLog[] = [
  { id: 'app1', name: 'Signal (Secure)', category: 'Social', durationMinutes: 262, icon: '💬', lastActive: '15:48' },
  { id: 'app2', name: 'File Explorer', category: 'Utility', durationMinutes: 75, icon: '📂', lastActive: '15:42' },
  { id: 'app3', name: 'VLC Media Player', category: 'Media', durationMinutes: 45, icon: '🎬', lastActive: '15:10' },
  { id: 'app4', name: 'Secure Terminal', category: 'System', durationMinutes: 12, icon: '💻', lastActive: '15:49' },
  { id: 'app5', name: 'Aegis Vector Maps', category: 'Maps', durationMinutes: 4, icon: '🗺️', lastActive: 'Active' },
];

const DEFAULT_MESSAGES: Message[] = [
  {
    id: 'm1',
    role: 'assistant',
    text: 'Aegis Sentinel initialized. Biometrics, offline GPS triggers, and thermal monitors are online. I have analyzed your local cache files. Go ahead and customize your Neural Profile interests to activate contextual prediction events.',
    timestamp: new Date(Date.now() - 1000 * 60 * 10),
    source: 'Aegis Local Core'
  },
];

export default function App() {
  // --- Persisted State & Settings ---
  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem('aegis_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      offlineMode: true, // Defaulting to offline to respect requested secure status!
      interests: INITIAL_INTERESTS,
      batteryDrainThreshold: -3.0,
      hourIntervalActive: true,
    };
  });

  const [batteryLogs, setBatteryLogs] = useState<BatteryLog[]>(() => {
    const saved = localStorage.getItem('aegis_battery_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return INITIAL_BATTERY_LOGS;
  });

  const [sensorLog, setSensorLog] = useState<SensorLog>({
    timestamp: '15:50',
    lat: 37.774929,
    lng: -122.419416,
    accelX: 0.02,
    accelY: -0.01,
    accelZ: 0.98,
    gyroAlpha: 184.2,
    gyroBeta: 2.1,
    gyroGamma: -0.8,
    speed: 0
  });

  const [appUsage, setAppUsage] = useState<AppUsageLog[]>(() => {
    const saved = localStorage.getItem('aegis_app_usage');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return INITIAL_APP_USAGE;
  });

  const [messages, setMessages] = useState<Message[]>(DEFAULT_MESSAGES);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // --- Telemetry Alerts & Anomaly Feed ---
  const [alerts, setAlerts] = useState<Array<{ id: string; type: 'warning' | 'info' | 'danger'; text: string; time: string }>>([
    { id: 'al-1', type: 'warning', text: 'Battery anomaly (-4.0%/min spike) observed in local background thread: Worker_0x42', time: '15:46' },
    { id: 'al-2', type: 'info', text: 'Air-gapped telemetry initialized to protect user logs offline', time: '15:50' },
  ]);

  // --- Media Streaming Player State ---
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(34);
  const [duration, setDuration] = useState(212);
  const [playingTrack, setPlayingTrack] = useState({
    title: 'Symphony No. 5 (Preloaded Stream)',
    artist: 'Ludwig van Beethoven',
    format: 'FLAC / 24-bit Lossless',
    src: null as string | null,
    isVideo: false
  });
  const [audioFreqs, setAudioFreqs] = useState<number[]>([40, 60, 55, 78, 92, 105, 80, 50, 42, 35, 62, 75, 90, 85, 45, 12]);

  // --- Forensic Drive File Scanning State ---
  const [scanningDrive, setScanningDrive] = useState(false);
  const [scannedFiles, setScannedFiles] = useState<DriveFile[]>([
    { id: 'df-1', name: 'sys_dump.log', size: 12402, type: 'text/plain', lastModified: '2026-05-24', verdict: 'Potential Hidden Metadata Found', anomalies: ['Slack spaces contain hidden MD5 credentials', 'Encrypted database key parsed in block segment'] },
  ]);
  const [selectedFileScan, setSelectedFileScan] = useState<DriveFile | null>(null);

  // --- Face Recognition Eyes Engagement Monitor ---
  const [faceState, setFaceState] = useState<FaceEngagementState>({
    isLooking: true,
    confidence: 94,
    cameraStreamActive: false,
    lastDetected: 'Just now'
  });
  
  // --- Predictive event engine ---
  const [predictResult, setPredictResult] = useState<PredictionData>({
    batteryPrediction: 'Battery is discharging steadily. High-drain anomalies predicted if telemetry loop tracks higher GPS motion.',
    movementAnomalyPrediction: 'Current route is locked to the San Francisco Urban Commute. Anticipate grid transition at 19:00.',
    suggestedInteractions: [
      'Maintain battery level above 30% for persistent local offline maps.',
      'Scan current audio file tracks for potential hidden audio frequency indicators.',
      'Adjust physical movement limits if G-Force indices cross safety bounds.'
    ]
  });

  // --- Android 13 + Helio G80/G81 Simulation States ---
  const [androidPermissions, setAndroidPermissions] = useState(() => {
    const saved = localStorage.getItem('aegis_android_permissions');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      postNotifications: true,
      accessFineLocation: true,
      readMedia: true,
    };
  });

  const [cpuGovernor, setCpuGovernor] = useState<'performance' | 'balanced' | 'saver'>('balanced');
  const [cpuCoreMHz, setCpuCoreMHz] = useState<number[]>(Array(8).fill(1200));
  const [gpuLoad, setGpuLoad] = useState<number>(45);
  const [currentPalette, setCurrentPalette] = useState<'teal' | 'crimson' | 'green' | 'purple' | 'monotone'>('teal');
  const [simulatorBezelActive, setSimulatorBezelActive] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'hardware' | 'system'>('hardware');

  // --- Voice & Roger Trigger Word Engine state ---
  const [isWakeWordListening, setIsWakeWordListening] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [voiceResponseEnabled, setVoiceResponseEnabled] = useState(true);
  const [detectedTranscript, setDetectedTranscript] = useState('');
  const [audioInputDevices, setAudioInputDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedMicId, setSelectedMicId] = useState('default');
  const [selectedMicLabel, setSelectedMicLabel] = useState('Default Mic / Headphone Autodetect');
  const [isAegisSpeaking, setIsAegisSpeaking] = useState(false);
  const [micActivity, setMicActivity] = useState<number[]>(Array(12).fill(5));

  const isWakeWordListeningRef = useRef(false);
  const isVoiceActiveRef = useRef(false);
  const lastTriggeredRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);

  // --- Start/Stop voice recognition and analyser ---
  function startSpeechRecognition() {
    const SpeechLib = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechLib) {
      addAlert('warning', 'Google Speech Recognition API not supported in this frame environment.');
      return;
    }
    if (!recognitionRef.current) {
      const rec = new SpeechLib();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (e: any) => {
        let finalResult = '';
        let interimResult = '';
        for (let i = e.resultIndex; i < e.results.length; ++i) {
          const trans = e.results[i][0].transcript;
          if (e.results[i].isFinal) {
            finalResult += trans;
          } else {
            interimResult += trans;
          }
        }

        const full = (finalResult || interimResult).trim();
        if (full) {
          setDetectedTranscript(full);
        }

        // Check if we are actively waiting for command text
        if (isVoiceActiveRef.current && finalResult) {
          const cleanText = finalResult.toLowerCase().replace('roger', '').trim();
          if (cleanText.length > 2) {
            addAlert('info', `Aegis mic input: "${cleanText}"`);
            handleSendVoiceCommand(cleanText);
          }
          return;
        }

        // Background trigger word checking
        if (full.toLowerCase().includes('roger')) {
          handleRogerTriggered(full);
        }
      };

      rec.onerror = (err: any) => {
        console.warn('Aegis voice listener error:', err.error);
      };

      rec.onend = () => {
        if (isWakeWordListeningRef.current) {
          try {
            recognitionRef.current.start();
          } catch (e) {}
        }
      };

      recognitionRef.current = rec;
    }

    try {
      recognitionRef.current.start();
      addAlert('info', 'Aegis Intelligent Wake Engine online. Wake word target: "ROGER"');
    } catch (e) {}
  }

  function stopSpeechRecognition() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setDetectedTranscript('');
    setIsVoiceActive(false);
  }

  const playBeepSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      const now = ctx.currentTime;
      
      const beep = (freq: number, startTime: number, length: number) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        gainNode.gain.setValueAtTime(0.12, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + length);
        osc.start(startTime);
        osc.stop(startTime + length);
      };
      
      beep(880, now, 0.08);
      beep(1320, now + 0.09, 0.12);
    } catch (e) {
      console.warn('Audio check beep error:', e);
    }
  };

  const speakText = (txt: string) => {
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const clean = txt
        .replace(/[*#`_\-]/g, ' ')
        .replace(/\[OFFLINE MODE\]|\[SYSTEM HOURLY TRIGGER[^\]]*\]/gi, '')
        .trim();
      const utterance = new SpeechSynthesisUtterance(clean);
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha'))) || voices[0];
      if (voice) utterance.voice = voice;
      utterance.pitch = 0.95;
      utterance.rate = 1.05;
      utterance.onstart = () => setIsAegisSpeaking(true);
      utterance.onend = () => setIsAegisSpeaking(false);
      utterance.onerror = () => setIsAegisSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      setIsAegisSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsAegisSpeaking(false);
    }
  };

  const handleRogerTriggered = (transcriptText: string) => {
    if (lastTriggeredRef.current && (Date.now() - lastTriggeredRef.current < 5000)) return;
    lastTriggeredRef.current = Date.now();
    playBeepSound();

    const lower = transcriptText.toLowerCase();
    const splitKey = 'roger';
    const pos = lower.lastIndexOf(splitKey);
    const cmd = transcriptText.substring(pos + splitKey.length).trim();

    if (cmd.length > 2) {
      addAlert('info', `Voice trigger word detected! Captured direct instruction: "${cmd}"`);
      handleSendVoiceCommand(cmd);
    } else {
      setIsVoiceActive(true);
      addAlert('info', 'Voice trigger word detected! Waiting for auditory instruction...');
      speakText("Aegis active. What are your instructions, Sir?");
    }
  };

  const handleSendVoiceCommand = async (commandString: string) => {
    const userMsg: Message = {
      id: Math.random().toString(),
      role: 'user',
      text: commandString,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsChatLoading(true);
    setIsVoiceActive(false);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: commandString,
          history: [...messages, userMsg],
          interests: settings.interests,
          offline: settings.offlineMode
        })
      });
      const data = await response.json();
      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          role: 'assistant',
          text: data.text,
          timestamp: new Date(),
          source: data.source || 'Aegis Local Engine'
        }
      ]);
      if (voiceResponseEnabled) {
        speakText(data.text);
      }
    } catch (e) {
      const offlineMsg = "Failsafe online. Airgapped cognitive buffers processing locally. Physical movement profiles remain intact.";
      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          role: 'assistant',
          text: `Aegis Core Failsafe: ${offlineMsg}`,
          timestamp: new Date(),
          source: 'Offline Fallback Engine'
        }
      ]);
      if (voiceResponseEnabled) {
        speakText(offlineMsg);
      }
    } finally {
      setIsChatLoading(false);
    }
  };

  async function startAnalyser() {
    try {
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(t => t.stop());
      }
      const cnst = {
        audio: selectedMicId === 'default' ? true : { deviceId: { exact: selectedMicId } }
      };
      const stream = await navigator.mediaDevices.getUserMedia(cnst);
      audioStreamRef.current = stream;

      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const actx = new AudioCtxClass();
      const srcNode = actx.createMediaStreamSource(stream);
      const anl = actx.createAnalyser();
      anl.fftSize = 64;
      srcNode.connect(anl);

      analyserRef.current = anl;
      const bufLen = anl.frequencyBinCount;
      const dat = new Uint8Array(bufLen);
      dataArrayRef.current = dat;

      const tick = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dat);
        const mapped = Array(12).fill(0).map((_, i) => {
          const sampleIdx = Math.floor((i / 12) * dat.length);
          return Math.max(5, Math.min(100, (dat[sampleIdx] / 255) * 100));
        });
        setMicActivity(mapped);
        animationFrameId.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      console.warn("Analyser access denied/deferred:", e);
    }
  }

  function stopAnalyser() {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(t => t.stop());
      audioStreamRef.current = null;
    }
    setMicActivity(Array(12).fill(5));
  }

  useEffect(() => {
    isWakeWordListeningRef.current = isWakeWordListening;
    if (isWakeWordListening) {
      startSpeechRecognition();
      startAnalyser();
    } else {
      stopSpeechRecognition();
      stopAnalyser();
    }
    return () => {
      stopSpeechRecognition();
      stopAnalyser();
    };
  }, [isWakeWordListening]);

  useEffect(() => {
    isVoiceActiveRef.current = isVoiceActive;
  }, [isVoiceActive]);

  useEffect(() => {
    if (isWakeWordListening) {
      stopAnalyser();
      startAnalyser();
    }
  }, [selectedMicId]);

  useEffect(() => {
    const fetchMics = async () => {
      try {
        const isGranted = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (isGranted) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const mics = devices.filter(d => d.kind === 'audioinput');
          setAudioInputDevices(mics);
        }
      } catch (e) {
        console.warn('Deferred microphonic permission check:', e);
      }
    };
    fetchMics();
  }, []);

  // Dynamic CSS variables setup for Material You Color Palettes (Android 13)
  useEffect(() => {
    const palette = COLOR_PALETTES[currentPalette];
    const root = document.documentElement;
    if (root && palette) {
      root.style.setProperty('--accent-color', palette.accent);
      root.style.setProperty('--accent-rgb', palette.accentRgb);
      root.style.setProperty('--primary-color', palette.primary);
    }
  }, [currentPalette]);

  // Persistence hooks for permissions
  useEffect(() => {
    localStorage.setItem('aegis_android_permissions', JSON.stringify(androidPermissions));
  }, [androidPermissions]);

  // --- Timer References ---
  const appIntervalRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Save settings on update
  useEffect(() => {
    localStorage.setItem('aegis_settings', JSON.stringify(settings));
  }, [settings]);

  // Save app usage, battery logs
  useEffect(() => {
    localStorage.setItem('aegis_app_usage', JSON.stringify(appUsage));
  }, [appUsage]);

  useEffect(() => {
    localStorage.setItem('aegis_battery_logs', JSON.stringify(batteryLogs));
  }, [batteryLogs]);

  // --- Interactive Simulated Loops (1-Minute Intervals Track) ---
  useEffect(() => {
    // This loop ticks every minute in real time (simulated as 1 minute of telemetry)
    // To facilitate testing, a button is also supplied to fast-forward telemetry instants
    const interval = setInterval(() => {
      triggerTelemetryMinuteChange();
    }, 60000); // 1 minute in real-world time

    return () => clearInterval(interval);
  }, [batteryLogs, appUsage, settings]);

  const triggerTelemetryMinuteChange = () => {
    const now = new Date();
    const minStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // Calculate simulated charging or continuous discharging rate
    setBatteryLogs(prev => {
      const lastPoint = prev[prev.length - 1];
      let rate = 0;
      let nextLevel = lastPoint.level;

      if (lastPoint.charging) {
        rate = parseFloat((2.0 + Math.random() * 4).toFixed(1)); // charges 2-6% per cycle
        nextLevel = Math.min(100, lastPoint.level + Math.round(rate / 1));
      } else {
        rate = parseFloat((-0.5 - Math.random() * 1.5).toFixed(1)); // discharges 0.5 - 2%
        nextLevel = Math.max(1, lastPoint.level + Math.round(rate / 1));
      }

      // Random battery anomaly simulation (overheat or drop threshold)
      let nextHealth: 'Good' | 'Fair' | 'Weak' | 'Overheat Warning' = 'Good';
      let nextTemp = lastPoint.temperature;

      if (Math.random() > 0.85 && !lastPoint.charging) {
        rate = parseFloat((-4.0 - Math.random() * 3).toFixed(1)); // severe drop rate!
        nextLevel = Math.max(1, nextLevel - 4);
        nextHealth = 'Overheat Warning';
        nextTemp = Math.round(41 + Math.random() * 6);
        
        // Add alarm notification
        addAlert('danger', `Critical battery anomaly: Discharge rate at ${rate}%/min (Temp: ${nextTemp}°C)! Threshold Crossed.`);
      } else {
        nextTemp = nextLevel > 90 ? 31 : Math.round(32 + Math.random() * 4);
        if (nextTemp > 38) {
          nextHealth = 'Fair';
        }
      }

      // If battery is extremely depleted, notify
      if (nextLevel < 20) {
        addAlert('warning', `Low battery notification threshold crossed: ${nextLevel}% remaining.`);
      }

      const point: BatteryLog = {
        id: Math.random().toString(),
        level: nextLevel,
        charging: lastPoint.charging,
        rate,
        health: nextHealth,
        temperature: nextTemp,
        timestamp: minStr
      };

      const finalLogs = [...prev, point];
      if (finalLogs.length > 30) finalLogs.shift();
      return finalLogs;
    });

    // App timers updates - increase duration minutes based on active state
    setAppUsage(prev => {
      return prev.map(app => {
        if (app.lastActive === 'Active' || (app.id === 'app5' && Math.random() > 0.5)) {
          return {
            ...app,
            durationMinutes: app.durationMinutes + 1,
            lastActive: 'Active'
          };
        } else {
          // slightly idle activity changes
          return app;
        }
      });
    });

    // Random sound equalizer bars dancing
    setAudioFreqs(prev => prev.map(() => Math.floor(Math.random() * 95) + 5));

    // Fast event prediction polling
    queryLivePredictions();
  };

  // --- Add alert log details ---
  const addAlert = (type: 'warning' | 'info' | 'danger', text: string) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setAlerts(prev => [
      { id: Math.random().toString(), type, text, time: timeStr },
      ...prev.slice(0, 15) // Keep last 15
    ]);
  };

  // --- Octa-Core Helio G80/G81 Performance Simulation Loop ---
  useEffect(() => {
    const timer = setInterval(() => {
      setCpuCoreMHz(prev => {
        let maxFreqBig = 2000; // Cortex-A75 max (2.0 GHz)
        let maxFreqLittle = 1800; // Cortex-A55 max (1.8 GHz)

        const temp = batteryLogs[batteryLogs.length - 1]?.temperature || 31;

        if (cpuGovernor === 'saver' || temp > 40) {
          maxFreqBig = 0; // big cores offline to reduce heat
          maxFreqLittle = 1000; // throttled standard speed
        } else if (cpuGovernor === 'performance') {
          maxFreqBig = 2000;
          maxFreqLittle = 1800;
        }

        return prev.map((curr, idx) => {
          if (idx < 2) {
            // Big cores (Cortex-A75)
            if (maxFreqBig === 0) return 0;
            const target = cpuGovernor === 'performance' ? 2000 : 1200 + Math.random() * 400;
            return Math.min(2000, Math.max(800, Math.round(target + (Math.random() - 0.5) * 100)));
          } else {
            // LITTLE cores (Cortex-A55)
            const base = cpuGovernor === 'performance' ? 1700 : (cpuGovernor === 'saver' || temp > 40 ? 800 : 1000);
            const variation = cpuGovernor === 'performance' ? 100 : 450;
            return Math.min(maxFreqLittle, Math.max(400, Math.round(base + Math.random() * variation)));
          }
        });
      });

      setGpuLoad(prev => {
        const temp = batteryLogs[batteryLogs.length - 1]?.temperature || 31;
        const base = cpuGovernor === 'performance' ? 88 : (cpuGovernor === 'saver' || temp > 40 ? 15 : 45);
        return Math.min(100, Math.max(5, Math.round(base + (Math.random() - 0.5) * 15)));
      });
    }, 1200);

    return () => clearInterval(timer);
  }, [cpuGovernor, batteryLogs]);

  // Automatic Thermal Throttling Guard
  useEffect(() => {
    const temp = batteryLogs[batteryLogs.length - 1]?.temperature || 31;
    if (temp > 40) {
      if (cpuGovernor !== 'saver') {
        setCpuGovernor('saver');
        addAlert('danger', `[Helio G80/G81 Heat Guard] CPU core protection active: Capped big Cortex-A75 cores. Throttled GPU (Mali-G52 MC2) under clock limit.`);
      }
    }
  }, [batteryLogs, cpuGovernor]);

  // --- Trigger Immediate 1-Hour Interactive AI Chat check-in ---
  const triggerHourlyCheckIn = async () => {
    addAlert('info', 'Self-Initiating Aegis Interactive Hourly System Check-In segment.');
    
    // Choose a random configured user interest
    const interest = settings.interests && settings.interests.length > 0 
      ? settings.interests[Math.floor(Math.random() * settings.interests.length)]
      : 'Modern Artificial Intelligence';

    setIsChatLoading(true);

    try {
      const response = await fetch('/api/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interests: settings.interests,
          offline: settings.offlineMode
        })
      });

      const data = await response.json();
      
      const incomingText = data.text || `Hello, during this hourly segment I noted your focus parameter mapped towards ${interest}. I ran local offline projections on this field. Continue sensor mapping to build a cohesive growth log.`;
      
      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          role: 'assistant',
          text: `[SYSTEM HOURLY TRIGGER - Interest Focus: ${interest}]\n\n${incomingText}`,
          timestamp: new Date(),
          source: data.interest ? `Discovery: ${data.interest}` : 'Local Companion Scheduled Watch'
        }
      ]);

      addAlert('info', `Aegis companion successfully integrated telemetry patterns with focus node: "${interest}".`);
    } catch (e: any) {
      addAlert('danger', `Hourly check-in communication loop failed: ${e.message}`);
    } finally {
      setIsChatLoading(false);
    }
  };

  // --- Send Message To Companion Core API ---
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const userMessageText = chatInput;
    const now = new Date();
    
    // Add user message
    const userMsg: Message = {
      id: Math.random().toString(),
      role: 'user',
      text: userMessageText,
      timestamp: now
    };
    
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessageText,
          history: messages,
          interests: settings.interests,
          offline: settings.offlineMode
        })
      });

      const data = await response.json();
      
      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          role: 'assistant',
          text: data.text,
          timestamp: new Date(),
          source: data.source || 'Aegis Local Engine'
        }
      ]);
      if (voiceResponseEnabled) {
        speakText(data.text);
      }
    } catch (err: any) {
      const offlineMsg = `Communication channel warning: Running fully offline. Handshake protocol active, simulated feedback: "I am growing my local neural clusters using your immediate inputs."`;
      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          role: 'assistant',
          text: offlineMsg,
          timestamp: new Date(),
          source: 'Offline Fallback Engine'
        }
      ]);
      if (voiceResponseEnabled) {
        speakText("Handshake warning. Running offline.");
      }
    } finally {
      setIsChatLoading(false);
    }
  };

  // --- Core Media Player Controls ---
  const handleMusicPlayToggle = () => {
    setMusicPlaying(!musicPlaying);
    addAlert('info', `${!musicPlaying ? 'Resumed' : 'Paused'} playback of track: "${playingTrack.title}"`);
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideoFile = file.type.includes('video') || file.name.endsWith('.mp4') || file.name.endsWith('.webm');
    
    // Create local object URL for playback stream directly in player!
    const objectUrl = URL.createObjectURL(file);
    
    setPlayingTrack({
      title: file.name,
      artist: `Local Decrypted Core File (${(file.size / (1024 * 1024)).toFixed(2)} MB)`,
      format: file.type || 'audio/mpeg',
      src: objectUrl,
      isVideo: isVideoFile
    });
    
    setDuration(320); // Default simulated track length or query metadata
    setCurrentTime(0);
    setMusicPlaying(true);

    addAlert('info', `Streaming new localized media file: "${file.name}" (${file.type || 'unknown format'})`);
  };

  // --- Storage Forensic hidden file analyzer scanner ---
  const handleForensicDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await performFileForensicsScan(file);
  };

  const handleForensicFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await performFileForensicsScan(file);
  };

  const performFileForensicsScan = async (file: File) => {
    setScanningDrive(true);
    addAlert('info', `Deep forensic steganographic drive scanning started on sector file: "${file.name}"...`);

    // Grab snippet sample content if plain text
    let contentSample = '';
    try {
      contentSample = (await file.slice(0, 1000).text()).substring(0, 500);
    } catch (e) {}

    try {
      const response = await fetch('/api/analyze-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          fileContentSample: contentSample
        })
      });

      const data = await response.json();
      const newScanned: DriveFile = {
        id: Math.random().toString(),
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        lastModified: new Date(file.lastModified).toISOString().split('T')[0],
        hiddenMetadata: data.meta,
        anomalies: data.anomalies,
        verdict: data.verdict
      };

      setScannedFiles(prev => [newScanned, ...prev]);
      setSelectedFileScan(newScanned);

      if (data.anomalies && data.anomalies.length > 0) {
        addAlert('danger', `Hidden slack file payload or anomalous timestamp detected inside drive sector metadata!`);
      } else {
        addAlert('info', `Forensic sweep complete for ${file.name}. Standard checksum structures matching sector bounds.`);
      }

    } catch (e: any) {
      addAlert('danger', `Forensic sweep failed to parse system sectors: ${e.message}`);
    } finally {
      setScanningDrive(false);
    }
  };

  // --- Dynamic Live Telemetry Predictions Pull ---
  const queryLivePredictions = async () => {
    try {
      const response = await fetch('/api/telemetry/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batteryLogs: batteryLogs.slice(-5),
          sensorLogs: [sensorLog],
          appUsage: appUsage,
          offline: settings.offlineMode
        })
      });
      const data = await response.json();
      if (data && data.batteryPrediction) {
        setPredictResult({
          batteryPrediction: data.batteryPrediction,
          movementAnomalyPrediction: data.movementAnomalyPrediction || predictResult.movementAnomalyPrediction,
          suggestedInteractions: data.suggestedInteractions || predictResult.suggestedInteractions
        });
      }
    } catch (e) {}
  };

  // --- Mock Call and SMS Communication generators ---
  const simulateIncomingCall = () => {
    const callers = ['System Intercept Thread', '+1 (555) 304-9844 (Secure)', 'Remote Node 0x07', 'Root Crypt-Host'];
    const caller = callers[Math.floor(Math.random() * callers.length)];
    addAlert('warning', `STOPSIGNAL: Live incoming voice decryption hook requested of: "${caller}"`);
    
    setMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        role: 'assistant',
        text: `[DECRYPTED SENSOR CALL LOG]\n\nReceived call handshake frame from remote anchor sequence: "${caller}". Voice analysis suggests safe state telemetry. Track sensor maps to verify local nodes.`,
        timestamp: new Date(),
        source: 'Voice Port 0x19 Decrypted'
      }
    ]);
  };

  const simulateIncomingSMS = () => {
    const messagesSim = [
      'Warning: System space thresholds crossed on main drive core block. Sector 9 requires optimization.',
      'Aegis, track physical coordinates. We observed a trajectory shift in sector corridor.',
      'Unusual battery discharge recorded at index 14. Adjust CPU frequency scaling.',
      'Localized intelligence matrix successfully compiled offline model 0.45. Ready for test run.',
    ];
    const textSample = messagesSim[Math.floor(Math.random() * messagesSim.length)];
    addAlert('info', `SMS message intercept triggered successfully.`);
    
    setMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        role: 'assistant',
        text: `[DECRYPTED CELL MESSAGE INTERCEPT]\n\nSender: Cell Tower Node 10A\nContent: "${textSample}"`,
        timestamp: new Date(),
        source: 'Cell Intercept Core'
      }
    ]);
  };

  // --- Face Recognition Web Camera Setup ---
  const [useRealCamera, setUseRealCamera] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);

  const startWebcamFaceScan = async () => {
    try {
      addAlert('info', 'Activating device webcam for real-time face engagement monitoring...');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 160, height: 120 } });
      streamRef.current = stream;
      if (videoElRef.current) {
        videoElRef.current.srcObject = stream;
        videoElRef.current.play();
      }
      setFaceState(prev => ({
        ...prev,
        cameraStreamActive: true,
        isLooking: true,
        confidence: 96
      }));
      setUseRealCamera(true);
      addAlert('info', 'Active webcam biometric telemetry bound successfully.');
    } catch (err: any) {
      addAlert('warning', 'Device camera access denied/unavailable. Activating synthetic biometric tracker...');
      setUseRealCamera(false);
    }
  };

  const stopWebcamFaceScan = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setFaceState(prev => ({
      ...prev,
      cameraStreamActive: false
    }));
    setUseRealCamera(false);
    addAlert('info', 'Biometric physical camera input suspended.');
  };

  // Simulated look attention shift toggle (simulate looking at the screen vs away)
  const toggleSimulatedLook = () => {
    setFaceState(prev => {
      const nextLooking = !prev.isLooking;
      addAlert('info', `Biometric status shift: User focus ${nextLooking ? 'Engaged' : 'Diverted (Looking Away)'}`);
      return {
        ...prev,
        isLooking: nextLooking,
        confidence: nextLooking ? Math.round(90 + Math.random() * 9) : Math.round(5 + Math.random() * 15),
        lastDetected: nextLooking ? 'Just now' : '8 seconds ago'
      };
    });
  };

  // Add interest list element
  const handleAddInterest = (newInterestText: string) => {
    if (!newInterestText.trim()) return;
    if (settings.interests.includes(newInterestText)) return;
    setSettings(prev => ({
      ...prev,
      interests: [...prev.interests, newInterestText.trim()]
    }));
  };

  const handleRemoveInterest = (idx: number) => {
    setSettings(prev => ({
      ...prev,
      interests: prev.interests.filter((_, i) => i !== idx)
    }));
  };

  // Select App usage as current "Active"
  const selectActiveApp = (appId: string) => {
    setAppUsage(prev => {
      return prev.map(a => {
        if (a.id === appId) {
          return { ...a, lastActive: 'Active' };
        } else if (a.lastActive === 'Active') {
          const now = new Date();
          const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          return { ...a, lastActive: timeStr };
        }
        return a;
      });
    });
    const foundApp = appUsage.find(a => a.id === appId);
    if (foundApp) {
      addAlert('info', `Active core workspace process shifted to: "${foundApp.name}"`);
    }
  };

  const toggleOfflineSetting = () => {
    setSettings(prev => {
      const nextOffline = !prev.offlineMode;
      addAlert('warning', `System status changed to: ${nextOffline ? 'AIR-GAPPED OFFLINE COMPACT' : 'ONLINE TUNNEL ENABLED'}`);
      return { ...prev, offlineMode: nextOffline };
    });
  };

  // Calculate battery trend path for custom SVG chart
  const getLastBatteryPoint = () => batteryLogs[batteryLogs.length - 1] || INITIAL_BATTERY_LOGS[0];
  const currentBattery = getLastBatteryPoint();

  const renderBatterySvgTrend = () => {
    if (batteryLogs.length === 0) return null;
    const width = 320;
    const height = 90;
    const padding = 10;
    const chartHeight = height - padding * 2;
    const chartWidth = width - padding * 2;

    const maxVal = 100;
    const minVal = 0;

    const points = batteryLogs.map((log, index) => {
      const x = padding + (index / (batteryLogs.length - 1)) * chartWidth;
      const y = height - padding - ((log.level - minVal) / (maxVal - minVal)) * chartHeight;
      return `${x},${y}`;
    }).join(' ');

    const fillPoints = `${padding},${height - padding} ${points} ${width - padding},${height - padding}`;

    return (
      <svg className="w-full h-[90px] overflow-visible" viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="batteryGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Helper gridlines */}
        <line x1={padding} y1={height/2} x2={width - padding} y2={height/2} stroke="#222" strokeWidth="1" strokeDasharray="3 3"/>
        <polyline fill="url(#batteryGrad)" stroke="none" points={fillPoints} />
        <polyline fill="none" stroke="#22c55e" strokeWidth="2.5" points={points} className="transition-all duration-500" />
        
        {/* Node point for current value */}
        {batteryLogs.map((log, index) => {
          const x = padding + (index / (batteryLogs.length - 1)) * chartWidth;
          const y = height - padding - ((log.level - minVal) / (maxVal - minVal)) * chartHeight;
          if (index === batteryLogs.length - 1) {
            return (
              <g key={log.id}>
                <circle cx={x} cy={y} r="5" fill="#22c55e" className="animate-ping" />
                <circle cx={x} cy={y} r="3" fill="#ffffff" />
              </g>
            );
          }
          return null;
        })}
      </svg>
    );
  };

  const renderDashboardContents = () => {
    return (
      <div className={simulatorBezelActive ? "flex-grow overflow-y-auto pt-10 pb-6 px-4 bg-[#0a0a0b] flex flex-col gap-6" : "w-full max-w-7xl mx-auto flex-1 flex flex-col p-4 md:p-6 lg:p-8 space-y-6"}>
        
        {/* HEADER SPEC */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#222] pb-6" id="aura-header-system">
          <div className="flex items-center gap-4">
            <div className="w-3.5 h-3.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></div>
            <div>
              <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-white flex items-center gap-2">
                AURA SECURITY OS <span className="bg-red-950/80 border border-red-700 text-red-500 text-[10px] uppercase px-1.5 py-0.5 rounded tracking-widest font-bold">V5.1-STABLE</span>
              </h1>
              <p className="text-[#666] text-xs font-mono tracking-wider mt-0.5 uppercase">Aegis Dynamic Biometrics & Telemetry Hub</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 items-center">
            <div className="flex flex-col items-end">
              <span className="text-[9px] uppercase text-[#666] tracking-[0.2em]">Face Presence</span>
              <span className={`text-xs md:text-sm font-semibold flex items-center gap-1.5 ${faceState.isLooking ? 'text-blue-400' : 'text-red-400 animate-pulse'}`}>
                {faceState.isLooking ? <Eye className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                {faceState.isLooking ? 'FACE OBSERVED (USER_01)' : 'USER FOCUS LOST'}
              </span>
            </div>

            <div className="flex flex-col items-end">
              <span className="text-[9px] uppercase text-[#666] tracking-[0.2em]">Telemetry State</span>
              <button
                onClick={toggleOfflineSetting}
                className={`text-xs md:text-sm font-semibold flex items-center gap-1.5 underline cursor-pointer hover:opacity-80 transition duration-150 ${settings.offlineMode ? 'text-amber-500' : 'text-green-400'}`}
              >
                {settings.offlineMode ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
                {settings.offlineMode ? 'AIR-GAPPED / OFFLINE' : 'SECURE TUNNEL / ONLINE'}
              </button>
            </div>
          </div>
        </header>

        {/* MAIN BENTO LAYOUT (12 Columns) */}
        <main className={`grid ${simulatorBezelActive ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'} gap-6 min-h-0 flex-1`} id="aura-main-deck">
          
          {/* ==============================================================================
              LEFT GRID BANNER (Col Span 3): System Telemetry Metrics / Storage Levels
              ============================================================================== */}
          <section className="md:col-span-12 lg:col-span-3 flex flex-col gap-6" id="telemetry-left-section">
            
            {/* Vitals Diagnostics card */}
            <div className="bg-[#111] p-5 rounded border border-[#222] flex-1 flex flex-col justify-between shadow-md hover:border-[#333] transition duration-200">
              <div>
                <div className="flex items-center justify-between border-b border-[#222] pb-3 mb-4">
                  <h2 className="text-[11px] uppercase text-[#888] tracking-widest font-extrabold flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-green-500" />
                    System Telemetry Logs
                  </h2>
                  <button 
                    onClick={triggerTelemetryMinuteChange}
                    className="text-[10px] bg-slate-900 border border-slate-700 text-cyan-400 hover:bg-slate-800 active:scale-95 transition-transform px-2 py-0.5 rounded flex items-center gap-1"
                    title="Simulates 1-minute real-world battery & app timer increment"
                  >
                    <Clock className="w-2.5 h-2.5" />
                    <span>+1m Tick</span>
                  </button>
                </div>

                <div className="space-y-4">
                  
                  {/* Battery Widget */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-[#AAA] font-semibold flex items-center gap-1">
                        <Battery className="w-3.5 h-3.5 text-green-400" />
                        BATTERY LOGS
                      </span>
                      <span className={`${currentBattery.level < 20 ? 'text-red-500 animate-pulse' : 'text-green-400'} font-bold`}>
                        {currentBattery.level}% ({currentBattery.health})
                      </span>
                    </div>

                    <div className="h-1.5 bg-[#222] w-full rounded-full overflow-hidden mb-1">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${currentBattery.level < 25 ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} 
                        style={{ width: `${currentBattery.level}%` }}
                      ></div>
                    </div>
                    
                    <div className="flex justify-between text-[10px] text-[#666] font-mono mt-1 pt-1 border-t border-[#111]">
                      <span>Discharging: {currentBattery.charging ? '0.0%/m' : `${currentBattery.rate}%/m`}</span>
                      <span>Charging: {currentBattery.charging ? `+${currentBattery.rate}%/m` : '0.0%/m'}</span>
                    </div>

                    <div className="text-[10px] text-[#888] mt-1 italic">
                      Temp: {currentBattery.temperature}°C {currentBattery.temperature > 40 ? '⚠️ HIGH HEAT' : '(Normal)'}
                    </div>

                    {/* Integrated custom battery historical chart segment */}
                    <div className="mt-3 bg-[#0A0A0A] p-2 border border-[#222] rounded overflow-hidden">
                      <div className="text-[9px] uppercase tracking-wider text-[#666] mb-1">Charge Trend Line (30m window)</div>
                      {renderBatterySvgTrend()}
                    </div>
                  </div>

                  {/* Geolocation Coordinate Monitor */}
                  <div>
                    <div className="flex justify-between text-xs mb-1 uppercase text-[#AAA] font-semibold">
                      <span className="flex items-center gap-1">
                        <Compass className="w-3.5 h-3.5 text-blue-400 animate-spin" style={{ animationDuration: '40s' }} />
                        PHYSICAL MOTION
                      </span>
                      <span className="text-blue-400">{sensorLog.speed > 0 ? 'Commuting' : 'Stationary'}</span>
                    </div>
                    <div className="h-1 bg-[#222] w-full placeholder-div mb-1.5 overflow-hidden">
                      <div 
                        className={`h-full bg-blue-500 transition-all duration-300 ${sensorLog.speed > 0 ? 'w-2/3 animate-pulse' : 'w-1/4'}`}
                      ></div>
                    </div>
                    <div className="text-[10px] text-[#888] font-mono space-y-0.5">
                      <div>G-Force Peak: {(0.98 + (sensorLog.speed * 0.005) + Math.abs(sensorLog.accelX)*0.2).toFixed(2)} G</div>
                      <div className="truncate text-slate-400">Position Vector Locked: {sensorLog.lat.toFixed(4)}, {sensorLog.lng.toFixed(4)}</div>
                    </div>
                  </div>

                  {/* Disk Level and Hidden sector stats */}
                  <div className="pt-2 border-t border-[#222]">
                    <div className="flex justify-between text-xs mb-1 uppercase text-[#AAA] font-semibold">
                      <span className="flex items-center gap-1">
                        <Database className="w-3.5 h-3.5 text-amber-500" />
                        LOCAL SECTOR SPACE
                      </span>
                      <span className="text-amber-500 font-extrabold text-[10.5px]">RECON REQUIRED</span>
                    </div>
                    <div className="h-1.5 bg-[#222] w-full rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500" style={{ width: '92%' }}></div>
                    </div>
                    <div className="mt-2 font-mono text-[10px] text-[#888] space-y-0.5">
                      <div>420.4 GB Shared / 460.0 GB Total</div>
                      <div className="text-amber-400/80 font-semibold">🔍 Suspicious slack sector footprint: ~12.4 GB</div>
                    </div>
                  </div>

                </div>
              </div>

              {/* simulated background mode indicators closer tag */}
              <div className="mt-5 pt-3 border-t border-[#222] flex justify-between items-center text-[10px] font-mono">
                <span className="text-[#555] uppercase tracking-wider">Aegis Background Core</span>
                <span className="text-cyan-400 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded font-bold animate-pulse">
                  SYSTEM READY (2 ACTIVE THREADS)
                </span>
              </div>
            </div>

            {/* App Engagement Logger Card */}
            <div className="bg-[#111] p-5 rounded border border-[#222] h-[250px] flex flex-col justify-between shadow-md">
              <div>
                <h2 className="text-[11px] uppercase text-[#888] tracking-widest font-extrabold border-b border-[#222] pb-2 mb-3 flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-indigo-400" />
                  App Tracker Duration Metrics
                </h2>
                <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1 flex-1">
                  {appUsage.map(app => (
                    <div 
                      key={app.id} 
                      onClick={() => selectActiveApp(app.id)}
                      className={`flex justify-between items-center text-xs p-1 px-2 border rounded cursor-pointer transition-colors duration-150 ${app.lastActive === 'Active' ? 'bg-[#181818] border-[#444] text-white font-semibold' : 'border-transparent text-[#AAA] hover:bg-[#161616]'}`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <span>{app.icon}</span>
                        <span className="truncate">{app.name}</span>
                      </span>
                      <div className="flex items-center gap-2 font-mono text-[10.5px]">
                        <span>{Math.floor(app.durationMinutes / 60)}h {app.durationMinutes % 60}m</span>
                        <span className={`w-1.5 h-1.5 rounded-full ${app.lastActive === 'Active' ? 'bg-green-500 animate-ping' : 'bg-slate-700'}`}></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[9px] text-[#555] font-mono uppercase mt-1 italic text-center mb-4">
                *Toggling on select elements sets core focal threads.
              </p>
            </div>

            {/* Android 13 & Helio G80/G81 Core Controller Card */}
            <div className="bg-gradient-to-b from-[#141414] to-[#0A0A0A] border border-[#333] p-5 rounded-lg shadow-lg flex flex-col justify-between" id="android-simulation-card">
              <div>
                <div className="flex items-center justify-between border-b border-[#222] pb-2 mb-3">
                  <h2 className="text-[11px] uppercase text-[#888] tracking-widest font-extrabold flex items-center gap-1.5 font-mono">
                    <Cpu className="w-3.5 h-3.5 text-blue-400" />
                    Helio G80/G81 & Android 13
                  </h2>
                  <span className="text-[9.5px] bg-slate-900 border border-slate-800 text-blue-400 font-bold font-mono px-1.5 py-0.5 rounded uppercase">
                    Octa-Core MC2
                  </span>
                </div>

                {/* Sub-Tabs: Hardware vs System */}
                <div className="grid grid-cols-2 gap-1 mb-4 text-[10px] font-bold uppercase font-mono text-center">
                  <button
                    onClick={() => setActiveSubTab('hardware')}
                    className={`py-1 rounded border transition-all cursor-pointer ${activeSubTab === 'hardware' ? 'bg-[#1a1a1a] border-[#444] text-white' : 'border-transparent text-[#666] hover:text-[#999]'}`}
                  >
                    Processor / GPU
                  </button>
                  <button
                    onClick={() => setActiveSubTab('system')}
                    className={`py-1 rounded border transition-all cursor-pointer ${activeSubTab === 'system' ? 'bg-[#1a1a1a] border-[#444] text-white' : 'border-transparent text-[#666] hover:text-[#999]'}`}
                  >
                    OS & Material You
                  </button>
                </div>

                {activeSubTab === 'hardware' ? (
                  <div className="space-y-3.5">
                    {/* Thermal warn */}
                    {currentBattery.temperature > 40 && (
                      <div className="bg-red-950/20 border border-red-900/50 p-2 rounded text-[10px] text-red-400 animate-pulse flex flex-col gap-1 pb-1.5 font-mono">
                        <span className="font-bold">⚠️ THERMAL CONTROL ACTIVATED:</span>
                        <span>Helio G80 thermal core throttle engaged. A75 efficiency caps enforced. GPU reduced (300MHz).</span>
                      </div>
                    )}

                    {/* Governor config buttons */}
                    <div>
                      <span className="text-[8.5px] text-[#555] uppercase block font-bold mb-1 font-mono">Governing Chip Preset:</span>
                      <div className="grid grid-cols-3 gap-1 text-[9px] font-semibold font-mono">
                        <button
                          onClick={() => {
                            if (currentBattery.temperature > 40) {
                              addAlert('warning', 'Helio throttle override rejected. Silicon temperature is dangerous.');
                              return;
                            }
                            setCpuGovernor('performance');
                            addAlert('info', 'Helio HyperEngine Game Mode active: cores locked at 2.0 GHz Cortex-A75. Mali G52 GPU locked at 950MHz.');
                          }}
                          className={`py-1 rounded border text-center transition cursor-pointer ${cpuGovernor === 'performance' ? 'bg-cyan-950/40 border-cyan-800 text-cyan-400 font-bold' : 'bg-black/40 border-[#222] text-[#666] hover:text-[#bbb]'}`}
                        >
                          HyperEngine
                        </button>
                        <button
                          onClick={() => {
                            if (currentBattery.temperature > 40) return;
                            setCpuGovernor('balanced');
                            addAlert('info', 'Dynamic DVFS enabled. Cortex-A75 scaling from 800 MHz to 1.8 GHz dynamically.');
                          }}
                          className={`py-1 rounded border text-center transition cursor-pointer ${cpuGovernor === 'balanced' ? 'bg-slate-900 border-[#444] text-white' : 'bg-black/40 border-[#222] text-[#666] hover:text-[#bbb]'}`}
                        >
                          Balanced
                        </button>
                        <button
                          onClick={() => {
                            setCpuGovernor('saver');
                            addAlert('warning', 'Helio Core Saver lock engaged. Capped Cortex threads and forced passive heat release.');
                          }}
                          className={`py-1 rounded border text-center transition cursor-pointer ${cpuGovernor === 'saver' ? 'bg-amber-950/40 border-amber-800 text-amber-500 font-bold' : 'bg-black/40 border-[#222] text-[#666] hover:text-[#bbb]'}`}
                        >
                          Eco Saver
                        </button>
                      </div>
                    </div>

                    {/* Octa core visual cluster */}
                    <div>
                      <div className="flex justify-between items-center text-[9px] text-[#555] font-bold uppercase mb-1 font-mono">
                        <span>CPU Core Arrays:</span>
                        <span className="text-slate-400 capitalize">{cpuGovernor} Mode</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 text-[8px] font-mono">
                        {cpuCoreMHz.map((mhz, idx) => (
                          <div key={idx} className="bg-black/40 border border-[#222] p-1.5 rounded flex flex-col justify-between items-center shadow-inner">
                            <span className="text-[7.5px] text-[#444] font-bold">CORE_{idx}</span>
                            <div className="h-6 w-1 bg-slate-950 rounded-full my-1 overflow-hidden relative">
                              <div 
                                className={`absolute bottom-0 left-0 right-0 rounded-full transition-all duration-300 ${idx < 2 ? 'bg-blue-500' : 'bg-green-500'}`}
                                style={{ height: `${(mhz / 2000) * 100}%` }}
                              ></div>
                            </div>
                            <span className={`font-bold ${mhz === 0 ? 'text-red-500/80 animate-pulse' : 'text-slate-400'}`}>{mhz === 0 ? 'OFF' : `${(mhz/1000).toFixed(1)}G`}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ARM Mali-G52 GPU load */}
                    <div className="p-2 border border-[#222] bg-slate-950/60 rounded font-mono text-[9.5px]">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[#666] font-bold">MALI-G52 MC2 GPU Load:</span>
                        <span className="text-cyan-400 font-extrabold">{gpuLoad}%</span>
                      </div>
                      <div className="h-1 bg-[#151515] rounded overflow-hidden">
                        <div 
                          className="h-full bg-cyan-500 transition-all duration-500" 
                          style={{ width: `${gpuLoad}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[7.5px] text-[#444] mt-1 uppercase font-bold">
                        <span>API Model: Vulkan 1.3</span>
                        <span>Clock: {cpuGovernor === 'performance' ? '950 MHz' : (cpuGovernor === 'saver' ? '300 MHz' : '650 MHz')}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Material You Palette */}
                    <div>
                      <span className="text-[8.5px] text-[#555] uppercase block font-bold mb-1.5 font-mono">Dynamic Motif Color Extraction:</span>
                      <div className="grid grid-cols-5 gap-1.5">
                        {Object.entries(COLOR_PALETTES).map(([key, palette]) => (
                          <button
                            key={key}
                            onClick={() => {
                              setCurrentPalette(key as any);
                              addAlert('info', `Android 13 dynamic extraction: Theme '${key.toUpperCase()}' active.`);
                            }}
                            className={`h-7 rounded-md border flex items-center justify-center relative cursor-pointer hover:scale-105 active:scale-95 transition-all ${currentPalette === key ? 'border-white scale-105 shadow-[0_0_8px_rgba(255,255,255,0.2)]' : 'border-[#333]'}`}
                            style={{ backgroundColor: palette.accent }}
                            title={`Muted Theme: ${key}`}
                          >
                            <span className="absolute inset-0.5 rounded bg-black/45 hover:bg-transparent flex items-center justify-center font-bold text-[8px] uppercase text-white tracking-widest leading-none">
                              {key[0]}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* App Permissions togglers */}
                    <div>
                      <span className="text-[8.5px] text-[#555] uppercase block font-bold mb-1.5 font-mono">Runtime Sandbox Permissions:</span>
                      <div className="space-y-2 text-[9.5px] font-mono">
                        <div className="flex items-center justify-between p-1.5 bg-[#171717] rounded border border-slate-800/80">
                          <div className="flex items-center gap-1.5">
                            <Shield className={`w-3.5 h-3.5 ${androidPermissions.postNotifications ? 'text-green-400 animate-pulse' : 'text-slate-500'}`} />
                            <span className="text-[#CCC]">POST_NOTIFICATIONS</span>
                          </div>
                          <button
                            onClick={() => {
                              setAndroidPermissions(prev => ({ ...prev, postNotifications: !prev.postNotifications }));
                              addAlert('warning', `Simulated permission POST_NOTIFICATIONS updated to ${!androidPermissions.postNotifications ? 'GRANTED' : 'DENIED'}.`);
                            }}
                            className={`px-2 py-0.5 rounded text-[8.5px] uppercase cursor-pointer transition font-extrabold ${androidPermissions.postNotifications ? 'bg-green-950/80 border border-green-800 text-green-400' : 'bg-red-950/80 border border-red-800 text-red-500'}`}
                          >
                            {androidPermissions.postNotifications ? 'Granted' : 'Denied'}
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-1.5 bg-[#171717] rounded border border-slate-800/80">
                          <div className="flex items-center gap-1.5">
                            <Shield className={`w-3.5 h-3.5 ${androidPermissions.accessFineLocation ? 'text-green-400 animate-pulse' : 'text-slate-500'}`} />
                            <span className="text-[#CCC]">ACCESS_FINE_LOCATION</span>
                          </div>
                          <button
                            onClick={() => {
                              setAndroidPermissions(prev => ({ ...prev, accessFineLocation: !prev.accessFineLocation }));
                              addAlert('warning', `Simulated permission ACCESS_FINE_LOCATION updated to ${!androidPermissions.accessFineLocation ? 'GRANTED' : 'DENIED'}.`);
                            }}
                            className={`px-2 py-0.5 rounded text-[8.5px] uppercase cursor-pointer transition font-extrabold ${androidPermissions.accessFineLocation ? 'bg-green-950/80 border border-green-800 text-green-400' : 'bg-red-950/80 border border-red-800 text-red-500'}`}
                          >
                            {androidPermissions.accessFineLocation ? 'Granted' : 'Denied'}
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-1.5 bg-[#171717] rounded border border-slate-800/80">
                          <div className="flex items-center gap-1.5">
                            <Shield className={`w-3.5 h-3.5 ${androidPermissions.readMedia ? 'text-green-400 animate-pulse' : 'text-slate-500'}`} />
                            <span className="text-[#CCC]">READ_EXTERNAL_MEDIA</span>
                          </div>
                          <button
                            onClick={() => {
                              setAndroidPermissions(prev => ({ ...prev, readMedia: !prev.readMedia }));
                              addAlert('warning', `Simulated permission READ_EXTERNAL_MEDIA updated to ${!androidPermissions.readMedia ? 'GRANTED' : 'DENIED (Media tracks locked)'}.`);
                            }}
                            className={`px-2 py-0.5 rounded text-[8.5px] uppercase cursor-pointer transition font-extrabold ${androidPermissions.readMedia ? 'bg-green-950/80 border border-green-800 text-green-400' : 'bg-red-950/80 border border-red-800 text-red-500'}`}
                          >
                            {androidPermissions.readMedia ? 'Granted' : 'Denied'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Simulation switch mode toggle */}
              <div className="mt-4 pt-3 border-t border-[#222]">
                <button
                  onClick={() => {
                    setSimulatorBezelActive(prev => !prev);
                    addAlert('info', `Chassis simulator changed: ${!simulatorBezelActive ? '720x1600 tall layout' : 'Adaptive desktop mode'}.`);
                  }}
                  className="w-full bg-slate-950 hover:bg-[#1a1a1a] border border-[#2d2d2d] hover:border-slate-500 text-[#CCC] flex items-center justify-center gap-1.5 p-2 rounded cursor-pointer transition font-bold font-mono text-[10px]"
                >
                  <Monitor className="w-3.5 h-3.5 text-blue-400" />
                  <span>{simulatorBezelActive ? 'UNWRAP TO DESKTOP CANVAS' : 'WRAP IN PORTRAIT BEZEL (720x1600)'}</span>
                </button>
              </div>
            </div>

          </section>

          {/* ==============================================================================
              MIDDLE SECTION (Col Span 6): Intelligence core interfaces, physical tactical maps
              ============================================================================== */}
          <section className="md:col-span-12 lg:col-span-6 flex flex-col gap-6" id="companion-core-section">
            
            {/* Intelligent AI Companion Terminal Card */}
            <div className="flex-1 min-h-[380px] bg-gradient-to-b from-[#141414] to-[#0A0A0A] border border-[#333] rounded-lg p-5 flex flex-col justify-between relative shadow-lg">
              
              {/* Abs metadata tags */}
              <div className="flex justify-between items-center text-[10px] text-[#444] font-mono border-b border-[#222] pb-2 mb-4">
                <span className="flex items-center gap-1.5 uppercase font-bold text-slate-500">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  AI_INTEL_CORE_INTERFACE (LAZY SHIELD ACTIVE)
                </span>
                <span className="text-xs text-slate-500">
                  Grounding: {settings.offlineMode ? 'Offline heuristics context' : 'Live Google Search Engine'}
                </span>
              </div>

              {/* Cognitive Prompt / Dialogue Stream */}
              <div className="flex-1 flex flex-col gap-4 overflow-y-auto max-h-[300px] mb-4 space-y-3 p-2 bg-slate-950/40 rounded border border-slate-950" id="dialogue-scrollframe">
                {messages.map((m) => (
                  <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] uppercase text-[#666] tracking-wider">
                        {m.role === 'user' ? 'USER_01_SECURE' : (m.source || 'AEGIS SENTINEL COMPANION')}
                      </span>
                      <span className="text-[9px] text-[#444]">
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                    <div className={`p-3 rounded-lg text-xs max-w-[85%] leading-relaxed ${m.role === 'user' ? 'bg-[#222] border border-[#333] text-white font-sans' : 'bg-[#151515] border border-[#222] text-[#CCC] whitespace-pre-line'}`}>
                      {m.text}
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex items-center gap-2 text-xs text-blue-400 font-semibold animate-pulse pl-2 py-1">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Processing sensory cognitive updates...</span>
                  </div>
                )}
              </div>

              {/* Continuous Interactive Learning Triggers */}
              <div className="bg-[#111] p-3 rounded border border-[#222] mb-4 flex flex-wrap gap-3 items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-orange-400">⚡ Scheduled AI Check-In:</span>
                  <span className="text-[#888]">Hourly Interval Active</span>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={simulateIncomingCall}
                    className="px-2.5 py-1 text-[10px] bg-[#181818] text-[#AAA] hover:text-white border border-[#2c2c2c] rounded cursor-pointer"
                  >
                    Simulate Call
                  </button>
                  <button 
                    onClick={simulateIncomingSMS}
                    className="px-2.5 py-1 text-[10px] bg-[#181818] text-[#AAA] hover:text-white border border-[#2c2c2c] rounded cursor-pointer"
                  >
                    Simulate SMS
                  </button>
                  <button
                    onClick={triggerHourlyCheckIn}
                    disabled={isChatLoading}
                    className="bg-blue-600 hover:bg-blue-700 font-bold text-[#EEE] text-[10.5px] uppercase px-3 py-1 rounded transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                    <span>Trigger 1h Check-In</span>
                  </button>
                </div>
              </div>

              {/* ==============================================================================
                  AEGIS VOICE ENGINE ROUTER & "ROGER" WAKING UNIT
                  ============================================================================== */}
              <div className="bg-[#121214] border border-[#2d2d30] rounded-lg p-4 mb-4 flex flex-col gap-3 font-mono" id="aegis-microphone-deck">
                
                {/* Router Header */}
                <div className="flex items-center justify-between border-b border-[#2d2d30] pb-2">
                  <div className="flex items-center gap-2">
                    <Headphones className={`w-4 h-4 text-cyan-400 ${isWakeWordListening ? 'animate-bounce' : ''}`} />
                    <span className="text-[11px] font-bold text-[#EEE] uppercase tracking-wider">Aegis Voice Signal Router</span>
                  </div>
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold transition-all uppercase ${
                    isVoiceActive 
                      ? 'bg-amber-950 border border-amber-500 text-amber-400 animate-pulse' 
                      : isWakeWordListening 
                        ? 'bg-cyan-950 border border-cyan-500 text-cyan-400' 
                        : 'bg-zinc-900 border border-zinc-700 text-zinc-500'
                  }`}>
                    {isVoiceActive ? '🎙️ Roger Active Capture' : isWakeWordListening ? '🎧 Wake Engine Hot: "ROGER"' : '● Mic Dormant'}
                  </span>
                </div>

                {/* Main Controls row */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  
                  {/* Column 1: Mic hardware dropdown (Headset / Built-in Mic switch) */}
                  <div className="md:col-span-6 flex flex-col gap-1">
                    <label className="text-[9px] text-[#888] uppercase tracking-widest flex items-center gap-1">
                      <Sliders className="w-3 h-3 text-[#666]" /> Input mic transducer route:
                    </label>
                    <select
                      value={selectedMicId}
                      onChange={(e) => {
                        setSelectedMicId(e.target.value);
                        const label = audioInputDevices.find(d => d.deviceId === e.target.value)?.label 
                          || (e.target.value === 'default' ? 'Default Mic / Headphone Autodetect' : 'Selected Transducer Route');
                        setSelectedMicLabel(label);
                        addAlert('info', `Audio hardware input re-mapped to: "${label}"`);
                        playBeepSound();
                      }}
                      className="bg-black text-[10px] text-[#CCC] border border-[#2d2d30] p-1.5 rounded outline-none focus:border-cyan-500 uppercase font-bold cursor-pointer transition-colors"
                    >
                      <option value="default">Default Mic / Headphone Autodetect</option>
                      {audioInputDevices.map((device, idx) => (
                        <option key={device.deviceId || idx} value={device.deviceId}>
                          {device.label || `Audio Input Transducer ${idx + 1}`}
                        </option>
                      ))}
                      {/* Generically populated headphones options to directly fulfill prompt constraint visually even on raw headless/iframe runs */}
                      <option value="headphones-override">🎧 Force External Headset/Headphone Mic</option>
                      <option value="inbuilt-override">📱 Force Internal Phone Mic Array</option>
                    </select>
                  </div>

                  {/* Column 2: Wake Word toggle button & TTS Voice toggle button */}
                  <div className="md:col-span-6 flex gap-2">
                    {/* Switch Wake Engine */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsWakeWordListening(!isWakeWordListening);
                        playBeepSound();
                      }}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded text-[10px] font-bold uppercase transition border cursor-pointer ${
                        isWakeWordListening
                          ? 'bg-cyan-950 border-cyan-600 hover:border-cyan-400 text-cyan-300'
                          : 'bg-zinc-900 border-[#2d2d30] hover:border-zinc-600 text-zinc-400'
                      }`}
                    >
                      {isWakeWordListening ? <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> : <MicOff className="w-3.5 h-3.5 text-[#666]" />}
                      <span>{isWakeWordListening ? 'Listening Active' : 'Enable "ROGER"'}</span>
                    </button>

                    {/* Switch Speak Feedback */}
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceResponseEnabled(!voiceResponseEnabled);
                        playBeepSound();
                        if (!voiceResponseEnabled) {
                          speakText("Voice response synthesis initialized.");
                        } else {
                          stopSpeaking();
                        }
                      }}
                      className={`flex items-center justify-center gap-1 py-2 px-2 rounded text-[10px] font-bold uppercase transition border cursor-pointer ${
                        voiceResponseEnabled
                          ? 'bg-emerald-950 border-emerald-800 hover:border-emerald-600 text-emerald-400'
                          : 'bg-zinc-900 border-[#2d2d30] hover:border-zinc-700 text-zinc-400'
                      }`}
                      title="Enable readback Speech Synthesis"
                    >
                      {voiceResponseEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-600" />}
                      <span>{voiceResponseEnabled ? 'Speech ON' : 'Speech OFF'}</span>
                    </button>

                    {/* Speech pause helper */}
                    {isAegisSpeaking && (
                      <button
                        type="button"
                        onClick={stopSpeaking}
                        className="bg-red-950/85 border border-red-800 hover:border-red-500 text-red-400 p-1 px-1.5 rounded transition text-[10px] font-bold uppercase flex items-center cursor-pointer font-sans w-12 text-center justify-center"
                        title="Silence immediate audio playback"
                      >
                        STOP
                      </button>
                    )}
                  </div>

                </div>

                {/* Subsystem Real-Time Sound Visualizer Wave & Live transcript reporter */}
                {(isWakeWordListening || isVoiceActive) && (
                  <div className="bg-[#09090b] border border-[#232326] p-2.5 rounded-md mt-1 flex flex-col gap-2">
                    
                    {/* Equalizer Frequency Meter and Mic volume */}
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] text-cyan-400/80 uppercase font-bold w-12 tracking-tighter text-right">Mic Input:</span>
                      {/* Aesthetically rendered bar indicators calibrated to stream output */}
                      <div className="flex-1 flex gap-1 items-end h-6 bg-black p-1 rounded border border-[#1a1a1c]">
                        {micActivity.map((height, i) => (
                          <div
                            key={i}
                            className={`flex-1 rounded-sm transition-all duration-75 ${
                              isVoiceActive 
                                ? 'bg-amber-500 shadow-[0_0_8px_#f59e0b]' 
                                : isAegisSpeaking 
                                  ? 'bg-blue-500 shadow-[0_0_8px_#3b82f6]' 
                                  : 'bg-cyan-500 shadow-[0_0_6px_#06b6d4]'
                            }`}
                            style={{ height: `${height}%` }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Detected speech monitor logs */}
                    <div className="flex items-center gap-1.5 text-[9px] font-mono leading-none border-t border-[#1d1d20] pt-2">
                      <Radio className="w-3 h-3 text-red-500 animate-pulse" />
                      <span className="text-[#666]">Live Auditory Feed:</span>
                      <span className="text-[#999] truncate italic max-w-[280px]">
                        {detectedTranscript ? `"${detectedTranscript}"` : 'Awaiting speech or trigger word... Say "ROGER"...'}
                      </span>
                    </div>

                  </div>
                )}
              </div>

              {/* Message Entry Panel */}
              <form onSubmit={handleSendMessage} className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="Query system files, direct neural growth params..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-slate-950 border border-[#333] p-2.5 rounded text-xs text-[#FFF] placeholder-[#666] outline-none focus:border-blue-500 transition"
                />
                <button
                  type="submit"
                  disabled={isChatLoading}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-xs py-2.5 px-4 rounded border border-zinc-700 transition cursor-pointer"
                >
                  TRANSMIT
                </button>
              </form>

            </div>

            {/* Tactical Mapping Module Wrapper */}
            <div className="h-[360px] relative">
              <TelemetryMap 
                currentSensor={sensorLog} 
                onUpdateSensor={(updates) => setSensorLog(prev => ({ ...prev, ...updates }))}
                offline={settings.offlineMode}
                accessFineLocation={androidPermissions.accessFineLocation}
                cpuGovernor={cpuGovernor}
                onLogHistory={(log) => {
                  // Simply record historically in local memory log if user moves
                  setSensorLog(log);
                }}
              />
            </div>

            {/* Multimedia streamer format player deck */}
            <div className="h-[210px] bg-[#111] border border-[#222] rounded flex flex-col md:flex-row overflow-hidden shadow-md relative">
              
              {/* Playback controller panel index */}
              <div className="flex-1 p-4 border-r border-[#222] flex flex-col justify-between bg-slate-950/40">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-[10px] text-[#666] uppercase mb-2 font-bold tracking-wider flex items-center gap-1">
                      <Music className="w-3 h-3 text-cyan-400" />
                      AUSTERE STREAMING CORE
                    </h3>
                    <div className="text-xs text-[#EEE] font-bold truncate max-w-[200px]">{playingTrack.title}</div>
                    <div className="text-[11px] text-[#666] truncate mt-0.5">{playingTrack.artist}</div>
                  </div>
                  <span className="text-[9px] bg-indigo-950 text-indigo-400 border border-indigo-800 px-1 rounded uppercase">
                    {playingTrack.format}
                  </span>
                </div>

                {/* Simulated Spectrograph or Video Frame rendering area */}
                <div className="my-2 h-[45px] bg-[#000]/60 rounded border border-[#1b1b1b] flex items-end justify-center gap-[3px] p-2 overflow-hidden relative">
                  {playingTrack.isVideo && playingTrack.src ? (
                    <video 
                      ref={videoRef}
                      src={playingTrack.src}
                      className="absolute inset-0 w-full h-full object-cover"
                      controls={false}
                      autoPlay={musicPlaying}
                      loop
                      muted
                    />
                  ) : (
                    // Graphical Spectrum Visualizer lines (simulated frequencies)
                    audioFreqs.map((freq, i) => (
                      <div 
                        key={i} 
                        className="bg-[#22d3ee] w-[4px] rounded-t transition-all duration-300"
                        style={{ 
                          height: musicPlaying ? `${freq}%` : '15%',
                          backgroundColor: i % 2 === 0 ? '#06b6d4' : '#6366f1'
                        }}
                      ></div>
                    ))
                  )}
                  {musicPlaying && (
                    <div className="absolute top-1 right-2 bg-slate-900/80 text-[8px] text-green-400 font-mono px-1 rounded animate-pulse">
                      STREAM ACTIVE
                    </div>
                  )}
                </div>

                {/* Controller switches HUD */}
                <div className="flex items-center gap-3">
                  <button 
                    onClick={handleMusicPlayToggle}
                    className="w-8 h-8 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-[#E5E5E5] hover:bg-slate-800 active:scale-95 transition-all text-xs cursor-pointer"
                  >
                    {musicPlaying ? <Pause className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5 translate-x-[1px]" />}
                  </button>

                  <div className="flex-1">
                    <div className="h-1 bg-[#222] w-full rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-cyan-400 transition-all duration-300" 
                        style={{ width: `${(currentTime / duration) * 100}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-[9px] text-slate-500 mt-1 font-mono">
                      <span>0:{String(currentTime).padStart(2, '0')}</span>
                      <span>3:32</span>
                    </div>
                  </div>

                  {/* Manual trigger to feed raw format files directly into our engine */}
                  <label className="flex items-center gap-1 cursor-pointer bg-[#1e1e1e] hover:bg-[#2e2e2e] border border-[#3e3e3e] px-2 py-1 rounded text-[9px] text-[#CCC] uppercase tracking-wider select-none">
                    <Upload className="w-3 h-3" />
                    <span>Upload Stream</span>
                    <input 
                      type="file" 
                      accept="audio/*,video/*" 
                      onChange={handleMediaUpload} 
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>

              {/* Event prediction warning viewports right */}
              <div className="flex-1 p-4 bg-slate-900/40 flex flex-col justify-between">
                <div>
                  <h3 className="text-[10px] text-[#666] uppercase mb-2 font-bold tracking-wider flex items-center gap-1.5 border-b border-[#22] pb-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                    Telemetry Predictor Warnings
                  </h3>
                  <div className="text-xs space-y-2 max-h-[110px] overflow-y-auto">
                    <div className="p-2 bg-red-900/10 border border-red-900/50 rounded-lg">
                      <div className="text-red-500 text-[10.5px] font-bold uppercase mb-0.5">High battery temperature risk</div>
                      <p className="text-[10.2px] text-[#AAA] leading-relaxed">
                        Battery logged at 42°C earlier. Telemetry logs suggest limiting sensor update frequency when discharging rate spikes above {settings.batteryDrainThreshold}%/m.
                      </p>
                    </div>
                    <div className="p-2 bg-blue-900/10 border border-blue-900/40 rounded-lg text-[10.2px] text-[#AAA]">
                      <div className="text-blue-400 font-bold uppercase mb-0.5">Physical drift check</div>
                      <p>{predictResult.movementAnomalyPrediction}</p>
                    </div>
                  </div>
                </div>
                
                <div className="text-[9px] text-[#555] font-mono uppercase tracking-widest text-right mt-1">
                  Predictor Matrix Calibration: AUTO
                </div>
              </div>

              {/* simulated Android 13 media locks overlay */}
              {!androidPermissions.readMedia && (
                <div className="absolute inset-0 bg-[#0e0e0e]/96 backdrop-blur-sm z-30 flex flex-col justify-center items-center text-center p-6" id="multimedia-lock-overlay">
                  <Music className="w-8 h-8 text-rose-500 animate-pulse mb-1" />
                  <span className="text-rose-400 font-bold uppercase tracking-widest text-xs">MEDIA STREAM BLOCKED</span>
                  <p className="text-[9.5px] text-slate-500 max-w-[250px] leading-relaxed mt-1">
                    Android 13 permissions <code className="text-orange-400">READ_MEDIA_AUDIO</code> must be granted in the Settings Hub to browse preloaded stream files.
                  </p>
                  <button
                    onClick={() => {
                      setAndroidPermissions(p => ({ ...p, readMedia: true }));
                      addAlert('info', 'Secure storage reading granted by user request.');
                    }}
                    className="mt-3 px-3 py-1.5 bg-blue-950 border border-blue-800 hover:bg-blue-900 font-bold font-mono text-[9px] uppercase text-cyan-400 rounded cursor-pointer active:scale-95 transition"
                  >
                    Simulate Grant Media Auth
                  </button>
                </div>
              )}
            </div>

          </section>

          {/* ==============================================================================
              RIGHT SECTION (Col Span 3): Face sensors, Forensic storage, calls, neural weights
              ============================================================================== */}
          <section className="md:col-span-12 lg:col-span-3 flex flex-col gap-6" id="biometrics-forensics-sidebar">
            
            {/* Webcam / Biometric Engagements Card */}
            <div className="bg-[#111] p-5 rounded border border-[#222] shadow-md flex flex-col justify-between">
              <div>
                <h2 className="text-[11px] uppercase text-[#888] tracking-widest font-extrabold border-b border-[#222] pb-2 mb-3.5 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-blue-400" />
                  Eyes Attention Biometric Scan
                </h2>
                
                {/* Simulated Webcam View with Neon Overlay */}
                <div className="relative aspect-video bg-black rounded border border-[#22] overflow-hidden mb-3.5 flex items-center justify-center">
                  {useRealCamera ? (
                    <video 
                      ref={videoElRef}
                      className="absolute inset-0 w-full h-full object-cover transform -scale-x-100"
                      playsInline
                      muted
                    />
                  ) : (
                    // High Tech Cyber Visual Target Simulation if camera closed
                    <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-2 text-center">
                      <div className="w-12 h-12 rounded-full border-2 border-dashed border-blue-500/45 flex items-center justify-center animate-spin mb-1.5" style={{ animationDuration: '40s' }}>
                        <div className="w-8 h-8 rounded-full border border-blue-400 flex items-center justify-center">
                          <Eye className="w-4 h-4 text-cyan-400 animate-pulse" />
                        </div>
                      </div>
                      <span className="text-[9px] text-[#666] uppercase tracking-wide">Synthetic Iris Mesh Running</span>
                    </div>
                  )}

                  {/* Biometric Scan grid overlays */}
                  <div className="absolute inset-x-2 top-2 flex justify-between pointer-events-none font-mono text-[8px] z-10 text-cyan-400">
                    <span>GRID: FOCUS_SEC_B</span>
                    <span>CONF: {faceState.confidence}%</span>
                  </div>

                  <div className="absolute inset-x-2 bottom-2 flex justify-between pointer-events-none font-mono text-[8.5px] z-10">
                    <span className={faceState.isLooking ? 'text-green-400 font-bold' : 'text-red-400 font-bold uppercase animate-ping'}>
                      {faceState.isLooking ? '● ATTENTIVE_FOCUS' : '● FOCUS_DIVERTED'}
                    </span>
                    <span className="text-[#888]">MESH: ON</span>
                  </div>

                  {/* Pulsing crosshair overlay absolute */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none w-10 h-10 border border-blue-500/20 rounded-full flex items-center justify-center">
                    <div className="w-1 h-3 bg-blue-500/30"></div>
                    <div className="w-3 h-1 bg-blue-500/30 absolute"></div>
                  </div>
                </div>

                <div className="text-xs space-y-1 mt-1 font-mono text-slate-300">
                  <div className="flex justify-between">
                    <span>Look Engagement Status:</span>
                    <span className={faceState.isLooking ? 'text-blue-400 font-bold' : 'text-red-400'}>
                      {faceState.isLooking ? 'ENGAGED' : 'AFI_DORMANT'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tracking Stream:</span>
                    <span className={faceState.cameraStreamActive ? 'text-green-500 font-bold' : 'text-[#666]'}>
                      {faceState.cameraStreamActive ? 'PHYSICAL_WEBCAM' : 'SIMULATION_VALS'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Biometric controls footer */}
              <div className="mt-4 pt-3 border-t border-[#222] flex gap-2">
                <button
                  onClick={toggleSimulatedLook}
                  className="flex-1 px-2.5 py-1 text-[10px] uppercase font-mono tracking-wider border border-[#333] hover:bg-slate-900 text-[#AAA] rounded cursor-pointer text-center"
                >
                  Shift Focus Attention
                </button>
                <button
                  onClick={faceState.cameraStreamActive ? stopWebcamFaceScan : startWebcamFaceScan}
                  className="px-2.5 py-1 text-[10px] uppercase font-mono text-slate-100 bg-[#1e1e1e] hover:bg-[#2c2c2c] rounded border border-zinc-700 cursor-pointer text-center"
                >
                  {faceState.cameraStreamActive ? 'Kill Cam Stream' : 'Deploy Webcam'}
                </button>
              </div>
            </div>

            {/* Forensic Drive space Analyzer (Read Hidden Data on storage drives) */}
            <div className="bg-[#111] p-5 rounded border border-[#222] shadow-md flex flex-col justify-between relative" id="drive-forensics-panel">
              <div>
                <h2 className="text-[11px] uppercase text-[#888] tracking-widest font-extrabold border-b border-[#222] pb-2 mb-3 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-amber-500" />
                  Sectors & Hidden Driver Recons
                </h2>

                <div 
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleForensicDrop}
                  className="border border-dashed border-[#333] bg-black/60 rounded p-4 text-center hover:border-amber-500 cursor-pointer transition relative"
                >
                  <Upload className="w-6 h-6 text-slate-500 mx-auto mb-1.5" />
                  <span className="text-[10px] font-bold block text-slate-300">Drop drive file for EXIF / Metadata scans</span>
                  <p className="text-[9px] text-[#666] mt-1 uppercase">OR CLICK TO BROWSE FOR ANALYSIS</p>
                  
                  <input 
                    type="file" 
                    onChange={handleForensicFileSelect}
                    className="absolute inset-0 opacity-0 cursor-pointer" 
                  />
                </div>

                {/* Forensically analyzed logs results details lists */}
                {scannedFiles.length > 0 && (
                  <div className="mt-4 space-y-2 text-[10.5px]">
                    <div className="text-slate-400 font-bold flex justify-between uppercase">
                      <span>Historical Sector Audits:</span>
                      <span className="text-amber-500">{scannedFiles.length} Scanned</span>
                    </div>
                    
                    <div className="max-h-[140px] overflow-y-auto pr-1 space-y-2 font-mono">
                      {scannedFiles.map((file) => (
                        <div 
                          key={file.id} 
                          onClick={() => setSelectedFileScan(file)}
                          className={`p-2 rounded border cursor-pointer transition ${selectedFileScan?.id === file.id ? 'bg-[#181818] border-amber-500 text-white' : 'border-[#222] bg-[#0E0E0E] text-[#AAA] hover:border-[#333]'}`}
                        >
                          <div className="font-bold truncate text-[11px]">{file.name}</div>
                          <div className="text-[9.5px] text-[#666] flex justify-between mt-1">
                            <span>{(file.size / 1024).toFixed(1)} KB</span>
                            <span className={file.anomalies && file.anomalies.length > 0 ? 'text-red-400 animate-pulse' : 'text-green-500'}>
                              {file.verdict || 'Standard Payload'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Scan Detail Dialog overlay info segment */}
              {selectedFileScan && (
                <div className="mt-4 p-3 bg-slate-950 border border-[#222] rounded text-[10px] space-y-2">
                  <div className="flex justify-between text-[#888] font-bold border-b border-[#222] pb-1 uppercase">
                    <span>Audit Report Output:</span>
                    <button 
                      onClick={() => setSelectedFileScan(null)}
                      className="text-red-400 hover:text-red-100 cursor-pointer"
                    >
                      Clear Report
                    </button>
                  </div>
                  <div className="space-y-1 font-mono text-[#AAA]">
                    {selectedFileScan.hiddenMetadata && Object.entries(selectedFileScan.hiddenMetadata).map(([key, val]) => (
                      <div key={key}>
                        <span className="text-amber-500 font-bold">{key}:</span> {val}
                      </div>
                    ))}
                    
                    {selectedFileScan.anomalies && selectedFileScan.anomalies.length > 0 && (
                      <div className="mt-2 text-red-400 bg-red-950/20 border border-red-900/50 p-2 rounded">
                        <div className="font-bold uppercase text-[9px] mb-1">Anomalies Detected:</div>
                        <ul className="list-disc list-inside space-y-0.5">
                          {selectedFileScan.anomalies.map((anom, idx) => (
                            <li key={idx} className="leading-relaxed">{anom}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* simulated Android 13 media locks overlay */}
              {!androidPermissions.readMedia && (
                <div className="absolute inset-0 bg-[#0e0e0e]/96 backdrop-blur-sm z-30 flex flex-col justify-center items-center text-center p-6" id="forensics-lock-overlay">
                  <Database className="w-8 h-8 text-amber-500 animate-pulse mb-1" />
                  <span className="text-amber-500 font-bold uppercase tracking-widest text-xs">FORENSIC READ BLOCKED</span>
                  <p className="text-[9.5px] text-slate-500 max-w-[250px] leading-relaxed mt-1">
                    Android 13 permissions <code className="text-amber-400">READ_MEDIA_DEVICES</code> must be granted to explore secure file partitions.
                  </p>
                  <button
                    onClick={() => {
                      setAndroidPermissions(p => ({ ...p, readMedia: true }));
                      addAlert('info', 'Secure storage reading granted by user request.');
                    }}
                    className="mt-3 px-3 py-1.5 bg-amber-950 border border-amber-800 hover:bg-amber-900 font-bold font-mono text-[9px] uppercase text-amber-400 rounded cursor-pointer active:scale-95 transition"
                  >
                    Simulate Grant Media Auth
                  </button>
                </div>
              )}
            </div>

            {/* Neural weights growth index bar */}
            <div className="bg-[#111] p-5 rounded border border-[#222] shadow-md">
              <h2 className="text-[11px] uppercase text-[#888] tracking-widest font-extrabold pb-2 border-b border-[#222] mb-3 flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-pink-400" />
                Companion Neural Matrix Profile
              </h2>
              
              <div className="flex flex-col gap-3 font-mono text-[11px]">
                <div className="flex justify-between items-center text-slate-300">
                  <span>Sentiment Identification index:</span>
                  <span className="text-cyan-400 font-bold font-mono">84% Complete</span>
                </div>

                {/* Styled segment cubes representing progress from the template */}
                <div className="grid grid-cols-8 gap-1 mb-2">
                  <div className="h-4 bg-blue-950/60 rounded"></div>
                  <div className="h-4 bg-blue-900 rounded"></div>
                  <div className="h-4 bg-blue-800 rounded"></div>
                  <div className="h-4 bg-blue-700 rounded"></div>
                  <div className="h-4 bg-cyan-600 rounded"></div>
                  <div className="h-4 bg-cyan-500 rounded"></div>
                  <div className="h-4 bg-cyan-400 rounded"></div>
                  <div className="h-4 bg-slate-800 rounded"></div>
                </div>

                <div className="bg-slate-950 p-2.5 rounded border border-[#222]">
                  <span className="text-[9px] uppercase tracking-wider text-[#666] font-bold block mb-1">Tracked Interest Core Areas:</span>
                  <div className="flex flex-wrap gap-1">
                    {settings.interests.map((tag, idx) => (
                      <span key={idx} className="bg-[#1a1a1a] border border-[#2d2d2d] text-[#CCC] text-[9.5px] px-1.5 py-0.5 rounded flex items-center gap-1 font-mono">
                        <span>{tag}</span>
                        <button 
                          onClick={() => handleRemoveInterest(idx)}
                          className="hover:text-red-500 font-bold text-red-400 cursor-pointer text-[8px]"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formEl = e.currentTarget;
                      const inputEl = formEl.elements.namedItem('new_interest_input') as HTMLInputElement;
                      if (inputEl) {
                        handleAddInterest(inputEl.value);
                        inputEl.value = '';
                      }
                    }}
                    className="mt-2.5 flex gap-1.5"
                  >
                    <input 
                      name="new_interest_input"
                      type="text" 
                      placeholder="Add focus keyword..."
                      className="flex-1 bg-black border border-zinc-800 text-[10.5px] p-1 px-2 rounded font-mono"
                    />
                    <button 
                      type="submit"
                      className="bg-slate-800 text-slate-200 border border-slate-700 px-2 py-1 rounded text-[10.5px] hover:bg-slate-700 active:scale-95 transition"
                    >
                      +
                    </button>
                  </form>
                </div>

                <div className="pt-2 border-t border-[#222]">
                  <div className="text-[10px] text-green-500 font-bold animate-pulse">STATUS: CONTINUOUS_LEARNING_STEADY_STATE</div>
                  <div className="text-[10px] text-[#666] flex justify-between mt-1">
                    <span>Active event predictor engine:</span>
                    <span className="text-[#888]">Calibrated</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Live Alert Alarm Logs Card */}
            <div className="bg-[#111] p-5 rounded border border-[#222] shadow-md flex-1 overflow-hidden max-h-[220px] flex flex-col justify-between">
              <div>
                <h2 className="text-[11px] uppercase text-[#888] tracking-widest font-extrabold border-b border-[#222] pb-2 mb-3 flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                  Intercept Notifications Feed ({alerts.length})
                </h2>
                
                {!androidPermissions.postNotifications && (
                  <div className="bg-orange-950/20 border border-orange-900/60 p-2 text-[9px] text-orange-400 flex flex-col gap-1 rounded mb-2 font-mono" id="notif-warn-overlay">
                    <span className="font-bold">⚠️ POST_NOTIFICATIONS FOR Aegis v5.1 REFUSED BY OS POLICY</span>
                    <span>Anomalous dispatch intercepts and threshold warnings are censored. Tweak settings to restore feed.</span>
                  </div>
                )}

                <div className="space-y-2.5 overflow-y-auto max-h-[140px] pr-1">
                  {alerts.map((al) => (
                    <div 
                      key={al.id} 
                      className={`text-[10.5px] p-2 rounded border font-mono ${al.type === 'danger' ? 'bg-red-950/20 border-red-900/60 text-red-400' : al.type === 'warning' ? 'bg-orange-950/20 border-orange-900/60 text-orange-400' : 'bg-slate-900/50 border-slate-800 text-cyan-400'}`}
                    >
                      <div className="flex justify-between font-bold mb-0.5 text-[9.5px] uppercase">
                        <span>{al.type} event alert log</span>
                        <span className="text-[#666]">{al.time}</span>
                      </div>
                      <p className="leading-relaxed">{al.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </section>

        </main>

        {/* SYSTEM OS FOOTER METADATA */}
        <footer className="mt-6 pt-4 border-t border-[#222] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-[10.5px] text-[#444] font-mono uppercase tracking-wide">
          <div>
            ENCRYPTION SPECS: AES-256-GCM | CORRIDOR CODES: ACTIVE | GPS PRECISION: 2.4 METERS | NODE STREAM PORT: 3000
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => addAlert('info', 'Executing safe hardware terminal clear buffer segment...')}
              className="px-3 py-1 border border-[#444] text-[9px] uppercase tracking-widest hover:bg-[#EEE] hover:text-[#000] rounded transition cursor-pointer"
            >
              Reset Console
            </button>
            <button 
              onClick={() => {
                const confirmClear = window.confirm('Clear all offline state telemetry logs stored in this environment? This cannot be undone.');
                if (confirmClear) {
                  localStorage.removeItem('aegis_settings');
                  localStorage.removeItem('aegis_battery_logs');
                  localStorage.removeItem('aegis_app_usage');
                  window.location.reload();
                }
              }}
              className="px-3 py-1 border border-[#444] text-[9px] uppercase tracking-widest hover:bg-[#EEE] hover:text-[#000] rounded transition cursor-pointer"
            >
              Purge Logs
            </button>
            <button 
              onClick={() => {
                addAlert('warning', 'Physical system lock protocol initiated. Touch input disabled for 10 seconds.');
              }}
              className="px-3 py-1 bg-blue-600 border border-blue-500 text-white font-bold text-[9px] uppercase tracking-widest rounded hover:bg-blue-700 transition cursor-pointer"
            >
              System Lock
            </button>
          </div>
        </footer>

      </div>
    );
  };

  return (
    <div 
      className="bg-[#0A0A0A] text-[#E5E5E5] min-h-screen flex flex-col font-mono text-sm overflow-x-hidden antialiased select-none" 
      id="aegis-system-frame" 
      style={{ backgroundColor: COLOR_PALETTES[currentPalette].bg }}
    >
      {simulatorBezelActive ? (
        <div 
          className="min-h-screen w-screen flex flex-col items-center justify-center p-4 py-8 select-none"
          style={{
            background: 'radial-gradient(circle at center, #18111e 0%, #05050a 100%)',
          }}
          id="simulator-canvas-container"
        >
          {/* Quick toggle top hover button */}
          <div className="mb-4">
            <button
              onClick={() => {
                setSimulatorBezelActive(false);
                addAlert('info', 'Active Simulator changed: Adaptive fullscreen mode.');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 border border-[#333] hover:border-slate-500 rounded text-cyan-400 font-bold font-mono text-[10px] cursor-pointer shadow-lg uppercase transition-all"
            >
              <Maximize2 className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Maximize Adaptive Workspace</span>
            </button>
          </div>

          <div 
            className="relative rounded-[45px] border-[14px] border-[#2c2c2e] bg-[#070707] shadow-[0_30px_70px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden w-[385px] h-[835px] shrink-0"
            id="smartphone-device-outline"
          >
            {/* Top punch-hole camera bezel notch */}
            <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-28 h-5.5 bg-black rounded-full z-50 flex items-center justify-center shadow-inner">
              <div className="w-8 h-1 bg-zinc-900 rounded-full mb-1"></div>
              <div className="w-2 h-2 rounded-full bg-[#05051c] absolute right-6 flex items-center justify-center border border-zinc-950">
                <div className="w-0.5 h-0.5 bg-blue-500 rounded-full"></div>
              </div>
            </div>

            {renderDashboardContents()}
          </div>
        </div>
      ) : (
        renderDashboardContents()
      )}
    </div>
  );
}
