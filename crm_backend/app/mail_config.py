# from fastapi_mail import ConnectionConfig

# conf = ConnectionConfig(
#     MAIL_USERNAME="dev@kylesolutions.in",
#     MAIL_PASSWORD="doem ocec ovaf urni",
#     MAIL_FROM="dev@kylesolutions.in",
#     MAIL_PORT=587,
#     MAIL_SERVER="smtp.gmail.com",
#     MAIL_STARTTLS=True,
#     MAIL_SSL_TLS=False,
#     USE_CREDENTIALS=True,
#     VALIDATE_CERTS=True
# )


from fastapi_mail import ConnectionConfig
from sqlalchemy.orm import Session
from app.models import SystemSettings

def get_mail_config(db: Session) -> ConnectionConfig:
    settings = db.query(SystemSettings).first()
    if settings:
        return ConnectionConfig(
            MAIL_USERNAME=settings.smtp_username,
            MAIL_PASSWORD=settings.smtp_password,
            MAIL_FROM=settings.sender_email,
            MAIL_PORT=settings.smtp_port,
            MAIL_SERVER=settings.smtp_server,
            MAIL_FROM_NAME=settings.sender_name,
            MAIL_STARTTLS=True,
            MAIL_SSL_TLS=False,
            USE_CREDENTIALS=True,
            VALIDATE_CERTS=True
        )
    # Default fallback (if settings are not configured in DB yet)
    raise ValueError("Mail configuration is missing! Please configure the email server in System Settings.")