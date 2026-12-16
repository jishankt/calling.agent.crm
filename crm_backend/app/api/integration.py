print("Loading integration.py")
import secrets
import json
import logging
from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Header, Request, status
from sqlalchemy.orm import Session
from sqlalchemy import text
from app import models, schemas
from app.database import get_db, SessionLocal
from app.auth import get_current_user
from app.utils import get_utc_now

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/integrations", tags=["Integrations"])

# -------------------------------------------------------------
# 1. TENANT-SCOPED ERPNEXT CONFIGURATION (GET / SAVE)
# -------------------------------------------------------------
@router.get("/erpnext/config", response_model=schemas.ERPNextTenantConfigResponse)
def get_tenant_erpnext_config(
    request: Request,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns ERPNext integration config ONLY for the authenticated user's company/tenant.
    """
    company_id = current_user.get("company_id")
    user_id = current_user.get("id") or current_user.get("user_id")

    # If company_id is None, resolve via company owned by user
    if not company_id and user_id:
        comp = db.execute(
            text("SELECT id FROM public.companies WHERE owner_id = :owner_id LIMIT 1"),
            {"owner_id": user_id}
        ).first()
        if comp:
            company_id = str(comp[0])

    if not company_id:
        company_id = f"comp_{user_id}"

    # Query public.integrations for this company
    integration = db.query(models.Integration).filter(
        models.Integration.company_id == str(company_id),
        models.Integration.integration_name == "ERPNext"
    ).first()

    base_webhook_url = str(request.base_url).rstrip("/") + "/api/integrations/erpnext/webhook/lead"

    if not integration:
        return schemas.ERPNextTenantConfigResponse(
            company_id=str(company_id),
            integration_name="ERPNext",
            base_url="",
            api_key="",
            api_secret="",
            webhook_url=base_webhook_url,
            webhook_secret="",
            is_active=False
        )

    return schemas.ERPNextTenantConfigResponse(
        id=integration.id,
        company_id=integration.company_id,
        integration_name=integration.integration_name,
        base_url=integration.base_url,
        api_key=integration.api_key,
        api_secret=integration.api_secret,
        webhook_url=base_webhook_url,
        webhook_secret=integration.webhook_secret,
        sync_direction=integration.sync_direction,
        is_active=integration.is_active,
        created_at=integration.created_at,
        updated_at=integration.updated_at
    )


@router.post("/erpnext/config", response_model=schemas.ERPNextTenantConfigResponse)
def save_tenant_erpnext_config(
    config: schemas.ERPNextTenantConfig,
    request: Request,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Creates or updates the tenant-specific ERPNext configuration.
    Generates a unique webhook_secret for this tenant if not already existing.
    """
    company_id = current_user.get("company_id")
    user_id = current_user.get("id") or current_user.get("user_id")

    if not company_id and user_id:
        comp = db.execute(
            text("SELECT id FROM public.companies WHERE owner_id = :owner_id LIMIT 1"),
            {"owner_id": user_id}
        ).first()
        if comp:
            company_id = str(comp[0])

    if not company_id:
        company_id = f"comp_{user_id}"

    integration = db.query(models.Integration).filter(
        models.Integration.company_id == str(company_id),
        models.Integration.integration_name == "ERPNext"
    ).first()

    if not integration:
        new_webhook_secret = secrets.token_hex(24)
        integration = models.Integration(
            company_id=str(company_id),
            integration_name="ERPNext",
            base_url=config.base_url.rstrip("/"),
            api_key=config.api_key,
            api_secret=config.api_secret,
            webhook_secret=new_webhook_secret,
            sync_direction=config.sync_direction or "2_way",
            is_active=config.is_active if config.is_active is not None else True
        )
        db.add(integration)
    else:
        integration.base_url = config.base_url.rstrip("/") if config.base_url else integration.base_url
        integration.api_key = config.api_key
        integration.api_secret = config.api_secret
        integration.sync_direction = config.sync_direction or integration.sync_direction
        if config.is_active is not None:
            integration.is_active = config.is_active
        if not integration.webhook_secret:
            integration.webhook_secret = secrets.token_hex(24)

    try:
        db.commit()
        db.refresh(integration)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Failed to save integration config: {str(e)}")

    base_webhook_url = str(request.base_url).rstrip("/") + "/api/integrations/erpnext/webhook/lead"

    return schemas.ERPNextTenantConfigResponse(
        id=integration.id,
        company_id=integration.company_id,
        integration_name=integration.integration_name,
        base_url=integration.base_url,
        api_key=integration.api_key,
        api_secret=integration.api_secret,
        webhook_url=base_webhook_url,
        webhook_secret=integration.webhook_secret,
        sync_direction=integration.sync_direction,
        is_active=integration.is_active,
        created_at=integration.created_at,
        updated_at=integration.updated_at
    )


# -------------------------------------------------------------
# 2. INBOUND ERPNEXT WEBHOOK (ERPNext ➔ Specific Tenant CRM)
# -------------------------------------------------------------
@router.post("/erpnext/webhook/lead")
async def inbound_erpnext_lead_webhook(
    request: Request,
    authorization: Optional[str] = Header(None)
):
    """
    Inbound endpoint called by ERPNext Webhook.
    Enforces tenant isolation by resolving the webhook_secret from the Authorization Bearer header,
    identifying the target company & schema, and performing idempotent CRUD using SET LOCAL search_path.
    """
    client_ip = request.client.host if request.client else "unknown"

    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header. Expected 'Bearer <webhook_secret>'."
        )

    token = authorization.split(" ")[1].strip()

    # Step A: Authenticate & Resolve Tenant in PUBLIC DB
    db_public = SessionLocal()
    target_integration = None
    target_company_id = None
    target_schema = None

    try:
        db_public.execute(text("SET search_path TO public"))
        target_integration = db_public.query(models.Integration).filter(
            models.Integration.webhook_secret == token,
            models.Integration.is_active == True
        ).first()

        if not target_integration:
            # Audit log unauthorized attempt
            audit = models.IntegrationAuditLog(
                company_id="UNKNOWN",
                direction="INBOUND",
                entity_type="Lead",
                status="FAILED",
                http_status_code=401,
                error_message="Invalid or inactive webhook secret token",
                ip_address=client_ip,
                created_at=get_utc_now()
            )
            db_public.add(audit)
            db_public.commit()
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid webhook token")

        target_company_id = target_integration.company_id
        
        # Resolve tenant schema: comp_<owner_id>
        comp = db_public.execute(
            text("SELECT owner_id FROM public.companies WHERE id = :company_id LIMIT 1"),
            {"company_id": target_company_id}
        ).first()

        if comp and comp[0]:
            target_schema = f"comp_{comp[0]}"
        elif target_company_id.startswith("comp_"):
            target_schema = target_company_id
        else:
            target_schema = "public"
            
    finally:
        db_public.close()

    # Step B: Parse incoming ERPNext DocType payload
    try:
        payload = await request.json()
    except Exception:
        payload = {}

    doc = payload.get("doc") or payload  # ERPNext webhook sends {"doc": {...}} or direct dict
    erp_lead_name = doc.get("name") or doc.get("lead_name") or doc.get("id")

    if not erp_lead_name:
        raise HTTPException(status_code=400, detail="Payload missing ERP lead identifier ('name' or 'lead_name')")

    lead_name = doc.get("lead_name") or doc.get("name") or "ERP Lead"
    email = doc.get("email_id") or doc.get("email")
    mobile_no = doc.get("mobile_no") or doc.get("phone")
    company_name = doc.get("company_name") or doc.get("organization_name")
    industry = doc.get("industry")
    territory = doc.get("territory")
    country = doc.get("country") or "India"

    # Step C: Transaction-Safe Tenant Write with SET LOCAL search_path
    db_tenant = SessionLocal()
    crm_lead_id = None
    action_taken = "SKIPPED"

    try:
        # Explicit transaction boundary
        db_tenant.execute(text(f"SET LOCAL search_path TO {target_schema}, public"))

        # Idempotency check: Check if lead exists in this tenant schema
        existing_lead = db_tenant.query(models.Lead).filter(
            models.Lead.erp_lead_id == erp_lead_name
        ).first()

        if not existing_lead:
            # Generate tenant series
            current_year = datetime.now().year
            prefix = f"CRM-LEAD-{current_year}-"
            last_lead = db_tenant.query(models.Lead).filter(
                models.Lead.series.like(f"{prefix}%")
            ).order_by(models.Lead.series.desc()).first()

            new_no = int(last_lead.series.split("-")[-1]) + 1 if (last_lead and last_lead.series) else 1
            new_series = f"{prefix}{str(new_no).zfill(4)}"

            new_lead = models.Lead(
                series=new_series,
                erp_lead_id=erp_lead_name,
                first_name=lead_name,
                full_name=lead_name,
                email=email,
                mobile_no=mobile_no,
                organization_name=company_name,
                industry=industry,
                territory=territory,
                country=country,
                is_from_erp=True,
                created_at=get_utc_now(),
                updated_at=get_utc_now()
            )
            db_tenant.add(new_lead)
            db_tenant.commit()
            db_tenant.refresh(new_lead)
            crm_lead_id = new_lead.id
            action_taken = "CREATED"
        else:
            # Update existing lead
            existing_lead.full_name = lead_name or existing_lead.full_name
            existing_lead.email = email or existing_lead.email
            existing_lead.mobile_no = mobile_no or existing_lead.mobile_no
            existing_lead.organization_name = company_name or existing_lead.organization_name
            existing_lead.is_from_erp = True
            existing_lead.updated_at = get_utc_now()
            db_tenant.commit()
            crm_lead_id = existing_lead.id
            action_taken = "UPDATED"

        # Log success in public audit logs
        db_audit = SessionLocal()
        try:
            db_audit.execute(text("SET search_path TO public"))
            audit = models.IntegrationAuditLog(
                company_id=str(target_company_id),
                integration_id=target_integration.id if target_integration else None,
                direction="INBOUND",
                entity_type="Lead",
                erp_entity_id=str(erp_lead_name),
                crm_entity_id=str(crm_lead_id),
                status="SUCCESS",
                http_status_code=200,
                payload_summary=json.dumps({"action": action_taken, "name": erp_lead_name, "email": email}),
                ip_address=client_ip,
                created_at=get_utc_now()
            )
            db_audit.add(audit)
            db_audit.commit()
        finally:
            db_audit.close()

        return {
            "status": "success",
            "action": action_taken,
            "tenant_schema": target_schema,
            "crm_lead_id": crm_lead_id,
            "erp_lead_id": erp_lead_name
        }

    except Exception as e:
        db_tenant.rollback()
        logger.error(f"[INBOUND WEBHOOK ERROR] Schema {target_schema}: {str(e)}")

        # Log failure in public audit logs
        db_audit = SessionLocal()
        try:
            db_audit.execute(text("SET search_path TO public"))
            audit = models.IntegrationAuditLog(
                company_id=str(target_company_id),
                integration_id=target_integration.id if target_integration else None,
                direction="INBOUND",
                entity_type="Lead",
                erp_entity_id=str(erp_lead_name),
                status="FAILED",
                http_status_code=500,
                error_message=str(e),
                ip_address=client_ip,
                created_at=get_utc_now()
            )
            db_audit.add(audit)
            db_audit.commit()
        finally:
            db_audit.close()

        raise HTTPException(status_code=500, detail=f"Inbound sync failed: {str(e)}")
    finally:
        db_tenant.close()


