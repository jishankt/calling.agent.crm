"""STT and TTS. Replace these two functions to use other engines (e.g. Malayalam)."""
import io
import os
import re
from functools import lru_cache
import numpy as np
from scipy.signal import resample_poly

@lru_cache
def whisper():
    from faster_whisper import WhisperModel
    return WhisperModel(os.getenv("WHISPER_MODEL", "small"),
                        device=os.getenv("WHISPER_DEVICE", "cpu"), compute_type="int8")

@lru_cache
def voice():
    from piper import PiperVoice
    return PiperVoice.load(os.getenv("PIPER_VOICE", "en_US-lessac-medium.onnx"))

def clean_for_tts(text: str) -> str:
    if not text:
        return ""
    text = re.sub(r"https?://\S+", " ", text)
    text = re.sub(r"[\*\#\_\~`]", "", text)
    text = re.sub(r"\b([A-Z])-(\d+)\b", r"\1 \2", text)  # T-6 -> T 6
    return re.sub(r"\s+", " ", text).strip()

def synthesize_mp3(text: str, lang: str = "en") -> bytes:
    """Return natural MP3 audio using Google TTS (supports Malayalam & Indian English)."""
    clean = clean_for_tts(text)
    if not clean:
        return b""
    from gtts import gTTS
    buf = io.BytesIO()
    gTTS(clean, lang="ml" if lang == "ml" else "en", tld="co.in").write_to_fp(buf)
    return buf.getvalue()

def transcribe(pcm8k: bytes, lang: str = None) -> str:
    audio = np.frombuffer(pcm8k, np.int16).astype(np.float32) / 32768
    audio = resample_poly(audio, 2, 1).astype(np.float32)  # 8k -> 16k
    segments, _ = whisper().transcribe(audio, language=lang or os.getenv("STT_LANG", "en"))
    return " ".join(s.text.strip() for s in segments).strip()

def synthesize(text: str) -> bytes:
    """Return 16-bit mono PCM at 8 kHz."""
    out = []
    for c in voice().synthesize(text):
        audio = np.frombuffer(c.audio_int16_bytes, np.int16).astype(np.float32)
        audio = resample_poly(audio, 8000, c.sample_rate)
        out.append(np.clip(audio, -32768, 32767).astype(np.int16).tobytes())
    return b"".join(out)
