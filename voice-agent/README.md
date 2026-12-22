# AI calling agent (Exotel + Ollama + your CRM)

## Run
    python -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    python -m piper.download_voices en_US-lessac-medium
    ollama pull qwen3:4b
    cp .env.example .env          # set the tokens
    uvicorn mock_crm:app --port 9000
    uvicorn main:app --port 8000 --env-file .env   # second terminal

## Connect Exotel
1. `ngrok http 8000`
2. In the Voicebot applet set `wss://<ngrok-host>/voice?token=<WS_TOKEN>`
3. Add a Connect applet after it (human agent). It is used for transfers.
4. Assign the flow to your ExoPhone and call it.

## Use your CRM
Set CRM_URL and CRM_TOKEN. Implement: GET customer?phone=, GET orders/{id},
POST tickets, POST calls (same shapes as mock_crm.py).

## Limits
- English by default; Malayalam needs a different TTS in speech.py and testing of STT and the model.
- Simple volume-based voice detection: tune VAD_THRESHOLD on real calls.
- Plan for one call at a time on 8 GB VRAM.
- Add identity verification before sharing sensitive details.
