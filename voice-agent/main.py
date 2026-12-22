"""Exotel Voicebot WebSocket server.  Run: uvicorn main:app --port 8000 --env-file .env"""
import asyncio, base64, io, json, os, time, uuid, wave
import numpy as np
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse
import speech
from agent import Agent

app = FastAPI()
CHUNK = 3200  # 200 ms at 8 kHz, 16-bit
TEST_SESSIONS = {}

class Call:
    def __init__(self, ws, sid):
        self.ws, self.sid = ws, sid
        self.pending = 0          # audio marks not yet played
        self.task = None          # current bot turn

    async def send(self, event, **data):
        await self.ws.send_text(json.dumps({"event": event, "stream_sid": self.sid, **data}))

    async def say(self, text):
        pcm = await asyncio.to_thread(speech.synthesize, text)
        if not pcm:
            return
        pcm += b"\0" * (-len(pcm) % CHUNK)
        for i in range(0, len(pcm), CHUNK):
            await self.send("media", media={"payload": base64.b64encode(pcm[i:i + CHUNK]).decode()})
        self.pending += 1
        await self.send("mark", mark={"name": "sentence"})

    async def turn(self, agent, audio):
        try:
            text = await asyncio.to_thread(speech.transcribe, audio)
            if not text:
                return
            print("Caller:", text)
            async for sentence in agent.reply(text):
                print("Bot:", sentence)
                await self.say(sentence)
            if agent.transfer:
                for _ in range(100):  # let audio finish
                    if not self.pending:
                        break
                    await asyncio.sleep(0.1)
                await self.ws.close()  # Exotel moves to the next applet
        except Exception as e:
            print("Turn failed:", repr(e))
            agent.transfer = True
            await self.ws.close()

@app.websocket("/voice")
async def voice(ws: WebSocket):
    await ws.accept()
    call = agent = None
    call_sid, started = "", time.time()
    buf, loud, quiet = bytearray(), 0, 0  # loud/quiet in ms
    threshold = float(os.getenv("VAD_THRESHOLD", "600"))
    try:
        while True:
            ev = json.loads(await ws.receive_text())
            kind = ev.get("event")
            if kind == "start":
                s = ev["start"]
                token = ws.query_params.get("token") or (s.get("custom_parameters") or {}).get("token")
                if token != os.getenv("WS_TOKEN"):
                    await ws.close()
                    return
                call, agent = Call(ws, s["stream_sid"]), Agent(s["from"], s["to"])
                call_sid = s["call_sid"]
                greeting = await agent.start()
                call.task = asyncio.create_task(call.say(greeting))
            elif kind == "mark" and call:
                call.pending = max(0, call.pending - 1)
            elif kind == "media" and call:
                pcm = base64.b64decode(ev["media"]["payload"])
                samples = np.frombuffer(pcm, np.int16).astype(np.float32)
                if not len(samples):
                    continue
                ms = len(samples) / 8
                if np.sqrt(np.mean(samples ** 2)) > threshold:
                    loud, quiet = loud + ms, 0
                    buf += pcm
                    if loud >= 300 and (call.pending or (call.task and not call.task.done())):
                        call.task.cancel()   # caller interrupted
                        call.pending = 0
                        await call.send("clear")
                elif buf:
                    quiet += ms
                    buf += pcm
                    if quiet >= 700:         # caller finished speaking
                        busy = call.pending or (call.task and not call.task.done())
                        if loud >= 300 and not busy:
                            call.task = asyncio.create_task(call.turn(agent, bytes(buf)))
                        buf, loud, quiet = bytearray(), 0, 0
            elif kind == "stop":
                break
    except (WebSocketDisconnect, RuntimeError):
        pass
    finally:
        if call and call.task:
            call.task.cancel()
        if agent:
            await agent.finish(call_sid, int(time.time() - started))


def _pcm8k_to_wav_b64(pcm: bytes) -> str:
    if not pcm:
        return ""
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(8000)
        wf.writeframes(pcm)
    return base64.b64encode(buf.getvalue()).decode()


@app.post("/test/start")
async def test_start(data: dict):
    sid = f"test-{uuid.uuid4().hex[:8]}"
    lang = data.get("lang", "en")
    agent = Agent(data.get("phone", ""), data.get("called", "08012345678"), lang=lang)
    greeting = await agent.start()
    TEST_SESSIONS[sid] = {"agent": agent, "started": time.time()}
    mp3 = await asyncio.to_thread(speech.synthesize_mp3, greeting, lang)
    return {
        "session_id": sid,
        "greeting": greeting,
        "audio_b64": base64.b64encode(mp3).decode() if mp3 else "",
        "audio_mime": "audio/mp3",
        "customer": agent.customer,
        "lang": lang,
    }


@app.post("/test/message")
async def test_message(data: dict):
    sess = TEST_SESSIONS.get(data.get("session_id"))
    if not sess:
        return {"error": "Session not found"}
    agent = sess["agent"]
    sentences = [s async for s in agent.reply(data.get("text", ""))]
    reply = " ".join(sentences)
    mp3 = await asyncio.to_thread(speech.synthesize_mp3, reply, agent.lang) if reply else b""
    return {
        "reply": reply,
        "audio_b64": base64.b64encode(mp3).decode() if mp3 else "",
        "audio_mime": "audio/mp3",
        "transfer": agent.transfer,
    }