# -------------------------------------------------------------
# 3. LEGACY INTEGRATIONS CRUD (Backward Compatibility)
# -------------------------------------------------------------
@router.post("/", response_model=schemas.IntegrationResponse)
def create_integration(
    integration: schemas.IntegrationCreate, 
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        integration_data = integration.dict(exclude={"webhook_url"})
        company_id = current_user.get("company_id")
        integration_data["company_id"] = str(company_id) if company_id is not None else None
        if not integration_data.get("webhook_secret"):
            integration_data.pop("webhook_secret", None)
        new_integration = models.Integration(**integration_data)
        db.add(new_integration)
        db.commit()
        db.refresh(new_integration)
        return new_integration
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=List[schemas.IntegrationResponse])
def get_integrations(
    request: Request,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    company_id = current_user.get("company_id")

    if current_user.get("role") != "super_admin":
        integrations = db.query(models.Integration).filter(
            models.Integration.company_id == str(company_id)
        ).all()
    else:
        integrations = db.query(models.Integration).all()

    base_webhook_url = str(request.base_url).rstrip("/") + "/api/integrations/erpnext/webhook/lead"
    result = []
    for item in integrations:
        res = schemas.IntegrationResponse.model_validate(item)
        if item.integration_name in ("ERPNext", "ERP Integration"):
            res.webhook_url = base_webhook_url
        result.append(res)
    return result

@router.get("/{integration_id}", response_model=schemas.IntegrationResponse)
def get_integration(integration_id: int, request: Request, db: Session = Depends(get_db)):
    integration = db.query(models.Integration).filter(models.Integration.id == integration_id).first()
    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found")

    if not integration.webhook_secret and integration.integration_name in ("ERPNext", "ERP Integration"):
        integration.webhook_secret = secrets.token_hex(24)
        try:
            db.commit()
            db.refresh(integration)
        except Exception:
            db.rollback()

    res = schemas.IntegrationResponse.model_validate(integration)
    if integration.integration_name in ("ERPNext", "ERP Integration"):
        res.webhook_url = str(request.base_url).rstrip("/") + "/api/integrations/erpnext/webhook/lead"
    return res

@router.put("/{integration_id}", response_model=schemas.IntegrationResponse)
def update_integration(
    integration_id: int, 
    integration_update: schemas.IntegrationUpdate, 
    request: Request,
    db: Session = Depends(get_db)
):
    db_integration = db.query(models.Integration).filter(models.Integration.id == integration_id).first()
    if not db_integration:
        raise HTTPException(status_code=404, detail="Integration not found")
    
    for key, value in integration_update.dict(exclude_unset=True).items():
        if key == "base_url" and isinstance(value, str):
            value = value.strip().rstrip("/")
        setattr(db_integration, key, value)
    
    if not db_integration.webhook_secret and db_integration.integration_name in ("ERPNext", "ERP Integration"):
        db_integration.webhook_secret = secrets.token_hex(24)

    try:
        db.commit()
        db.refresh(db_integration)
        res = schemas.IntegrationResponse.model_validate(db_integration)
        if db_integration.integration_name in ("ERPNext", "ERP Integration"):
            res.webhook_url = str(request.base_url).rstrip("/") + "/api/integrations/erpnext/webhook/lead"
        return res
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{integration_id}")
def delete_integration(integration_id: int, db: Session = Depends(get_db)):
    db_integration = db.query(models.Integration).filter(models.Integration.id == integration_id).first()
    if not db_integration:
        raise HTTPException(status_code=404, detail="Integration not found")
    
    try:
        db.delete(db_integration)
        db.commit()
        return {"detail": "Integration deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

