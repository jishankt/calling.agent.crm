from fastapi_mail import ConnectionConfig

conf = ConnectionConfig(
    MAIL_USERNAME="dev@kylesolutions.in",
    MAIL_PASSWORD="doem ocec ovaf urni",
    MAIL_FROM="dev@kylesolutions.in",
    MAIL_PORT=587,
    MAIL_SERVER="smtp.gmail.com",
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True
)