@app.post("/test/audio")
async def test_audio(data: dict):
    sess = TEST_SESSIONS.get(data.get("session_id"))
    if not sess:
        return {"error": "Session not found"}
    agent = sess["agent"]
    pcm_in = base64.b64decode(data.get("pcm8k_b64", ""))
    transcript = await asyncio.to_thread(speech.transcribe, pcm_in, agent.lang)
    if not transcript:
        return {"transcript": "", "reply": "", "audio_b64": "", "audio_mime": "audio/mp3", "transfer": agent.transfer}
    sentences = [s async for s in agent.reply(transcript)]
    reply = " ".join(sentences)
    mp3 = await asyncio.to_thread(speech.synthesize_mp3, reply, agent.lang) if reply else b""
    return {
        "transcript": transcript,
        "reply": reply,
        "audio_b64": base64.b64encode(mp3).decode() if mp3 else "",
        "audio_mime": "audio/mp3",
        "transfer": agent.transfer,
    }


@app.post("/test/end")
async def test_end(data: dict):
    sid = data.get("session_id")
    sess = TEST_SESSIONS.pop(sid, None)
    if not sess:
        return {"error": "Session not found"}
    await sess["agent"].finish(sid, int(time.time() - sess["started"]))
    return {"ok": True}


@app.get("/test", response_class=HTMLResponse)
def test_ui():
    return """<!doctype html>
<html><head><title>AI Voice Agent Call Simulator</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 640px; margin: 40px auto; padding: 0 16px; background: #0f172a; color: #e2e8f0; }
  .card { background: #1e293b; padding: 16px; border-radius: 10px; margin-bottom: 16px; }
  input, button { padding: 10px 14px; border-radius: 6px; border: 1px solid #334155; font-size: 14px; }
  input { background: #0f172a; color: #fff; flex: 1; }
  button { background: #10b981; color: #fff; border: none; cursor: pointer; font-weight: 600; }
  button.end { background: #ef4444; }
  button:disabled { opacity: 0.5; cursor: not-allowed; }
  .row { display: flex; gap: 8px; }
  #log { height: 320px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
  .msg { padding: 8px 12px; border-radius: 8px; max-width: 85%; line-height: 1.4; }
  .bot { background: #334155; align-self: flex-start; }
  .user { background: #0284c7; align-self: flex-end; }
  .sys { color: #94a3b8; font-size: 12px; align-self: center; }
</style></head>
<body>
  <h2>AI Voice Agent — CRM Call Simulator</h2>
  <div class="card row">
    <input id="phone" placeholder="Caller Phone (e.g. 9876543210)" value="9876543210" />
    <button id="startBtn" onclick="startCall()">Start Call</button>
    <button id="endBtn" class="end" onclick="endCall()" disabled>End & Log Call</button>
  </div>
  <div class="card" id="log"></div>
  <div class="card row">
    <input id="msg" placeholder="Type what caller says (e.g. 'Check my order' or 'Create a ticket for...' )" disabled onkeydown="if(event.key==='Enter')sendMsg()" />
    <button id="sendBtn" onclick="sendMsg()" disabled>Send</button>
  </div>
<script>
let sid = null;
function add(cls, txt) {
  const d = document.createElement('div'); d.className = 'msg ' + cls; d.textContent = txt;
  const log = document.getElementById('log'); log.appendChild(d); log.scrollTop = log.scrollHeight;
}
async function startCall() {
  const phone = document.getElementById('phone').value;
  add('sys', 'Calling CRM lookup & starting session...');
  const r = await fetch('/test/start', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({phone})});
  const d = await r.json(); sid = d.session_id;
  add('sys', d.customer && d.customer.id ? `CRM Match: ${d.customer.name} (${d.customer.type}, id=${d.customer.id})` : 'CRM Match: Unknown caller');
  add('bot', d.greeting);
  document.getElementById('startBtn').disabled = true;
  document.getElementById('endBtn').disabled = false;
  document.getElementById('msg').disabled = false;
  document.getElementById('sendBtn').disabled = false;
  document.getElementById('msg').focus();
}
async function sendMsg() {
  const inp = document.getElementById('msg'); const text = inp.value.trim(); if (!text || !sid) return;
  inp.value = ''; add('user', text);
  const r = await fetch('/test/message', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({session_id: sid, text})});
  const d = await r.json();
  if (d.reply) add('bot', d.reply);
  if (d.transfer) { add('sys', 'Agent requested transfer to human -> ending call.'); await endCall(); }
}
async function endCall() {
  if (!sid) return;
  await fetch('/test/end', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({session_id: sid})});
  add('sys', 'Call ended & transcript logged to CRM ActivityLog.');
  sid = null;
  document.getElementById('startBtn').disabled = false;
  document.getElementById('endBtn').disabled = true;
  document.getElementById('msg').disabled = true;
  document.getElementById('sendBtn').disabled = true;
}
</script></body></html>"""
