"""One Agent per phone call: history, Ollama streaming, tools."""
import json, os, re, httpx
import crm

def faq():
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "faq.md")
    return open(p, encoding="utf-8").read() if os.path.exists(p) else ""

def tool(name, desc, props=None):
    return {"type": "function", "function": {"name": name, "description": desc,
            "parameters": {"type": "object", "properties": props or {}, "required": list(props or {})}}}

TOOLS = [
    tool("get_orders", "Get this caller's orders and their status"),
    tool("create_ticket", "Register a complaint or support ticket", {"issue": {"type": "string"}}),
    tool("schedule_callback", "Book a callback for a specific date or time", {"when": {"type": "string"}}),
    tool("transfer_to_human", "Transfer the call to a human staff member"),
]

class Agent:
    def __init__(self, phone: str, called: str, lang: str = "en"):
        self.called = called  # the company's number that was dialled
        self.phone = re.sub(r"\D", "", phone)[-10:]
        self.lang = lang or os.getenv("STT_LANG", "en")
        self.customer = None
        self.transfer = False
        self.history = []

    async def start(self) -> str:
        """Lookup and greeting are plain code, no LLM."""
        found = await crm.call(self.called, "GET", "customer", params={"phone": self.phone})
        self.customer = found if found and found.get("id") else None
        name = self.customer["name"] if self.customer else ""
        first_name = name.split()[0] if name else ""
        caller_ctx = (
            f"Caller is {name} (CRM {self.customer.get('type', 'customer')}, phone {self.phone})."
            if self.customer
            else f"Caller is an unregistered caller (phone {self.phone})."
        )
        if self.lang == "ml":
            sys_prompt = (
                "You are a polite, natural Kerala customer care executive on a live phone call. "
                f"{caller_ctx}\n"
                "CRITICAL GRAMMAR & STYLE RULES:\n"
                "- Reply ONLY in grammatically accurate, natural spoken Kerala Malayalam (മലയാളം script).\n"
                "- NEVER translate English idioms literally or invent unnatural words. Keep replies to 1-2 short, clear spoken sentences without markdown, bullets, or emojis.\n"
                "- ALWAYS use tools (`get_orders`, `create_ticket`, `transfer_to_human`) for facts and follow these exact natural Malayalam phrasing patterns:\n"
                "  * Order found: 'നിങ്ങളുടെ <order_no> നമ്പർ ഓർഡർ ഇപ്പോൾ <status> ആണ്. വേറെ എന്തെങ്കിലും സഹായം വേണോ?'\n"
                "  * No orders found (empty []): 'ക്ഷമിക്കണം, നിങ്ങളുടെ നമ്പറിൽ ഇപ്പോൾ സജീവമായ ഓർഡറുകളൊന്നും കാണുന്നില്ല. വേണമെങ്കിൽ ഞാൻ ഒരു കോൾബാക്ക് ടിക്കറ്റ് ഉണ്ടാക്കിത്തരാം.'\n"
                "  * Ticket created: 'ശരി, <ticket_no> എന്ന നമ്പറിൽ ഞാൻ ഒരു സപ്പോർട്ട് ടിക്കറ്റ് രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്. ഞങ്ങളുടെ ടീം ഉടൻ തന്നെ നിങ്ങളെ തിരിച്ചു വിളിക്കും. വേറെ എന്തെങ്കിലും സഹായം വേണോ?'\n"
                "  * Callback booked: 'തീർച്ചയായും, <when> നിങ്ങളെ തിരിച്ചു വിളിക്കാനായി ഞാൻ ഒരു കോൾബാക്ക് ഷെഡ്യൂൾ ചെയ്തിട്ടുണ്ട്. വേറെ എന്തെങ്കിലും സഹായം വേണോ?'\n"
                "  * Human transfer: 'തീർച്ചയായും, ഞാൻ ഇപ്പോൾ തന്നെ നിങ്ങളെ ഞങ്ങളുടെ പ്രതിനിധിയുമായി കണക്ട് ചെയ്യാം. ദയവായി ലൈനിൽ തുടരൂ.'\n"
                "  * General: 'തീർച്ചയായും, ഓർഡർ വിവരങ്ങൾ അറിയാനോ സപ്പോർട്ട് ടിക്കറ്റ് തുടങ്ങാനോ ഞാൻ സഹായിക്കാം. എന്താണ് വേണ്ടതെന്ന് പറയാമോ?'\n"
                f"Company FAQ:\n{faq()}"
            )
            greeting = (
                f"ഹലോ {first_name}, ഞാൻ കൈൽ സിആർഎം സപ്പോർട്ട് ആണ്. എനിക്ക് ഇന്ന് എങ്ങനെ സഹായിക്കാം?"
                if first_name
                else "ഹലോ, ഞാൻ കൈൽ സിആർഎം സപ്പോർട്ട് ആണ്. എനിക്ക് ഇന്ന് എങ്ങനെ സഹായിക്കാം?"
            )
        else:
            sys_prompt = (
                "You are a warm, helpful human customer support agent on a live phone call. "
                f"{caller_ctx} "
                "Reply in 1 or 2 short, natural spoken sentences with no lists or markdown. "
                "Always use tools for order status, callbacks, or tickets and never invent facts; if no orders exist, say so politely and offer a ticket. "
                "If you cannot help, transfer to a human.\n"
                f"Company FAQ:\n{faq()}"
            )
            greeting = f"Hello {first_name}, how can I help you today?".replace(" ,", ",")
        self.history = [{"role": "system", "content": sys_prompt}]
        self.history.append({"role": "assistant", "content": greeting})
        return greeting

    async def run_tool(self, name: str, args: dict):
        if name == "transfer_to_human":
            self.transfer = True
            return {"ok": True, "say": "Tell the caller you are transferring now."}
        cid = self.customer and self.customer["id"]  # set by code, never by the LLM
        if name == "get_orders":
            if not cid:
                return {"error": "Caller is not a registered customer"}
            result = await crm.call(self.called, "GET", f"orders/{cid}")
        elif name == "create_ticket":
            result = await crm.call(self.called, "POST", "tickets", json={
                "customer_id": cid, "phone": self.phone, "issue": args.get("issue", "")})
        elif name == "schedule_callback":
            result = await crm.call(self.called, "POST", "tasks", json={
                "customer_id": cid, "phone": self.phone, "when": args.get("when", "")})
        else:
            return {"error": "Unknown tool"}
        return result if result is not None else {"error": "CRM unavailable"}

    async def reply(self, text: str):
        """Yield the answer sentence by sentence."""
        self.history.append({"role": "user", "content": text})
        for _ in range(3):  # limit tool rounds
            content, buf, calls = "", "", []
            headers = {}
            if api_key := os.getenv("OLLAMA_API_KEY"):
                headers["Authorization"] = f"Bearer {api_key}"
            ollama_url = os.getenv("OLLAMA_URL", "http://localhost:11434").rstrip("/")
            async with httpx.AsyncClient(timeout=60) as c:
                async with c.stream("POST", f"{ollama_url}/api/chat",
                    headers=headers,
                    json={"model": os.getenv("OLLAMA_MODEL", "qwen3:8b"), "messages": self.history,
                          "tools": TOOLS, "stream": True, "think": False, "keep_alive": -1,
                          "options": {"temperature": 0.3, "top_p": 0.9}}) as r:
                    r.raise_for_status()
                    async for line in r.aiter_lines():
                        if not line:
                            continue
                        msg = json.loads(line).get("message", {})
                        calls += msg.get("tool_calls", [])
                        content += msg.get("content", "")
                        buf += msg.get("content", "")
                        *done, buf = re.split(r"(?<=[.?!])\s+", buf)
                        for s in done:
                            yield s
            if buf.strip():
                yield buf.strip()
            self.history.append({"role": "assistant", "content": content,
                                 **({"tool_calls": calls} if calls else {})})
            if not calls:
                return
            for call in calls:
                f = call["function"]
                result = await self.run_tool(f["name"], f.get("arguments") or {})
                self.history.append({"role": "tool", "tool_name": f["name"], "content": json.dumps(result)})

    async def summarise(self, transcript):
        """Post-call summary and disposition extraction."""
        try:
            headers = {}
            if api_key := os.getenv("OLLAMA_API_KEY"):
                headers["Authorization"] = f"Bearer {api_key}"
            ollama_url = os.getenv("OLLAMA_URL", "http://localhost:11434").rstrip("/")
            async with httpx.AsyncClient(timeout=60) as c:
                r = await c.post(
                    f"{ollama_url}/api/chat",
                    headers=headers,
                    json={
                        "model": os.getenv("OLLAMA_MODEL", "qwen3:8b"),
                        "stream": False,
                        "think": False,
                        "format": "json",
                        "messages": [{
                            "role": "user",
                            "content": (
                                'Summarise this call in English as JSON {"summary": str, "disposition": one of '
                                'interested, not_interested, callback, complaint, enquiry}: '
                                + json.dumps(transcript, ensure_ascii=False)
                            ),
                        }],
                    },
                )
                r.raise_for_status()
                data = json.loads(r.json()["message"]["content"])
            ok = {"interested", "not_interested", "callback", "complaint", "enquiry"}
            d = data.get("disposition")
            return {"summary": str(data.get("summary", "")), "disposition": d if d in ok else "enquiry"}
        except Exception as e:
            print("Summary failed:", repr(e))
            return {}

    async def finish(self, call_sid: str, seconds: int):
        transcript = [{"role": m["role"], "content": m["content"]} for m in self.history
                      if m["role"] in ("user", "assistant") and m["content"]]
        notes = await self.summarise(transcript) if len(transcript) > 1 else {}
        await crm.call(self.called, "POST", "calls", json={
            "call_sid": call_sid, "phone": self.phone, "duration": seconds,
            "customer_id": self.customer and self.customer["id"], "transcript": transcript, **notes})
