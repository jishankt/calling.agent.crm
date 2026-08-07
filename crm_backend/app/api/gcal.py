import os
import json
import urllib.request
import urllib.parse
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User, LeadEvent, Lead
from app.schemas import GCalStatusResponse, GCalConnectRequest, GCalEventCreateRequest
from app.auth import get_current_user

router = APIRouter(prefix="/api/gcal", tags=["Google Calendar Integration"])

# Environment or fallback Google OAuth credentials
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "60408562669-n7he1i1njmee8733kpclhrjv285ak9lo.apps.googleusercontent.com")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")

TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token"
USERINFO_ENDPOINT = "https://www.googleapis.com/oauth2/v3/userinfo"
GCAL_EVENTS_ENDPOINT = "https://www.googleapis.com/calendar/v3/calendars/primary/events"


def get_valid_google_access_token(user: User, db: Session) -> Optional[str]:
    """
    Retrieve valid Google Calendar access token for user.
    If expired, use stored google_refresh_token to silently refresh access token.
    """
    if not user.google_refresh_token and not user.google_access_token:
        return None

    now_utc = datetime.now(timezone.utc)

    # Check if access token exists and is valid
    if user.google_access_token:
        if user.google_token_expiry:
            expiry = user.google_token_expiry
            if expiry.tzinfo is None:
                expiry = expiry.replace(tzinfo=timezone.utc)
            if expiry > now_utc + timedelta(seconds=60):
                return user.google_access_token
        else:
            return user.google_access_token

    # If no refresh token is available, return existing access token as fallback
    if not user.google_refresh_token:
        return user.google_access_token

    # Refresh the access token using Google Token Endpoint
    try:
        data = urllib.parse.urlencode({
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "refresh_token": user.google_refresh_token,
            "grant_type": "refresh_token"
        }).encode("utf-8")

        req = urllib.request.Request(TOKEN_ENDPOINT, data=data, headers={"Content-Type": "application/x-www-form-urlencoded"})
        with urllib.request.urlopen(req) as resp:
            token_data = json.loads(resp.read().decode("utf-8"))

        new_access_token = token_data.get("access_token")
        expires_in = token_data.get("expires_in", 3600)

        if new_access_token:
            user.google_access_token = new_access_token
            user.google_token_expiry = datetime.now(timezone.utc) + timedelta(seconds=expires_in)
            db.commit()
            return new_access_token
    except Exception as e:
        print(f"[GCal] Token refresh error for {user.email}: {e}")

    return user.google_access_token


import uuid

REQUEST_COUNTER = 0

