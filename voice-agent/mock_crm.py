"""Fake CRM for testing.  Run: uvicorn mock_crm:app --port 9000"""
from fastapi import FastAPI
app = FastAPI()

@app.get("/api/voice/customer")
def customer(phone: str):
    return {"id": 1, "name": "Arun"}

@app.get("/api/voice/orders/{cid}")
def orders(cid: int):
    return [{"order_no": "A-101", "status": "Out for delivery"}]

@app.post("/api/voice/tickets")
def ticket(data: dict):
    return {"ticket_no": "T-1"}

@app.post("/api/voice/calls")
def calls(data: dict):
    print(data)
    return {"ok": True}
