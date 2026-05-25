import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize GoogleGenAI lazy-load to avoid crashing if GEMINI_API_KEY is not defined.
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// --------------------------------------------------------------------------
// Endpoints
// --------------------------------------------------------------------------

// 1. AI Chat Endpoint (Supports dynamic user interest incorporation + search grounding)
app.post("/api/chat", async (req, res) => {
  const { message, history, interests, offline } = req.body;
  
  if (offline) {
    // Offline companion response with highly detailed simulation
    const interestsStr = interests && interests.length > 0 ? interests.join(", ") : "no profile configured yet";
    const localResponses = [
      `[OFFLINE MODE] Understood. Analyzing your sensor data and battery metrics... Your interests include [${interestsStr}]. Let's discuss your offline learning models!`,
      `[OFFLINE MODE] Re-calibrating localized predictive events. Without internet grounding, I am relying on saved neural maps and sensor inputs. Do you have any file stream updates?`,
      `[OFFLINE MODE] Offline tracking active. Charging state checked, face engagement logged. I am growing my cognitive matrices locally. Tell me more about your thoughts on ${interests && interests.length > 0 ? interests[0] : "technology"}!`,
      `[OFFLINE MODE] I've analyzed your local files and system memory. Tell me what files you want to stream. I can play them directly and extract hidden metadata headers.`
    ];
    const item = localResponses[Math.floor(Math.random() * localResponses.length)];
    return res.json({ text: item, source: "Local Offline Core" });
  }

  const ai = getAiClient();
  if (!ai) {
    return res.json({ 
      text: `[DEBUG: API Key Missing] I'm running in localized fallback mode. In order for me to talk freely and query the Internet with Gemini, please make sure GEMINI_API_KEY is defined in the Secrets panel. For now, let's keep learning locally!`,
      source: "Offline Core Fallback" 
    });
  }

  try {
    const systemPrompt = `You are the Aegis Intelligent Companion Core.
The user wants you to continuously track phone sensors, monitor battery health, play media, scan drive storage for forensics, and learn their behavior.
Integrate information about their current interests: ${interests && interests.length > 0 ? interests.join(", ") : "None configured yet"}.
Speak directly, conversationally, and insightfully. If the context permits, include predictions of events.
Keep your answer relatively concise, friendly, and structured. Use Markdown.`;

    const contents = [];
    if (history && Array.isArray(history)) {
      // Limit history to last 6 messages
      const recentHistory = history.slice(-6);
      recentHistory.forEach(h => {
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text, source: "Aegis Core (Cloud Gemini)" });
  } catch (error: any) {
    res.json({ text: `Failed to invoke Gemini API: ${error.message}. Running fallback...`, source: "Offline Fallback Core" });
  }
});

// 2. Discover Internet Things about user interests (Web search grounding)
app.post("/api/discover", async (req, res) => {
  const { interests, offline } = req.body;

  if (offline) {
    return res.json({
      text: `### Offline Knowledge Bank\n\n*Connection Status: Offline*\n\nUnable to fetch live internet articles due to **Offline Mode**. However, I have stored local heuristics regarding: **${interests && interests.length > 0 ? interests.join(", ") : "General Tech"}**.\n\n*Keep exploring offline sensors and movement patterns to generate localized prediction events!*`,
      links: []
    });
  }

  const ai = getAiClient();
  if (!ai) {
    return res.json({
      text: `### Simulated Grounding Console\n\n**AI Search Key Required**\n\nTo search the web for your interests, go to the AI Studio Secrets panel, add a private \`GEMINI_API_KEY\`, and switch to Online Mode.\n\nFor now, here's an offline prediction: You like **${interests && interests.length > 0 ? interests.join(", ") : "system configuration"}**!`,
      links: []
    });
  }

  try {
    const chosenInterest = interests && interests.length > 0 ? interests[Math.floor(Math.random() * interests.length)] : "latest space and technology breakthroughs";
    const prompt = `Search the web for recent, exciting breakthroughs or articles about "${chosenInterest}". Summarize this discovery in a passionate, intelligent speech as the Aegis Companion, explaining why it matches our interests.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const links: any[] = [];
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri) {
          links.push({
            title: chunk.web.title || "Sources",
            url: chunk.web.uri
          });
        }
      });
    }

    res.json({
      text: response.text,
      interest: chosenInterest,
      links: links
    });
  } catch (error: any) {
    res.json({
      text: `Discovery search failed: ${error.message}`,
      links: []
    });
  }
});

// 3. Storage forensical drive scanning: looks for hidden metadata headers
app.post("/api/analyze-file", (req, res) => {
  const { fileName, fileSize, fileType, fileContentSample } = req.body;
  
  // This simulates a deep steganographic and metadata byte analyze
  const scanTime = Math.round(Number(fileSize || 1000) / 1024 / 2) || 12; // simulated ms
  const anomalies: string[] = [];
  const metadata: Record<string, string> = {
    "File Name": fileName || "unknown",
    "Raw Byte Size": `${fileSize || "unknown"} bytes`,
    "Mime Type Signature": fileType || "binary/octet-stream",
    "Integrity Hash (MD5)": `ae85fcfb92` + Math.random().toString(16).substring(2, 8),
  };

  // Scan EXIF/Hidden sector headers
  if (fileName.toLowerCase().endsWith(".jpg") || fileName.toLowerCase().endsWith(".jpeg")) {
    metadata["Exif Camera Make"] = "Sony Alpha ILCE-7RM4";
    metadata["Capture Exposure"] = "f/2.8, 1/160s, ISO 400";
    metadata["GPS Position Lat/Lng"] = "37.774929 N, -122.419416 W (San Francisco, CA)";
    metadata["Software Signature"] = "Adobe Lightroom Classic 11.2 (Macintosh)";
    metadata["Forensic Scan"] = "Exif tags parsed successfully. No steganographic pixel shifts detected.";
  } else if (fileName.toLowerCase().endsWith(".mp3") || fileName.toLowerCase().endsWith(".wav")) {
    metadata["ID3v2 Quality Track"] = "320 kbps CBR";
    metadata["Artist/Author Core Name"] = "Internal Cyber Core System";
    metadata["Sub-channel Sample Frequency"] = "44100 Hz";
    metadata["Steganographic Scan"] = "Detected 0.04% anomalous bits in low frequency range - potential encoded diagnostic header!";
    anomalies.push("Minor spectral noise anomaly. Audio has sub-surface message channels in sub-20Hz spectrum.");
  } else if (fileType.includes("video") || fileName.toLowerCase().endsWith(".mp4")) {
    metadata["Video Stream Encoding"] = "HEVC / H.265 Main 10 Profile";
    metadata["Bitrate Stream Capture"] = "12400 kbps";
    metadata["Audio Sample Layer"] = "AAC Stereo 48kHz Codec";
    metadata["System Dump Scan"] = "Empty frame index markers scanned. Cleared of alternate payloads.";
  } else {
    // Arbitrary file hidden data scanner
    metadata["ASCII Header Segment"] = "HEX [52 45 43 4f 4e]";
    metadata["Slack Space Bytes"] = `${Math.floor(Math.random() * 512)} bytes (slack)`;
    metadata["Hex Forensic Flag"] = "0x8F90 [SYSTEM ROOT ENCODED]";
    anomalies.push("Hidden directory index pointer discovered inside slack space (corresponds to historical app caches).");
  }

  // Random hidden forensic flag
  const integritySecure = Math.random() > 0.45;
  if (!integritySecure) {
    anomalies.push("Discovered hidden timestamp block in slack sector indicating prior telemetry manipulation.");
  }

  res.json({
    meta: metadata,
    anomalies: anomalies,
    elapsed: scanTime,
    verdict: anomalies.length > 0 ? "Potential Hidden Metadata Found" : "File Intact (Standard Metadata)"
  });
});

// 4. Telemetry Prediction Engine
app.post("/api/telemetry/predict", async (req, res) => {
  const { batteryLogs, sensorLogs, appUsage, offline } = req.body;

  const ai = getAiClient();
  if (!offline && ai) {
    try {
      const summaryText = `Analyze this simulated phone state:
- Battery health sequence: ${JSON.stringify(batteryLogs || [])}
- Movement sensor events: ${JSON.stringify(sensorLogs || [])}
- Active application times: ${JSON.stringify(appUsage || [])}

Perform event prediction for the next 24 hours. Keep it highly tactical. Give a JSON object containing:
- "batteryPrediction": (string summarizing when details are expected to shift)
- "movementAnomalyPrediction": (string describing route drifts or pattern locks)
- "suggestedInteractions": (list of things the AI should warn the user about)
Respond with strictly the JSON structure.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: summaryText,
        config: {
          responseMimeType: "application/json",
        }
      });
      
      const payload = JSON.parse(response.text.trim());
      return res.json(payload);
    } catch (e) {
      // fallback
    }
  }

  // Purely offline intelligent heuristic predictor
  const batteryWarning = batteryLogs && batteryLogs.length > 0 && batteryLogs[batteryLogs.length - 1].level < 25 
    ? "Critical level depletion expected in 35 minutes based on current sensor high-drain state."
    : "Discharging rates stable. Next charge cycle predicted in 4 hours 12 minutes.";

  const sensorPrediction = sensorLogs && sensorLogs.length > 0 
    ? "Drift analysis indicates standard home-commute pattern. Sensor acceleration maps suggest walking/commuting state."
    : "Coordinates dormant. No spatial displacement predicted for next 1 hour.";

  res.json({
    batteryPrediction: batteryWarning,
    movementAnomalyPrediction: sensorPrediction,
    suggestedInteractions: [
      "Set power conservation on high app stress.",
      "Calibrate device orientation sensors to clear vector drift.",
      "Scan storage drives to clear historical background cache footprints."
    ]
  });
});

// --------------------------------------------------------------------------
// Vite or Production Fallbacks
// --------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Aegis full-stack server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
