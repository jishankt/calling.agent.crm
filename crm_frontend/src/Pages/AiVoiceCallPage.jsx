import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { PhoneCall, PhoneOff, Send, RefreshCw, Bot, User, FileText, Mic, Square, Volume2, VolumeX, Pause } from "lucide-react";
import { API_BASE_URL } from "../config";

const cleanTextForSpeech = (raw) => {
  if (!raw) return "";
  return raw
    .replace(/\|[^\n]+\|/g, " ")
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1")
    .replace(/https?:\/\/[^\s]+/g, " ")
    .replace(/\[(?:Options:\s*)?[^\]]+\]/g, " ")
    .replace(/[\*\#\_\~]/g, "")
    .replace(/^[\s•\-\>]+/gm, " ")
    .replace(/\bAED\s*([0-9,]+(?:\.[0-9]{2})?)/gi, "$1 Dirhams")
    .replace(/([0-9,]+(?:\.[0-9]{2})?)\s*AED/gi, "$1 Dirhams")
    .replace(/\s+/g, " ")
    .trim();
};

const getPreferredVoice = (lang = "en") => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (lang === "ml") {
    return (
      voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith("ml") &&
          (v.name.includes("Natural") || v.name.includes("Google") || v.name.includes("Sobhana") || v.name.includes("Midhun"))
      ) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("ml")) ||
      null
    );
  }
  return (
    voices.find(
      (v) =>
        v.lang.startsWith("en") &&
        (v.name.includes("Natural") ||
          v.name.includes("Google") ||
          v.name.includes("Samantha") ||
          v.name.includes("Karen") ||
          v.name.includes("Daniel") ||
          v.name.includes("Jenny"))
    ) ||
    voices.find((v) => v.lang === "en-US" || v.lang === "en-GB") ||
    voices.find((v) => v.lang.startsWith("en")) ||
    voices[0] ||
    null
  );
};

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || localStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export default function AiVoiceCallPage() {
  const [leads, setLeads] = useState([]);
  const [phone, setPhone] = useState("9495959099");
  const [lang, setLang] = useState("ml");
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [recording, setRecording] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const logEndRef = useRef(null);
  const recRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
    return () => {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingIdx(null);
  };

  const speakText = (text, idx = null, audioB64 = "", audioMime = "audio/mp3", force = false) => {
    if (!voiceEnabled && !force) return;
    stopSpeech();
    if (audioB64) {
      try {
        const audio = new Audio(`data:${audioMime || "audio/mp3"};base64,${audioB64}`);
        audioRef.current = audio;
        setSpeakingIdx(idx);
        audio.onended = () => { setSpeakingIdx(null); audioRef.current = null; };
        audio.onerror = () => { setSpeakingIdx(null); audioRef.current = null; };
        audio.play().catch(() => { setSpeakingIdx(null); });
        return;
      } catch {
        // Fall through to speechSynthesis
      }
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const clean = cleanTextForSpeech(text);
      if (!clean) return;
      const utter = new SpeechSynthesisUtterance(clean);
      const v = getPreferredVoice(lang);
      if (v) utter.voice = v;
      utter.lang = lang === "ml" ? "ml-IN" : "en-US";
      utter.rate = 1.0;
      utter.pitch = 1.0;
      setSpeakingIdx(idx);
      utter.onend = () => setSpeakingIdx(null);
      utter.onerror = () => setSpeakingIdx(null);
      window.speechSynthesis.speak(utter);
    }
  };

  const toggleListen = (m, idx) => {
    if (speakingIdx === idx) {
      stopSpeech();
    } else {
      speakText(m.text, idx, m.audio_b64 || "", m.audio_mime || "audio/mp3", true);
    }
  };

  const fetchLeads = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/leads`, { headers: getAuthHeaders() });
      if (Array.isArray(res.data)) setLeads(res.data);
    } catch {
      // Ignore if user has no leads yet
    }
  };

  const fetchLogs = async () => {
    setLoadingLogs(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/voice/logs`, { headers: getAuthHeaders() });
      setLogs(Array.isArray(res.data) ? res.data : []);
    } catch {
      setLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    fetchLeads();
    fetchLogs();
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addMessage = (role, text, extra = {}) => {
    let newIdx = null;
    setMessages((prev) => {
      newIdx = prev.length;
      return [...prev, { role, text, time: new Date().toLocaleTimeString(), ...extra }];
    });
    return newIdx;
  };

  const startCall = async () => {
    if (!phone.trim() || busy) return;
    setBusy(true);
    setMessages([]);
    addMessage("system", "Connecting to AI Voice Agent & looking up CRM caller...");
    try {
      const res = await axios.post(
        `${API_BASE_URL}/voice/sim/start`,
        { phone: phone.trim(), lang },
        { headers: getAuthHeaders() }
      );
      const data = res.data;
      setSessionId(data.session_id);
      if (data.customer && data.customer.id) {
        addMessage("system", `CRM Match: ${data.customer.name} (${data.customer.type})`);
      } else {
        addMessage("system", "CRM Match: Unknown caller (no matching Lead/Customer phone)");
      }
      const bIdx = addMessage("bot", data.greeting, { audio_b64: data.audio_b64, audio_mime: data.audio_mime });
      speakText(data.greeting, bIdx, data.audio_b64, data.audio_mime);
    } catch (err) {
      addMessage("system", `Failed to start call: ${err.response?.data?.detail || err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const sendMessage = async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text || !sessionId || busy) return;
    if (!overrideText) setInput("");
    addMessage("user", text);
    setBusy(true);
    try {
      const res = await axios.post(
        `${API_BASE_URL}/voice/sim/message`,
        { session_id: sessionId, text },
        { headers: getAuthHeaders() }
      );
      if (res.data.reply) {
        const bIdx = addMessage("bot", res.data.reply, { audio_b64: res.data.audio_b64, audio_mime: res.data.audio_mime });
        speakText(res.data.reply, bIdx, res.data.audio_b64, res.data.audio_mime);
      }
      if (res.data.transfer) {
        addMessage("system", "Agent requested human transfer — ending & logging call.");
        await endCall(sessionId);
      }
    } catch (err) {
      addMessage("system", `Error: ${err.response?.data?.detail || err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const endCall = async (sidOverride) => {
    const sid = sidOverride || sessionId;
    if (!sid) return;
    setBusy(true);
    try {
      await axios.post(
        `${API_BASE_URL}/voice/sim/end`,
        { session_id: sid },
        { headers: getAuthHeaders() }
      );
      addMessage("system", "Call ended and transcript logged to CRM ActivityLog.");
      setSessionId(null);
      await fetchLogs();
    } catch (err) {
      addMessage("system", `Failed to log call: ${err.response?.data?.detail || err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const startRecording = async () => {
    if (!sessionId || busy || recording) return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognition.lang = lang === "ml" ? "ml-IN" : "en-IN";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        setRecording(true);
        recognition.onresult = async (event) => {
          const text = event.results?.[0]?.[0]?.transcript?.trim();
          setRecording(false);
          recRef.current = null;
          if (text) {
            await sendMessage(text);
          } else {
            addMessage("system", "Could not hear clear speech — please try again.");
          }
        };
        recognition.onerror = () => {
          setRecording(false);
          recRef.current = null;
          addMessage("system", "Mic speech recognition error — please try again.");
        };
        recognition.onend = () => {
          setRecording(false);
          recRef.current = null;
        };
        recRef.current = { type: "speech_rec", recognition };
        recognition.start();
        return;
      } catch {
        // Fall through to PCM recording
      }
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const proc = ctx.createScriptProcessor(4096, 1, 1);
      const chunks = [];
      proc.onaudioprocess = (e) => {
        chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      };
      src.connect(proc);
      proc.connect(ctx.destination);
      recRef.current = { stream, ctx, src, proc, chunks, sampleRate: ctx.sampleRate };
      setRecording(true);
    } catch (err) {
      addMessage("system", `Mic access denied: ${err.message}`);
    }
  };

  const stopRecording = async () => {
    const rec = recRef.current;
    if (!rec) return;
    if (rec.type === "speech_rec") {
      setRecording(false);
      recRef.current = null;
      rec.recognition.stop();
      return;
    }
    setRecording(false);
    recRef.current = null;
    rec.proc.disconnect();
    rec.src.disconnect();
    rec.stream.getTracks().forEach((t) => t.stop());
    await rec.ctx.close();

    const totalLen = rec.chunks.reduce((sum, c) => sum + c.length, 0);
    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (const c of rec.chunks) { merged.set(c, offset); offset += c.length; }

    // Downsample from browser sampleRate to 8000 Hz 16-bit PCM
    const ratio = rec.sampleRate / 8000;
    const outLen = Math.floor(merged.length / ratio);
    const pcm16 = new Int16Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const s = Math.max(-1, Math.min(1, merged[Math.floor(i * ratio)]));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(pcm16.buffer);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 8192) {
      bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    const pcm8k_b64 = btoa(bin);

    setBusy(true);
    addMessage("system", "Transcribing your voice...");
    try {
      const res = await axios.post(
        `${API_BASE_URL}/voice/sim/audio`,
        { session_id: sessionId, pcm8k_b64 },
        { headers: getAuthHeaders() }
      );
      if (res.data.transcript) {
        addMessage("user", res.data.transcript);
      } else {
        addMessage("system", "Could not hear clear speech — please try again.");
      }
      if (res.data.reply) {
        const bIdx = addMessage("bot", res.data.reply, { audio_b64: res.data.audio_b64, audio_mime: res.data.audio_mime });
        speakText(res.data.reply, bIdx, res.data.audio_b64, res.data.audio_mime);
      }
      if (res.data.transfer) {
        addMessage("system", "Agent requested human transfer — ending & logging call.");
        await endCall(sessionId);
      }
    } catch (err) {
      addMessage("system", `Voice error: ${err.response?.data?.detail || err.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ padding: "20px 24px", maxWidth: 1320, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "var(--text-primary, #0f172a)" }}>
            AI Voice Call
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-secondary, #64748b)" }}>
            Test live AI voice conversations against your CRM Leads, Sales Orders, and Activity Logs
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", gap: 20, alignItems: "start" }}>
        {/* Left: Call Simulator */}
        <div style={{
          background: "var(--card-bg, #ffffff)",
          border: "1px solid var(--border-color, #e2e8f0)",
          borderRadius: 12,
          padding: 18,
          boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
        }}>
          <div style={{ display: "flex", gap: 10, marginBottom: 12, flexWrap: "wrap" }}>
            <select
              value=""
              disabled={Boolean(sessionId)}
              onChange={(e) => { if (e.target.value) setPhone(e.target.value); }}
              style={{
                padding: "9px 12px", borderRadius: 8, border: "1px solid #cbd5e1",
                fontSize: 13, minWidth: 190, background: "#f8fafc", color: "#0f172a"
              }}
            >
              <option value="">Select a Lead phone...</option>
              {leads.map((l) => {
                const num = l.mobile_no || l.phone || l.primary_contact_number;
                if (!num) return null;
                const startRecording = async () => {
    if (!sessionId || busy || recording) return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognition.lang = lang === "ml" ? "ml-IN" : "en-IN";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        setRecording(true);
        recognition.onresult = async (event) => {
          const text = event.results?.[0]?.[0]?.transcript?.trim();
          setRecording(false);
          recRef.current = null;
          if (text) {
            await sendMessage(text);
          } else {
            addMessage("system", "Could not hear clear speech — please try again.");
          }
        };
        recognition.onerror = () => {
          setRecording(false);
          recRef.current = null;
          addMessage("system", "Mic speech recognition error — please try again.");
        };
        recognition.onend = () => {
          setRecording(false);
          recRef.current = null;
        };
        recRef.current = { type: "speech_rec", recognition };
        recognition.start();
        return;
      } catch {
        // Fall through to PCM recording
      }
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream);
      const proc = ctx.createScriptProcessor(4096, 1, 1);
      const chunks = [];
      proc.onaudioprocess = (e) => {
        chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      };
      src.connect(proc);
      proc.connect(ctx.destination);
      recRef.current = { stream, ctx, src, proc, chunks, sampleRate: ctx.sampleRate };
      setRecording(true);
    } catch (err) {
      addMessage("system", `Mic access denied: ${err.message}`);
    }
  };

  const stopRecording = async () => {
    const rec = recRef.current;
    if (!rec) return;
    if (rec.type === "speech_rec") {
      setRecording(false);
      recRef.current = null;
      rec.recognition.stop();
      return;
    }
    setRecording(false);
    recRef.current = null;
    rec.proc.disconnect();
    rec.src.disconnect();
    rec.stream.getTracks().forEach((t) => t.stop());
    await rec.ctx.close();

    const totalLen = rec.chunks.reduce((sum, c) => sum + c.length, 0);
    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (const c of rec.chunks) { merged.set(c, offset); offset += c.length; }

    // Downsample from browser sampleRate to 8000 Hz 16-bit PCM
    const ratio = rec.sampleRate / 8000;
    const outLen = Math.floor(merged.length / ratio);
    const pcm16 = new Int16Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const s = Math.max(-1, Math.min(1, merged[Math.floor(i * ratio)]));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(pcm16.buffer);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 8192) {
      bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    const pcm8k_b64 = btoa(bin);

    setBusy(true);
    addMessage("system", "Transcribing your voice...");
    try {
      const res = await axios.post(
        `${API_BASE_URL}/voice/sim/audio`,
        { session_id: sessionId, pcm8k_b64 },
        { headers: getAuthHeaders() }
      );
      if (res.data.transcript) {
        addMessage("user", res.data.transcript);
      } else {
        addMessage("system", "Could not hear clear speech — please try again.");
      }
      if (res.data.reply) {
        const bIdx = addMessage("bot", res.data.reply, { audio_b64: res.data.audio_b64, audio_mime: res.data.audio_mime });
        speakText(res.data.reply, bIdx, res.data.audio_b64, res.data.audio_mime);
      }
      if (res.data.transfer) {
        addMessage("system", "Agent requested human transfer — ending & logging call.");
        await endCall(sessionId);
      }
    } catch (err) {
      addMessage("system", `Voice error: ${err.response?.data?.detail || err.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
                  <option key={l.id} value={num}>
                    {l.full_name || `${l.first_name || ""} ${l.last_name || ""}`.trim()} ({num})
                  </option>
                );
              })}
            </select>

            <input
              type="text"
              value={phone}
              disabled={Boolean(sessionId)}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Caller phone (e.g. 9876543210)"
              style={{
                flex: 1, minWidth: 160, padding: "9px 12px", borderRadius: 8,
                border: "1px solid #cbd5e1", fontSize: 14
              }}
            />

            <select
              value={lang}
              disabled={Boolean(sessionId)}
              onChange={(e) => setLang(e.target.value)}
              title="Call Language"
              style={{
                padding: "9px 10px", borderRadius: 8, border: "1px solid #cbd5e1",
                fontSize: 13, background: "#f8fafc", color: "#0f172a", fontWeight: 600
              }}
            >
              <option value="ml">മലയാളം (ML)</option>
              <option value="en">English (EN)</option>
            </select>

            <button
              onClick={() => setVoiceEnabled((v) => { if (v) stopSpeech(); return !v; })}
              title={voiceEnabled ? "Mute AI Voice" : "Unmute AI Voice"}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "9px 12px",
                borderRadius: 8, border: "1px solid #cbd5e1", background: "#f8fafc",
                color: "#334155", fontSize: 13, cursor: "pointer"
              }}
            >
              {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            {!sessionId ? (
              <button
                onClick={startCall}
                disabled={busy}
                style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "9px 16px",
                  borderRadius: 8, border: "none", background: "#099268", color: "#fff",
                  fontWeight: 600, fontSize: 13, cursor: "pointer"
                }}
              >
                <PhoneCall size={15} /> Start AI Call
              </button>
            ) : (
              <button
                onClick={() => endCall()}
                disabled={busy}
                style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "9px 16px",
                  borderRadius: 8, border: "none", background: "#dc2626", color: "#fff",
                  fontWeight: 600, fontSize: 13, cursor: "pointer"
                }}
              >
                <PhoneOff size={15} /> End & Log Call
              </button>
            )}
          </div>

          <div style={{
            height: 360, overflowY: "auto", background: "#f8fafc", border: "1px solid #e2e8f0",
            borderRadius: 10, padding: 14, display: "flex", flexDirection: "column", gap: 10, marginBottom: 12
          }}>
            {messages.length === 0 && (
              <div style={{ margin: "auto", textAlign: "center", color: "#94a3b8", fontSize: 13 }}>
                Click <strong>Start AI Call</strong> to test greeting, order lookup, ticket creation, and call logging.
              </div>
            )}
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === "user" ? "flex-end" : m.role === "bot" ? "flex-start" : "center",
                  maxWidth: m.role === "system" ? "100%" : "82%",
                  background: m.role === "user" ? "#2563eb" : m.role === "bot" ? "#ffffff" : "transparent",
                  color: m.role === "user" ? "#ffffff" : m.role === "bot" ? "#0f172a" : "#64748b",
                  border: m.role === "bot" ? "1px solid #e2e8f0" : "none",
                  padding: m.role === "system" ? "2px 8px" : "9px 13px",
                  borderRadius: 10,
                  fontSize: m.role === "system" ? 12 : 13.5,
                  display: "flex", alignItems: "center", gap: 8
                }}
              >
                {m.role === "bot" && <Bot size={15} style={{ flexShrink: 0, color: "#099268" }} />}
                {m.role === "user" && <User size={15} style={{ flexShrink: 0 }} />}
                <span>{m.text}</span>
                {m.role === "bot" && (
                  <button
                    type="button"
                    onClick={() => toggleListen(m, idx)}
                    title={speakingIdx === idx ? "Pause" : "Listen"}
                    style={{
                      marginLeft: 6, display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "3px 8px", borderRadius: 999, border: "1px solid #cbd5e1",
                      background: speakingIdx === idx ? "#dcfce7" : "#f8fafc",
                      color: speakingIdx === idx ? "#166534" : "#334155",
                      fontSize: 11, fontWeight: 600, cursor: "pointer", flexShrink: 0
                    }}
                  >
                    {speakingIdx === idx ? <><Pause size={11} /> Pause</> : <><Volume2 size={11} /> Listen</>}
                  </button>
                )}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          {sessionId && (
            <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
              {(lang === "ml"
                ? [
                    "എന്റെ ഓർഡർ സ്റ്റാറ്റസ് പരിശോധിക്കാമോ?",
                    "ഡെലിവറി വൈകുന്നതിന് ഒരു സപ്പോർട്ട് ടിക്കറ്റ് ഉണ്ടാക്കൂ",
                    "എന്നെ ഒരു ഹ്യൂമൻ ഏജന്റിലേക്ക് ട്രാൻസ്ഫർ ചെയ്യൂ"
                  ]
                : [
                    "Check my order status",
                    "Create a support ticket for delivery delay",
                    "Transfer me to a human"
                  ]
              ).map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  disabled={busy}
                  style={{
                    fontSize: 12, padding: "5px 10px", borderRadius: 999,
                    border: "1px solid #cbd5e1", background: "#f1f5f9", color: "#334155", cursor: "pointer"
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={recording ? stopRecording : startRecording}
              disabled={!sessionId || (busy && !recording)}
              title={recording ? "Stop & Send Voice" : "Click to Speak"}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "10px 14px",
                borderRadius: 8, border: "none",
                background: recording ? "#dc2626" : "#2563eb",
                color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer",
                opacity: (!sessionId || (busy && !recording)) ? 0.5 : 1
              }}
            >
              {recording ? <><Square size={14} /> Stop</> : <><Mic size={15} /> Speak</>}
            </button>
            <input
              type="text"
              value={input}
              disabled={!sessionId || busy}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
              placeholder={sessionId ? "Type caller message..." : "Start a call first..."}
              style={{
                flex: 1, padding: "10px 12px", borderRadius: 8,
                border: "1px solid #cbd5e1", fontSize: 14
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!sessionId || busy || !input.trim()}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "10px 16px",
                borderRadius: 8, border: "none", background: "#0f172a", color: "#fff",
                fontWeight: 600, fontSize: 13, cursor: "pointer", opacity: (!sessionId || busy) ? 0.5 : 1
              }}
            >
              <Send size={14} /> Send
            </button>
          </div>
        </div>

        {/* Right: Recent Call Logs & Tickets */}
        <div style={{
          background: "var(--card-bg, #ffffff)",
          border: "1px solid var(--border-color, #e2e8f0)",
          borderRadius: 12,
          padding: 18,
          boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
              <FileText size={16} /> Recent AI Call Logs & Tickets
            </h3>
            <button
              onClick={fetchLogs}
              disabled={loadingLogs}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "6px 10px",
                borderRadius: 6, border: "1px solid #cbd5e1", background: "#f8fafc",
                fontSize: 12, cursor: "pointer"
              }}
            >
              <RefreshCw size={13} /> Refresh
            </button>
          </div>

          <div style={{ maxHeight: 460, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
            {logs.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", color: "#94a3b8", fontSize: 13 }}>
                No AI call logs recorded yet.
              </div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    border: "1px solid #e2e8f0", borderRadius: 8, padding: 12,
                    background: "#f8fafc", fontSize: 13
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{
                      fontWeight: 600, fontSize: 11, padding: "2px 8px", borderRadius: 999,
                      background: log.action === "AI_VOICE_TICKET" ? "#fef3c7" : "#dcfce7",
                      color: log.action === "AI_VOICE_TICKET" ? "#92400e" : "#166534"
                    }}>
                      {log.action}
                    </span>
                    <span style={{ fontSize: 11, color: "#64748b" }}>
                      {log.created_at ? new Date(log.created_at).toLocaleString() : ""}
                    </span>
                  </div>
                  <pre style={{
                    margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit",
                    fontSize: 12.5, color: "#334155", lineHeight: 1.45
                  }}>
                    {log.description}
                  </pre>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
