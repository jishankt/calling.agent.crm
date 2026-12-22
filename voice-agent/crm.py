"""All CRM access goes through here."""
import os, httpx

def client(called: str):
    return httpx.AsyncClient(
        base_url=os.getenv("CRM_URL", "http://localhost:9000/api/voice").rstrip("/") + "/",
        headers={"Authorization": f"Bearer {os.getenv('CRM_TOKEN', '')}",
                 "X-Called-Number": called}, timeout=4)  # CRM picks the company from this

async def call(called: str, method: str, path: str, **kw):
    try:
        async with client(called) as c:
            r = await c.request(method, path, **kw)
            r.raise_for_status()
            return r.json()
    except (httpx.HTTPError, ValueError) as e:
        print("CRM error:", e)
        return None
