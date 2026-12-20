# app/api/letter_head_router.py
import base64
import re
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel, field_validator
from sqlalchemy.orm import Session

from app import models
from app.auth import get_current_user
from app.database import get_db
from app.permissions import check_doc_permission
from app.services.pdf_service import sanitize_html

router = APIRouter(prefix="/api/letter-head", tags=["Letter Head"])

ALLOWED_HEADER_TYPES = {"image", "html"}
ALLOWED_FOOTER_TYPES = {"none", "html", "image"}
ALLOWED_ALIGNMENTS = {"left", "center", "right"}
ALLOWED_IMAGE_MIMES = {"image/png", "image/jpeg", "image/jpg", "image/gif", "image/webp"}
ALLOWED_IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".webp"}
MAX_IMAGE_BYTES = 2 * 1024 * 1024  # 2 MB


def _sanitize_letter_head_html(html: Optional[str]) -> Optional[str]:
    if html is None:
        return None
    cleaned = sanitize_html(html)
    cleaned = re.sub(r"<(iframe|object|embed|form)\b[^>]*>.*?</\1>", "", cleaned, flags=re.IGNORECASE | re.DOTALL)
    cleaned = re.sub(r"javascript\s*:", "", cleaned, flags=re.IGNORECASE)
    return cleaned


def _validate_image_ref(val: Optional[str], field_label: str) -> Optional[str]:
    if not val:
        return val
    v = val.strip()
    if v.startswith("data:image/"):
        if re.match(r"^data:image/(png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+/=]+$", v, re.IGNORECASE):
            return v
        raise ValueError(f"{field_label} must be a valid PNG, JPEG, GIF, or WEBP data URI (SVG is not permitted)")
    if v.startswith("/api/") or v.startswith("/uploads/"):
        return v
    raise ValueError(f"{field_label} cannot reference arbitrary external URLs; upload an image instead")


def _validate_dim(val: Optional[float], label: str) -> Optional[float]:
    if val is None:
        return None
    if val <= 0 or val > 2000:
        raise ValueError(f"{label} must be between 1 and 2000")
    return float(val)


class LetterHeadPayload(BaseModel):
    letter_head_name: str
    company_id: Optional[str] = None
    header_type: str = "image"
    header_image: Optional[str] = None
    header_html: Optional[str] = None
    image_height: Optional[float] = None
    image_width: Optional[float] = None
    image_alignment: str = "left"
    footer_type: str = "none"
    footer_image: Optional[str] = None
    footer_html: Optional[str] = None
    footer_height: Optional[float] = None
    footer_width: Optional[float] = None
    footer_alignment: str = "left"
    is_default: bool = False
    is_disabled: bool = False

    @field_validator("letter_head_name")
    @classmethod
    def check_name(cls, v: str) -> str:
        name = (v or "").strip()
        if not name:
            raise ValueError("Letter Head Name is required")
        if len(name) > 150:
            raise ValueError("Letter Head Name must be 150 characters or fewer")
        return name

    @field_validator("header_type")
    @classmethod
    def check_header_type(cls, v: str) -> str:
        val = (v or "image").lower()
        if val not in ALLOWED_HEADER_TYPES:
            raise ValueError("header_type must be 'image' or 'html'")
        return val

    @field_validator("footer_type")
    @classmethod
    def check_footer_type(cls, v: str) -> str:
        val = (v or "none").lower()
        if val not in ALLOWED_FOOTER_TYPES:
            raise ValueError("footer_type must be 'none', 'html', or 'image'")
        return val

    @field_validator("image_alignment", "footer_alignment")
    @classmethod
    def check_alignment(cls, v: str) -> str:
        val = (v or "left").lower()
        if val not in ALLOWED_ALIGNMENTS:
            raise ValueError("Alignment must be 'left', 'center', or 'right'")
        return val

    @field_validator("image_height", "image_width", "footer_height", "footer_width")
    @classmethod
    def check_dims(cls, v: Optional[float]) -> Optional[float]:
        return _validate_dim(v, "Image dimension")

    @field_validator("header_image")
    @classmethod
    def check_header_img(cls, v: Optional[str]) -> Optional[str]:
        return _validate_image_ref(v, "Header image")

    @field_validator("footer_image")
    @classmethod
    def check_footer_img(cls, v: Optional[str]) -> Optional[str]:
        return _validate_image_ref(v, "Footer image")


class LetterHeadPreviewRequest(BaseModel):
    header_type: str = "image"
    header_image: Optional[str] = None
    header_html: Optional[str] = None
    image_height: Optional[float] = None
    image_width: Optional[float] = None
    image_alignment: str = "left"
    footer_type: str = "none"
    footer_image: Optional[str] = None
    footer_html: Optional[str] = None
    footer_height: Optional[float] = None
    footer_width: Optional[float] = None
    footer_alignment: str = "left"


