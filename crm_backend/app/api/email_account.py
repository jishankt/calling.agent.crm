from fastapi import APIRouter, Depends, HTTPException, Request, BackgroundTasks
from sqlalchemy.orm import Session
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List
from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.permissions import check_doc_permission

router = APIRouter(tags=["Email Accounts"])

@router.post("/email-accounts/", response_model=schemas.EmailAccountResponse)
def create_email_account(
    account: schemas.EmailAccountCreate, 
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "EmailAccount", "create")
    
    existing = db.query(models.EmailAccount).filter(models.EmailAccount.email_address == account.email_address).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email Account with this address already exists")
        
    db_account = models.EmailAccount(**account.model_dump())
    db.add(db_account)
    db.commit()
    db.refresh(db_account)
    return db_account

@router.get("/email-accounts/", response_model=List[schemas.EmailAccountResponse])
def get_email_accounts(
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    check_doc_permission(db, current_user, "EmailAccount", "read")
    return db.query(models.EmailAccount).all()

@router.get("/email-accounts/{account_id}", response_model=schemas.EmailAccountResponse)
def get_email_account(
    account_id: int, 
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_account = db.query(models.EmailAccount).filter(models.EmailAccount.id == account_id).first()
    if not db_account:
        raise HTTPException(status_code=404, detail="Email Account not found")
    check_doc_permission(db, current_user, "EmailAccount", "read", record=db_account)
    return db_account

@router.put("/email-accounts/{account_id}", response_model=schemas.EmailAccountResponse)
def update_email_account(
    account_id: int, 
    account: schemas.EmailAccountUpdate, 
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_account = db.query(models.EmailAccount).filter(models.EmailAccount.id == account_id).first()
    if not db_account:
        raise HTTPException(status_code=404, detail="Email Account not found")
    check_doc_permission(db, current_user, "EmailAccount", "write", record=db_account)
        
    for key, value in account.model_dump(exclude_unset=True).items():
        setattr(db_account, key, value)
        
    db.commit()
    db.refresh(db_account)
    return db_account

@router.delete("/email-accounts/{account_id}")
def delete_email_account(
    account_id: int, 
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_account = db.query(models.EmailAccount).filter(models.EmailAccount.id == account_id).first()
    if not db_account:
        raise HTTPException(status_code=404, detail="Email Account not found")
    check_doc_permission(db, current_user, "EmailAccount", "delete", record=db_account)
        
    db.delete(db_account)
    db.commit()
    return {"message": "Email Account deleted successfully"}

def send_email_async(account: models.EmailAccount, to_email: str, subject: str, body: str):
    try:
        msg = MIMEMultipart()
        msg['From'] = account.email_address
        msg['To'] = to_email
        msg['Subject'] = subject
        msg.attach(MIMEText(body, 'html' if '<' in body else 'plain'))

        # Prepare server
        server_address = account.outgoing_server or 'smtp.gmail.com'
        server_port = int(account.outgoing_port) if account.outgoing_port else (465 if account.use_ssl else 587)

        if account.use_ssl:
            server = smtplib.SMTP_SSL(server_address, server_port)
        else:
            server = smtplib.SMTP(server_address, server_port)
            if account.use_tls or account.use_starttls:
                server.starttls()
                
        server.login(account.email_address, account.password)
        server.send_message(msg)
        server.quit()
        print(f"Email successfully sent to {to_email}")
    except Exception as e:
        print(f"Failed to send email: {e}")
        # In a real app, you would log this error and potentially update an email tracking table.

@router.post("/email-accounts/{account_id}/send")
def send_email(
    account_id: int, 
    send_req: schemas.EmailSendRequest, 
    background_tasks: BackgroundTasks,
    request: Request,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    db_account = db.query(models.EmailAccount).filter(models.EmailAccount.id == account_id).first()
    if not db_account:
        raise HTTPException(status_code=404, detail="Email Account not found")
    check_doc_permission(db, current_user, "EmailAccount", "write", record=db_account)
        
    if not db_account.enable_outgoing:
        raise HTTPException(status_code=400, detail="Outgoing emails are disabled for this account")

    if not db_account.password:
        raise HTTPException(status_code=400, detail="Email account password is not configured")

    background_tasks.add_task(send_email_async, db_account, send_req.to_email, send_req.subject, send_req.body)
    
    return {"message": "Email queued for sending"}
