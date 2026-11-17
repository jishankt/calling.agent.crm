import React, { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from "react";
import {
  X,
  Send,
  RefreshCw,
  Phone,
  Check,
  CheckCheck,
  Image as ImageIcon,
  ExternalLink,
  MessageCircle,
  Building,
  Mic,
  Trash2,
  Play,
  Pause,
} from "lucide-react";
import {
  findContactByPhone,
  findConversationByContactId,
  fetchConversationMessages,
  subscribeToConversationMessages,
  sendOutboundMessage,
  normalizePhoneNumber,
  formatDisplayPhone,
  getLast10Digits,
  getMessageDateBadge,
  getAccountDetails,
  detectCountryIso,
} from "../../services/octopusWhatsAppService";

/**
 * Interactive Audio / Voice Note Player for chat bubbles
 */
function VoiceNoteBubble({ audioUrl, isOutbound }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, [audioUrl]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch((err) => console.warn("Audio play error:", err));
      setIsPlaying(true);
    }
  };

  const formatSec = (sec) => {
    if (!sec || isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        minWidth: "220px",
        padding: "4px 0",
      }}
    >
      <audio ref={audioRef} src={audioUrl} preload="metadata" />

      {/* Play / Pause button */}
      <button
        type="button"
        onClick={togglePlay}
        style={{
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          backgroundColor: isOutbound ? "#00a884" : "#128C7E",
          border: "none",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          flexShrink: 0,
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.15)",
        }}
      >
        {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: "2px" }} />}
      </button>

      {/* Audio Wave / Scrubber Bar */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "3px" }}>
        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const pos = (e.clientX - rect.left) / rect.width;
            if (audioRef.current && duration > 0) {
              audioRef.current.currentTime = pos * duration;
            }
          }}
          style={{
            height: "5px",
            backgroundColor: isOutbound ? "rgba(0, 0, 0, 0.15)" : "#e2e8f0",
            borderRadius: "4px",
            position: "relative",
            cursor: "pointer",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progressPercent}%`,
              height: "100%",
              backgroundColor: isOutbound ? "#00a884" : "#128C7E",
              borderRadius: "4px",
              transition: "width 0.1s linear",
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "10.5px",
            color: "#667781",
          }}
        >
          <span>{formatSec(currentTime)}</span>
          <span>{duration > 0 ? formatSec(duration) : "Voice note"}</span>
        </div>
      </div>

      {/* Mic Icon indicator */}
      <div
        style={{
          width: "22px",
          height: "22px",
          borderRadius: "50%",
          backgroundColor: isOutbound ? "rgba(0, 168, 132, 0.15)" : "rgba(18, 140, 126, 0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: isOutbound ? "#00a884" : "#128C7E",
          flexShrink: 0,
        }}
        title="WhatsApp Voice Note"
      >
        <Mic size={12} />
      </div>
    </div>
  );
}

export default function WhatsAppChatWidget({
  isOpen,
  onClose,
  phoneNumber,
  contactName,
  entityType = "Lead",
  accountId = null,
  accountName = null,
  countryCode = null,
}) {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [messages, setMessages] = useState([]);
  const [contact, setContact] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [realtimeActive, setRealtimeActive] = useState(false);
  const [resolvedAccountName, setResolvedAccountName] = useState(accountName || "");

  // Voice note recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);

  const messagesEndRef = useRef(null);
  const chatBodyRef = useRef(null);
  const inputRef = useRef(null);

  const normalized = normalizePhoneNumber(phoneNumber);
  const last10 = getLast10Digits(phoneNumber);

  // Detect Country ISO Code & Flag for the phone number
  const countryInfo = useMemo(() => {
    if (!phoneNumber && !contact?.phone && !contact?.phone_normalized) return null;
    return (
      detectCountryIso(
        phoneNumber,
        contact?.phone || contact?.phone_normalized,
        countryCode
      ) || { prefix: "91", iso2: "IN", iso3: "IND", name: "India", flag: "🇮🇳" }
    );
  }, [phoneNumber, contact, countryCode]);

  // Formatted display phone with country prefix
  const displayPhone = useMemo(() => {
    return (
      formatDisplayPhone(phoneNumber, countryInfo?.prefix) ||
      phoneNumber ||
      "No phone number"
    );
  }, [phoneNumber, countryInfo]);

  /**
   * Scroll strictly to the bottom of the chat container
   * Ensuring it never jumps to the top on refresh or load
   */
  const scrollToBottom = useCallback((behavior = "auto") => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
    if (messagesEndRef.current) {
      try {
        messagesEndRef.current.scrollIntoView({ behavior, block: "end" });
      } catch (e) {
        // fallback
      }
    }
  }, []);

  // Sticky bottom scroll observer: keeps chat pinned to bottom on refresh, content change, or image load
  useEffect(() => {
    if (!isOpen || !chatBodyRef.current) return;
    const el = chatBodyRef.current;
    el.scrollTop = el.scrollHeight;

    const observer = new ResizeObserver(() => {
      el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);

    const mutObserver = new MutationObserver(() => {
      el.scrollTop = el.scrollHeight;
    });
    mutObserver.observe(el, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutObserver.disconnect();
    };
  }, [isOpen, loading]);

  // Load chat data when widget opens or phone number changes
  const loadChatData = async (isManualRefresh = false) => {
    if (!phoneNumber || !last10 || last10.length < 5) {
      setMessages([]);
      setContact(null);
      setConversation(null);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    // Do NOT wipe out existing messages on refresh!
    if (isManualRefresh && messages.length > 0) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      // 1. Find Contact
      const { contact: foundContact, error: cErr } = await findContactByPhone(
        phoneNumber,
        accountId
      );
      if (cErr) {
        console.warn("[WhatsApp Chat] Contact query note:", cErr);
      }
      setContact(foundContact || null);

      // Resolve Account/Client Name if available
      if (foundContact?.account_id) {
        getAccountDetails(foundContact.account_id).then((acc) => {
          if (acc?.name) {
            setResolvedAccountName(acc.name);
          } else if (accountName) {
            setResolvedAccountName(accountName);
          }
        });
      } else if (accountName) {
        setResolvedAccountName(accountName);
      }

      if (!foundContact) {
        // No contact exists yet on live server -> Empty State
        setConversation(null);
        setMessages([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      // 2. Find Conversation
      const { conversation: foundConv, error: convErr } =
        await findConversationByContactId(foundContact.id);
      if (convErr) {
        console.warn("[WhatsApp Chat] Conversation query note:", convErr);
      }
      setConversation(foundConv || null);

      if (!foundConv) {
        // Contact exists but no conversation yet -> Empty State
        setMessages([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      // 3. Fetch Messages sorted by created_at ASC
      const { messages: fetchedMsgs, error: msgErr } =
        await fetchConversationMessages(foundConv.id);
      if (msgErr) {
        console.warn("[WhatsApp Chat] Messages query note:", msgErr);
      }
      setMessages(fetchedMsgs || []);

      // Scroll straight to the bottom immediately after setting messages
      requestAnimationFrame(() => {
        scrollToBottom("auto");
        setTimeout(() => scrollToBottom("auto"), 30);
        setTimeout(() => scrollToBottom("auto"), 100);
      });
    } catch (err) {
      console.error("[WhatsApp Chat] Error loading chat:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadChatData(false);
      setTimeout(() => {
        inputRef.current?.focus();
        scrollToBottom("auto");
      }, 300);
    } else {
      setMessages([]);
      setContact(null);
      setConversation(null);
      setInputText("");
      setRealtimeActive(false);
      stopRecordingCleanup();
    }
  }, [isOpen, phoneNumber]);

  // Subscribe to Realtime messages whenever conversation ID is available
  useEffect(() => {
    if (!isOpen || !conversation?.id) {
      setRealtimeActive(false);
      return;
    }

    setRealtimeActive(true);

    const unsubscribe = subscribeToConversationMessages(
      conversation.id,
      (newMsg) => {
        // Real-time insert handler
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
        setTimeout(() => scrollToBottom("smooth"), 50);
      },
      (updatedMsg) => {
        // Real-time update handler (status change: sent -> delivered -> read)
        setMessages((prev) =>
          prev.map((m) => (m.id === updatedMsg.id ? { ...m, ...updatedMsg } : m))
        );
      }
    );

    return () => {
      setRealtimeActive(false);
      unsubscribe();
    };
  }, [isOpen, conversation?.id]);

  // Ensure scroll is pinned to the bottom on every message update
  useLayoutEffect(() => {
    if (messages.length > 0 && !loading) {
      scrollToBottom("auto");
      const rAF = requestAnimationFrame(() => {
        scrollToBottom("auto");
      });
      const t1 = setTimeout(() => scrollToBottom("auto"), 40);
      const t2 = setTimeout(() => scrollToBottom("auto"), 120);
      return () => {
        cancelAnimationFrame(rAF);
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [messages, loading, refreshing]);

  // ── 3. SEND MESSAGE FUNCTIONALITY (Instant Optimistic single tick) ──
  const handleSend = async (e) => {
    if (e) e.preventDefault();
    const textToSend = inputText.trim();
    if (!textToSend || sending) return;

    setSending(true);

    // Create optimistic message representation with single grey tick ('sent')
    const optimisticId = `optimistic-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const optimisticMsg = {
      id: optimisticId,
      conversation_id: conversation?.id || null,
      content_text: textToSend,
      sender_type: "agent",
      status: "sent", // single grey tick ✓
      created_at: new Date().toISOString(),
    };

    // Instantly append to thread and clear input
    setMessages((prev) => [...prev, optimisticMsg]);
    setInputText("");
    setTimeout(() => scrollToBottom("smooth"), 30);

    try {
      const res = await sendOutboundMessage({
        conversationId: conversation?.id,
        contactId: contact?.id,
        text: textToSend,
        phone: normalized,
        accountId: contact?.account_id || accountId,
      });

      if (res.success && res.message?.id && res.message.id !== optimisticId) {
        // Update optimistic item with real returned item when ready
        setMessages((prev) =>
          prev.map((m) =>
            m.id === optimisticId
              ? { ...m, id: res.message.id, status: res.message.status || "sent" }
              : m
          )
        );
      }
    } catch (err) {
      console.error("[WhatsApp Chat] Send error:", err);
    } finally {
      setSending(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── 4. VOICE NOTE / AUDIO MESSAGE RECORDING ──
  const startRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Audio recording is not supported in this browser environment.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      let mimeType = "audio/webm";
      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
        mimeType = "audio/webm;codecs=opus";
      } else if (MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")) {
        mimeType = "audio/ogg;codecs=opus";
      } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
        mimeType = "audio/mp4";
      }

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.start(100);
      setIsRecording(true);
      setRecordingSeconds(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Microphone access error:", err);
      alert("Unable to access microphone. Please ensure microphone permissions are granted.");
    }
  };

  const cancelRecording = () => {
    stopRecordingCleanup();
  };

  const stopRecordingCleanup = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (mediaRecorderRef.current) {
      try {
        if (mediaRecorderRef.current.state !== "inactive") {
          mediaRecorderRef.current.stop();
        }
        mediaRecorderRef.current.stream?.getTracks().forEach((track) => track.stop());
      } catch (e) {
        console.warn("Stop recorder note:", e);
      }
      mediaRecorderRef.current = null;
    }

    audioChunksRef.current = [];
    setIsRecording(false);
    setRecordingSeconds(0);
  };

  const sendVoiceNote = () => {
    if (!mediaRecorderRef.current) return;

    const recorder = mediaRecorderRef.current;
    if (recorder.state === "recording") {
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        // 1. Create playable local URL
        const localAudioUrl = URL.createObjectURL(audioBlob);

        // 2. Instantly append optimistic voice message with single grey tick ✓
        const optimisticId = `voice-${Date.now()}`;
        const optimisticMsg = {
          id: optimisticId,
          conversation_id: conversation?.id || null,
          content_text: "",
          media_url: localAudioUrl,
          message_type: "audio",
          sender_type: "agent",
          status: "sent",
          created_at: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, optimisticMsg]);
        setTimeout(() => scrollToBottom("smooth"), 50);

        // 3. Read as Base64 and dispatch
        try {
          const reader = new FileReader();
          reader.onloadend = async () => {
            const base64Audio = reader.result;
            await sendOutboundMessage({
              conversationId: conversation?.id,
              contactId: contact?.id,
              text: "",
              mediaUrl: localAudioUrl,
              audioBase64: base64Audio,
              messageType: "audio",
              phone: normalized,
              accountId: contact?.account_id || accountId,
            });
          };
          reader.readAsDataURL(audioBlob);
        } catch (e) {
          console.error("Failed to dispatch voice note:", e);
        }

        stopRecordingCleanup();
      };

      recorder.stop();
      recorder.stream?.getTracks().forEach((t) => t.stop());
    }
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  if (!isOpen) return null;

  const displayName = contactName || contact?.name || `${entityType} Contact`;
  const displayAccountName = resolvedAccountName || (contact?.account_id ? "Kepler tech" : "");

  // Track date badges across messages
  let lastDateBadge = null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        display: "flex",
        justifyContent: "flex-end",
        backgroundColor: "rgba(15, 23, 42, 0.45)",
        backdropFilter: "blur(2px)",
        animation: "waFadeIn 0.2s ease-out",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <style>{`
        @keyframes waFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes waSlideLeft {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes waPulseRed {
          0% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(1.15); }
          100% { opacity: 1; transform: scale(1); }
        }
        .wa-chat-container {
          animation: waSlideLeft 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .wa-scroll::-webkit-scrollbar {
          width: 5px;
        }
        .wa-scroll::-webkit-scrollbar-thumb {
          background-color: rgba(0, 0, 0, 0.15);
          border-radius: 4px;
        }
      `}</style>

      <div
        className="wa-chat-container"
        style={{
          width: "100%",
          maxWidth: "460px",
          height: "100%",
          backgroundColor: "#ffffff",
          display: "flex",
          flexDirection: "column",
          boxShadow: "-4px 0 24px rgba(0, 0, 0, 0.2)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <header
          style={{
            minHeight: "68px",
            background: "linear-gradient(135deg, #075E54 0%, #128C7E 100%)",
            color: "#ffffff",
            padding: "10px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
            {/* Avatar */}
            <div
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "50%",
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "16px",
                flexShrink: 0,
                border: "1.5px solid rgba(255, 255, 255, 0.3)",
              }}
            >
              {displayName.charAt(0).toUpperCase()}
            </div>

            {/* Contact, Phone & ISO code info */}
            <div style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 650,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  letterSpacing: "-0.01em",
                }}
                title={displayName}
              >
                {displayName}
              </div>

              {/* Phone number row with Country ISO Code */}
              <div
                style={{
                  fontSize: "12px",
                  opacity: 0.95,
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontFamily: "monospace",
                  flexWrap: "nowrap",
                }}
              >
                {/* ISO CODE BADGE ON PHONE NUMBER */}
                {countryInfo && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      fontSize: "11px",
                      fontWeight: 700,
                      backgroundColor: "rgba(255, 255, 255, 0.28)",
                      padding: "2px 7px",
                      borderRadius: "4px",
                      border: "1px solid rgba(255, 255, 255, 0.45)",
                      color: "#ffffff",
                      letterSpacing: "0.03em",
                      lineHeight: "1.2",
                    }}
                    title={`${countryInfo.name} (${countryInfo.prefix}) - ISO: ${countryInfo.iso2}`}
                  >
                    <span>{countryInfo.flag}</span>
                    <span>{countryInfo.iso2}</span>
                  </span>
                )}

                <span style={{ fontWeight: 600 }}>{displayPhone}</span>

                {realtimeActive && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      fontSize: "10.5px",
                      background: "rgba(37, 211, 102, 0.25)",
                      padding: "1px 6px",
                      borderRadius: "10px",
                      color: "#25D366",
                      fontWeight: 600,
                    }}
                  >
                    <span
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: "#25D366",
                        boxShadow: "0 0 6px #25D366",
                      }}
                    />
                    Live
                  </span>
                )}
              </div>

              {/* Multi-Tenant / Client badge */}
              {displayAccountName && (
                <div
                  style={{
                    fontSize: "10px",
                    background: "rgba(255, 255, 255, 0.18)",
                    padding: "1px 7px",
                    borderRadius: "10px",
                    color: "#ffffff",
                    fontWeight: 500,
                    marginTop: "3px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    width: "fit-content",
                    border: "1px solid rgba(255, 255, 255, 0.25)",
                  }}
                  title={`Tenant / Account: ${displayAccountName}`}
                >
                  <Building size={10} />
                  <span>Account: {displayAccountName}</span>
                </div>
              )}
            </div>
          </div>

          {/* Action icons */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={() => loadChatData(true)}
              title="Refresh conversation"
              style={{
                background: "transparent",
                border: "none",
                color: "rgba(255, 255, 255, 0.85)",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              <RefreshCw size={16} className={loading || refreshing ? "animate-spin" : ""} />
            </button>

            <button
              type="button"
              onClick={onClose}
              title="Close Chat"
              style={{
                background: "transparent",
                border: "none",
                color: "rgba(255, 255, 255, 0.85)",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "transparent";
              }}
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Chat Body Container with chatBodyRef for reliable bottom-pinning */}
        <div
          ref={chatBodyRef}
          className="wa-scroll"
          style={{
            flex: 1,
            backgroundColor: "#efeae2",
            backgroundImage: `radial-gradient(#cbd5e1 0.75px, transparent 0.75px)`,
            backgroundSize: "16px 16px",
            overflowY: "auto",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {loading ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                color: "#64748b",
              }}
            >
              <RefreshCw className="animate-spin" size={24} color="#128C7E" />
              <span style={{ fontSize: "13px", fontWeight: 500 }}>
                Connecting to WhatsApp live server...
              </span>
            </div>
          ) : !phoneNumber || !last10 || last10.length < 5 ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                textAlign: "center",
                padding: "32px 20px",
                color: "#64748b",
              }}
            >
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  backgroundColor: "#fee2e2",
                  color: "#ef4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Phone size={24} />
              </div>
              <div style={{ fontSize: "15px", fontWeight: 650, color: "#1e293b" }}>
                No Phone Number Available
              </div>
              <div style={{ fontSize: "12.5px", maxWidth: "280px", lineHeight: "1.4" }}>
                This {entityType.toLowerCase()} does not have a valid mobile or WhatsApp number
                saved in the CRM.
              </div>
            </div>
          ) : messages.length === 0 ? (
            /* EMPTY STATE: "No WhatsApp conversation yet" */
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: "32px 24px",
                gap: "12px",
              }}
            >
              <div
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 8px 16px rgba(37, 211, 102, 0.25)",
                }}
              >
                <MessageCircle size={32} strokeWidth={2.2} />
              </div>

              <div
                style={{
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#0f172a",
                  letterSpacing: "-0.01em",
                }}
              >
                No WhatsApp conversation yet
              </div>

              <div
                style={{
                  fontSize: "13px",
                  color: "#64748b",
                  maxWidth: "300px",
                  lineHeight: "1.45",
                }}
              >
                Send a message below to start the conversation with this contact.
              </div>

              <div
                style={{
                  marginTop: "6px",
                  fontSize: "11.5px",
                  color: "#059669",
                  background: "rgba(16, 185, 129, 0.1)",
                  padding: "4px 10px",
                  borderRadius: "12px",
                  fontWeight: 600,
                }}
              >
                Direct Live Sync Enabled
              </div>
            </div>
          ) : (
            /* MESSAGES LIST WITH DATE DIVIDERS */
            messages.map((msg, index) => {
              const isOutbound =
                msg.sender_type === "agent" ||
                msg.sender_type === "ai" ||
                msg.sender_type === "outbound";

              const timeStr = msg.created_at
                ? new Date(msg.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "";

              // WhatsApp-Style Date Divider Check
              const dateBadge = getMessageDateBadge(msg.created_at);
              const showDateBadge = dateBadge && dateBadge !== lastDateBadge;
              if (showDateBadge) {
                lastDateBadge = dateBadge;
              }

              // Check if message is a voice note
              const isVoiceNote =
                msg.message_type === "audio" ||
                (msg.media_url &&
                  (msg.media_url.endsWith(".webm") ||
                    msg.media_url.endsWith(".ogg") ||
                    msg.media_url.endsWith(".mp3") ||
                    msg.media_url.endsWith(".wav") ||
                    msg.media_url.startsWith("blob:")));

              return (
                <React.Fragment key={msg.id || index}>
                  {/* Centred Date Badge */}
                  {showDateBadge && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        margin: "12px 0 6px 0",
                        width: "100%",
                      }}
                    >
                      <span
                        style={{
                          backgroundColor: "#ffffff",
                          color: "#54656f",
                          fontSize: "11px",
                          fontWeight: 650,
                          padding: "4px 12px",
                          borderRadius: "7.5px",
                          boxShadow: "0 1px 0.5px rgba(11, 20, 26, 0.13)",
                          textTransform: "uppercase",
                          letterSpacing: "0.02em",
                        }}
                      >
                        {dateBadge}
                      </span>
                    </div>
                  )}

                  {/* Message Bubble */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: isOutbound ? "flex-end" : "flex-start",
                      width: "100%",
                    }}
                  >
                    <div
                      style={{
                        maxWidth: "80%",
                        backgroundColor: isOutbound ? "#d9fdd3" : "#ffffff",
                        color: "#111b21",
                        borderRadius: isOutbound ? "12px 12px 2px 12px" : "12px 12px 12px 2px",
                        padding: "8px 12px",
                        boxShadow: "0 1px 1px rgba(0, 0, 0, 0.08)",
                        position: "relative",
                        wordBreak: "break-word",
                        fontSize: "13.5px",
                        lineHeight: "1.4",
                      }}
                    >
                      {/* Audio Voice Note Player */}
                      {isVoiceNote ? (
                        <VoiceNoteBubble audioUrl={msg.media_url} isOutbound={isOutbound} />
                      ) : (
                        <>
                          {/* Image or media preview if any */}
                          {msg.media_url && (
                            <div style={{ marginBottom: "6px" }}>
                              <a
                                href={msg.media_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  fontSize: "12px",
                                  color: "#0369a1",
                                  textDecoration: "underline",
                                }}
                              >
                                <ImageIcon size={14} /> View Attached Media{" "}
                                <ExternalLink size={12} />
                              </a>
                            </div>
                          )}

                          {/* Message content text */}
                          <div>{msg.content_text || msg.body || ""}</div>
                        </>
                      )}

                      {/* Timestamp & Status tick */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          gap: "4px",
                          fontSize: "10px",
                          color: "#667781",
                          marginTop: "4px",
                          float: "right",
                          marginLeft: "12px",
                        }}
                      >
                        <span>{timeStr}</span>
                        {isOutbound && (
                          <span>
                            {msg.status === "read" ? (
                              <CheckCheck size={14} color="#53bdeb" />
                            ) : msg.status === "delivered" ? (
                              <CheckCheck size={14} color="#8696a0" />
                            ) : (
                              <Check size={14} color="#8696a0" />
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar & Voice Note Recording Bar */}
        <footer
          style={{
            padding: "10px 14px",
            backgroundColor: "#f0f2f5",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexShrink: 0,
            minHeight: "62px",
          }}
        >
          {isRecording ? (
            /* WHILE RECORDING AUDIO BAR */
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: "#ffffff",
                padding: "0 14px",
                height: "44px",
                borderRadius: "22px",
                border: "1px solid #f87171",
                boxShadow: "0 1px 4px rgba(239, 68, 68, 0.15)",
              }}
            >
              {/* Pulsing Red Dot & Timer */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "50%",
                    backgroundColor: "#ef4444",
                    display: "inline-block",
                    animation: "waPulseRed 1.2s infinite ease-in-out",
                  }}
                />
                <span
                  style={{
                    fontSize: "13.5px",
                    fontWeight: 650,
                    color: "#dc2626",
                    fontFamily: "monospace",
                  }}
                >
                  {formatTimer(recordingSeconds)}
                </span>
                <span style={{ fontSize: "12px", color: "#64748b", marginLeft: "4px" }}>
                  Recording audio...
                </span>
              </div>

              {/* Cancel and Send Recording Buttons */}
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button
                  type="button"
                  onClick={cancelRecording}
                  title="Cancel Recording"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#ef4444",
                    cursor: "pointer",
                    padding: "6px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#fee2e2")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <Trash2 size={18} />
                </button>

                <button
                  type="button"
                  onClick={sendVoiceNote}
                  title="Send Voice Note"
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
                    border: "none",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    boxShadow: "0 2px 5px rgba(37, 211, 102, 0.3)",
                  }}
                >
                  <Send size={15} style={{ marginLeft: "1px" }} />
                </button>
              </div>
            </div>
          ) : (
            /* NORMAL TEXT INPUT & MICROPHONE BAR */
            <>
              <input
                ref={inputRef}
                type="text"
                placeholder={
                  !phoneNumber || !last10
                    ? "Phone number required"
                    : "Type a WhatsApp message..."
                }
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={!phoneNumber || !last10 || sending}
                style={{
                  flex: 1,
                  height: "40px",
                  padding: "0 14px",
                  borderRadius: "20px",
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#ffffff",
                  fontSize: "13.5px",
                  color: "#1e293b",
                  outline: "none",
                  transition: "border-color 0.15s",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#128C7E";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#cbd5e1";
                }}
              />

              {/* If text is present, show Send icon; otherwise show Mic button */}
              {inputText.trim() ? (
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={sending || !phoneNumber || !last10}
                  title="Send WhatsApp Message"
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
                    border: "none",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
                    transition: "transform 0.1s, background 0.15s",
                  }}
                  onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.95)")}
                  onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                  <Send size={16} style={{ marginLeft: "2px" }} />
                </button>
              ) : (
                /* MICROPHONE BUTTON */
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={!phoneNumber || !last10}
                  title="Record WhatsApp Voice Note"
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background:
                      !phoneNumber || !last10
                        ? "#94a3b8"
                        : "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
                    border: "none",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: !phoneNumber || !last10 ? "not-allowed" : "pointer",
                    flexShrink: 0,
                    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
                    transition: "transform 0.1s, background 0.15s",
                  }}
                  onMouseDown={(e) => {
                    if (phoneNumber && last10) e.currentTarget.style.transform = "scale(0.95)";
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.transform = "scale(1)";
                  }}
                >
                  <Mic size={18} />
                </button>
              )}
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