def _clear_applicable_defaults(db: Session, company_id: Optional[str], exclude_id: Optional[int] = None):
    q = db.query(models.LetterHead).filter(models.LetterHead.is_default == True)
    if company_id:
        q = q.filter(models.LetterHead.company_id == company_id)
    else:
        q = q.filter(models.LetterHead.company_id.is_(None))
    if exclude_id is not None:
        q = q.filter(models.LetterHead.id != exclude_id)
    q.update({"is_default": False}, synchronize_session=False)


def _compile_section_html(
    sec_type: str,
    image_src: Optional[str],
    raw_html: Optional[str],
    height: Optional[float],
    width: Optional[float],
    alignment: str,
) -> str:
    align = alignment if alignment in ALLOWED_ALIGNMENTS else "left"
    if sec_type == "none":
        return ""
    if sec_type == "image":
        if not image_src:
            return ""
        styles = ["max-width:100%", "object-fit:contain"]
        if height:
            styles.append(f"height:{height}px")
        if width:
            styles.append(f"width:{width}px")
        return f'<div style="text-align:{align};"><img src="{image_src}" alt="Letter Head" style="{";".join(styles)};" /></div>'
    return _sanitize_letter_head_html(raw_html) or ""


@router.get("/list")
def list_letter_heads(
    enabled_only: bool = False,
    company_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Letter Head", "read")
    q = db.query(models.LetterHead)
    if enabled_only:
        q = q.filter(models.LetterHead.is_disabled == False)
    if company_id:
        q = q.filter((models.LetterHead.company_id == company_id) | (models.LetterHead.company_id.is_(None)))
    return q.order_by(models.LetterHead.is_default.desc(), models.LetterHead.id.desc()).all()


@router.get("/{letter_head_id}")
def get_letter_head(
    letter_head_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Letter Head", "read")
    lh = db.query(models.LetterHead).filter(models.LetterHead.id == letter_head_id).first()
    if not lh:
        raise HTTPException(status_code=404, detail="Letter Head not found")
    return lh


@router.post("/create")
def create_letter_head(
    payload: LetterHeadPayload,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Letter Head", "create")
    if payload.is_disabled and payload.is_default:
        raise HTTPException(status_code=400, detail="Disabled Letter Head cannot be set as default")

    existing = db.query(models.LetterHead).filter(
        models.LetterHead.letter_head_name == payload.letter_head_name
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Letter Head with this name already exists")

    if payload.is_default:
        _clear_applicable_defaults(db, payload.company_id)

    lh = models.LetterHead(
        letter_head_name=payload.letter_head_name,
        company_id=payload.company_id,
        header_type=payload.header_type,
        header_image=payload.header_image,
        header_html=_sanitize_letter_head_html(payload.header_html),
        image_height=payload.image_height,
        image_width=payload.image_width,
        image_alignment=payload.image_alignment,
        footer_type=payload.footer_type,
        footer_image=payload.footer_image,
        footer_html=_sanitize_letter_head_html(payload.footer_html),
        footer_height=payload.footer_height,
        footer_width=payload.footer_width,
        footer_alignment=payload.footer_alignment,
        is_default=payload.is_default,
        is_disabled=payload.is_disabled,
    )
    db.add(lh)
    db.commit()
    db.refresh(lh)
    return lh


@router.put("/update/{letter_head_id}")
def update_letter_head(
    letter_head_id: int,
    payload: LetterHeadPayload,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Letter Head", "write")
    lh = db.query(models.LetterHead).filter(models.LetterHead.id == letter_head_id).first()
    if not lh:
        raise HTTPException(status_code=404, detail="Letter Head not found")

    if payload.is_disabled and payload.is_default:
        raise HTTPException(status_code=400, detail="Disabled Letter Head cannot be set as default")

    dup = db.query(models.LetterHead).filter(
        models.LetterHead.letter_head_name == payload.letter_head_name,
        models.LetterHead.id != letter_head_id,
    ).first()
    if dup:
        raise HTTPException(status_code=400, detail="Letter Head with this name already exists")

    if payload.is_default:
        _clear_applicable_defaults(db, payload.company_id, exclude_id=letter_head_id)

    lh.letter_head_name = payload.letter_head_name
    lh.company_id = payload.company_id
    lh.header_type = payload.header_type
    lh.header_image = payload.header_image
    lh.header_html = _sanitize_letter_head_html(payload.header_html)
    lh.image_height = payload.image_height
    lh.image_width = payload.image_width
    lh.image_alignment = payload.image_alignment
    lh.footer_type = payload.footer_type
    lh.footer_image = payload.footer_image
    lh.footer_html = _sanitize_letter_head_html(payload.footer_html)
    lh.footer_height = payload.footer_height
    lh.footer_width = payload.footer_width
    lh.footer_alignment = payload.footer_alignment
    lh.is_default = payload.is_default
    lh.is_disabled = payload.is_disabled

    db.commit()
    db.refresh(lh)
    return lh


@router.delete("/delete/{letter_head_id}")
def delete_letter_head(
    letter_head_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Letter Head", "delete")
    lh = db.query(models.LetterHead).filter(models.LetterHead.id == letter_head_id).first()
    if not lh:
        raise HTTPException(status_code=404, detail="Letter Head not found")
    db.delete(lh)
    db.commit()
    return {"status": "deleted", "id": letter_head_id}


@router.post("/set-default/{letter_head_id}")
def set_default_letter_head(
    letter_head_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Letter Head", "write")
    lh = db.query(models.LetterHead).filter(models.LetterHead.id == letter_head_id).first()
    if not lh:
        raise HTTPException(status_code=404, detail="Letter Head not found")
    if lh.is_disabled:
        raise HTTPException(status_code=400, detail="Disabled Letter Head cannot be set as default")

    _clear_applicable_defaults(db, lh.company_id, exclude_id=lh.id)
    lh.is_default = True
    db.commit()
    db.refresh(lh)
    return lh


@router.post("/preview")
def preview_letter_head(
    payload: LetterHeadPreviewRequest,
    current_user: dict = Depends(get_current_user),
):
    header_html = _compile_section_html(
        payload.header_type,
        _validate_image_ref(payload.header_image, "Header image"),
        payload.header_html,
        payload.image_height,
        payload.image_width,
        payload.image_alignment,
    )
    footer_html = _compile_section_html(
        payload.footer_type,
        _validate_image_ref(payload.footer_image, "Footer image"),
        payload.footer_html,
        payload.footer_height,
        payload.footer_width,
        payload.footer_alignment,
    )
    return {"header_html": header_html, "footer_html": footer_html}


@router.post("/upload-image")
async def upload_letter_head_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    check_doc_permission(db, current_user, "Letter Head", "create")
    filename = (file.filename or "").lower()
    if not any(filename.endswith(ext) for ext in ALLOWED_IMAGE_EXTS):
        raise HTTPException(status_code=400, detail="Only PNG, JPG, JPEG, GIF, and WEBP images are allowed")
    if file.content_type not in ALLOWED_IMAGE_MIMES:
        raise HTTPException(status_code=400, detail="Invalid image MIME type")

    raw = await file.read()
    if len(raw) == 0 or len(raw) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image size must be between 1 byte and 2 MB")

    # Magic-byte verification
    is_png = raw.startswith(b"\x89PNG\r\n\x1a\n")
    is_jpg = raw.startswith(b"\xff\xd8\xff")
    is_gif = raw.startswith(b"GIF87a") or raw.startswith(b"GIF89a")
    is_webp = raw.startswith(b"RIFF") and raw[8:12] == b"WEBP"
    if not (is_png or is_jpg or is_gif or is_webp):
        raise HTTPException(status_code=400, detail="File content does not match a valid image format")

    import os
    base_name = os.path.basename(file.filename or "image.png")
    stem, ext = os.path.splitext(base_name)
    ext = ext.lower() or ".png"
    clean_stem = re.sub(r"[^A-Za-z0-9_-]+", "_", stem).strip("_") or "image"
    lh_dir = os.path.join("uploads", "letterheads")
    os.makedirs(lh_dir, exist_ok=True)
    safe_name = f"{clean_stem}{ext}"
    counter = 1
    while os.path.exists(os.path.join(lh_dir, safe_name)):
        safe_name = f"{clean_stem}_{counter}{ext}"
        counter += 1
    with open(os.path.join(lh_dir, safe_name), "wb") as f:
        f.write(raw)

    from app.models import FileRecord
    FileRecord.__table__.create(bind=db.get_bind(), checkfirst=True)
    user_label = current_user.get("email") or current_user.get("sub") or "User"
    file_rec = FileRecord(
        file_name=file.filename or safe_name,
        file_url=f"/api/uploads/letterheads/{safe_name}",
        file_size=len(raw),
        mime_type=file.content_type,
        attached_to_doctype="Letter Head",
        created_by=user_label,
    )
    db.add(file_rec)
    db.commit()
    db.refresh(file_rec)

    b64 = base64.b64encode(raw).decode("ascii")
    return {
        "id": file_rec.id,
        "url": f"/api/uploads/letterheads/{safe_name}",
        "data_url": f"data:{file.content_type};base64,{b64}",
        "size": len(raw),
    }