@router.get("/status", response_model=GCalStatusResponse)
def get_gcal_status(current_user_dict: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    global REQUEST_COUNTER
    REQUEST_COUNTER += 1
    req_num = REQUEST_COUNTER
    req_id = uuid.uuid4().hex[:8]
    now_str = datetime.now(timezone.utc).isoformat()

    user_email = current_user_dict.get("email")
    company_name = current_user_dict.get("company_name")

    print(f"\n--- REQUEST START #{req_num} [ID: {req_id}] ---")
    print(f"timestamp: {now_str}")
    print(f"Authorization email: {user_email}")
    print(f"company_name: {company_name}")

    user = db.query(User).filter(User.email == user_email).first()

    if not user:
        print(f"RESPONSE #{req_num} [ID: {req_id}]: User not found (HTTP 404)")
        print(f"--- REQUEST END #{req_num} ---\n")
        raise HTTPException(status_code=404, detail="User not found")

    valid_token = get_valid_google_access_token(user, db)
    is_connected = bool(valid_token or user.google_refresh_token)
    gcal_email = user.gcal_email if is_connected else None

    print(f"RESPONSE #{req_num} [ID: {req_id}]")
    print(f"is_connected: {is_connected}")
    print(f"gcal_email: {gcal_email}")
    print(f"--- REQUEST END #{req_num} ---\n")

    return GCalStatusResponse(
        is_connected=is_connected,
        gcal_email=gcal_email
    )


@router.post("/connect")
def connect_gcal(payload: GCalConnectRequest, current_user_dict: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_email = current_user_dict.get("email")
    user = db.query(User).filter(User.email == user_email).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    try:
        data = urllib.parse.urlencode({
            "code": payload.code,
            "client_id": GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "redirect_uri": payload.redirect_uri or "postmessage",
            "grant_type": "authorization_code"
        }).encode("utf-8")

        req = urllib.request.Request(TOKEN_ENDPOINT, data=data, headers={"Content-Type": "application/x-www-form-urlencoded"})
        with urllib.request.urlopen(req) as resp:
            token_data = json.loads(resp.read().decode("utf-8"))

        access_token = token_data.get("access_token")
        refresh_token = token_data.get("refresh_token")
        expires_in = token_data.get("expires_in", 3600)

        if not access_token:
            raise HTTPException(status_code=400, detail="Failed to obtain Google access token")

        # Fetch Google user profile
        user_req = urllib.request.Request(USERINFO_ENDPOINT, headers={"Authorization": f"Bearer {access_token}"})
        gcal_email = user.email
        google_sub = None
        try:
            with urllib.request.urlopen(user_req) as uresp:
                uinfo = json.loads(uresp.read().decode("utf-8"))
                gcal_email = uinfo.get("email", user.email)
                google_sub = uinfo.get("sub")
        except Exception as uerr:
            print(f"[GCal] User info fetch warning: {uerr}")

        # Propagate Google OAuth tokens across all tenant schemas (public + comp_*)
        update_sql = """
            UPDATE users 
            SET google_access_token = :gat,
                google_refresh_token = COALESCE(:grt, google_refresh_token),
                google_token_expiry = :gte,
                gcal_email = :ge,
                google_sub = COALESCE(:gs, google_sub)
            WHERE email = :email
        """
        params = {
            "gat": access_token,
            "grt": refresh_token,
            "gte": datetime.now(timezone.utc) + timedelta(seconds=expires_in),
            "ge": gcal_email,
            "gs": google_sub,
            "email": user_email
        }

        res_schemas = db.execute(text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public' OR schema_name LIKE 'comp_%'"))
        all_schemas = [r[0] for r in res_schemas.fetchall()]
        for s in all_schemas:
            db.execute(text(f"SET search_path TO {s}"))
            db.execute(text(update_sql), params)
        db.execute(text("SET search_path TO public"))
        db.commit()

        db.commit()

        return {
            "status": "success",
            "message": "Google Calendar connected successfully",
            "gcal_email": gcal_email
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Google Calendar connection failed: {str(e)}")


@router.get("/events")
def get_gcal_events(current_user_dict: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_email = current_user_dict.get("email")
    user = db.query(User).filter(User.email == user_email).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    access_token = get_valid_google_access_token(user, db)
    if not access_token:
        return {"events": []}

    try:
        url = f"{GCAL_EVENTS_ENDPOINT}?conferenceDataVersion=1"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {access_token}"})
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        items = data.get("items", [])
        return {"events": items}
    except Exception as e:
        print(f"[GCal] Error fetching Google Calendar events: {e}")
        return {"events": []}


@router.post("/events")
def create_gcal_event(payload: GCalEventCreateRequest, current_user_dict: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_email = current_user_dict.get("email")
    user = db.query(User).filter(User.email == user_email).first()

    print("\n========== GCAL CREATE EVENT ==========")
    print("Current schema:", db.execute(text("SELECT current_schema()")).scalar())
    print("User email:", user.email if user else None)
    print("Has Access Token:", bool(user.google_access_token) if user else None)
    print("Has Refresh Token:", bool(user.google_refresh_token) if user else None)
    print("Gcal Email:", user.gcal_email if user else None)
    print("=======================================\n")

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    valid_token = get_valid_google_access_token(user, db)
    print("Valid token exists:", bool(valid_token))
    if valid_token:
        print("Token prefix:", valid_token[:25] + "...")

    access_token = valid_token
    if not access_token:
        raise HTTPException(status_code=400, detail="Google Calendar is not connected")

    body_data = {
        "summary": payload.summary,
        "description": payload.description or "",
        "start": {"dateTime": payload.start_time, "timeZone": payload.timezone or "Asia/Kolkata"},
        "end": {"dateTime": payload.end_time, "timeZone": payload.timezone or "Asia/Kolkata"},
        "conferenceData": {
            "createRequest": {
                "requestId": f"crm-meet-{int(datetime.now().timestamp())}",
                "conferenceSolutionKey": {"type": "hangoutsMeet"}
            }
        }
    }

    req_data = json.dumps(body_data).encode("utf-8")
    url = f"{GCAL_EVENTS_ENDPOINT}?conferenceDataVersion=1"
    req = urllib.request.Request(url, data=req_data, headers={
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }, method="POST")

    try:
        print("Sending request to Google Calendar API...")
        with urllib.request.urlopen(req) as resp:
            body = resp.read().decode("utf-8")
            print("GOOGLE SUCCESS:", body)
            event_res = json.loads(body)
            return {
                "status": "success",
                "event": event_res,
                "hangoutLink": event_res.get("hangoutLink")
            }
    except urllib.error.HTTPError as e:
        print("GOOGLE HTTP STATUS:", e.code)
        err_body = e.read().decode("utf-8")
        print("GOOGLE RESPONSE:", err_body)
        raise HTTPException(status_code=e.code, detail=f"Google API Error: {err_body}")
    except Exception as ex:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Failed to create Google Calendar event: {str(ex)}")


@router.delete("/events/{event_id}")
def delete_gcal_event(event_id: str, current_user_dict: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_email = current_user_dict.get("email")
    user = db.query(User).filter(User.email == user_email).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    access_token = get_valid_google_access_token(user, db)
    if not access_token:
        raise HTTPException(status_code=400, detail="Google Calendar is not connected")

    try:
        url = f"{GCAL_EVENTS_ENDPOINT}/{event_id}"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {access_token}"}, method="DELETE")
        with urllib.request.urlopen(req) as resp:
            pass
        return {"status": "success", "message": "Google Calendar event deleted"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete Google Calendar event: {str(e)}")


@router.post("/disconnect")
def disconnect_gcal(current_user_dict: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    user_email = current_user_dict.get("email")
    user = db.query(User).filter(User.email == user_email).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.google_access_token = None
    user.google_refresh_token = None
    user.google_token_expiry = None
    user.gcal_email = None
    db.commit()

    return {"status": "success", "message": "Google Calendar disconnected"}
