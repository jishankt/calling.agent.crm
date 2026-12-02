from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app import models


def post_gl_entries(db: Session, entries: List[Dict[str, Any]]) -> List[models.GLEntry]:
    """Insert balanced General Ledger entries for a submitted voucher."""
    created = []
    for entry in entries:
        gl = models.GLEntry(
            posting_date=str(entry.get("posting_date") or ""),
            account=entry["account"],
            party_type=entry.get("party_type"),
            party=entry.get("party"),
            debit=float(entry.get("debit") or 0.0),
            credit=float(entry.get("credit") or 0.0),
            against=entry.get("against"),
            voucher_type=entry["voucher_type"],
            voucher_no=str(entry["voucher_no"]),
            voucher_subtype=entry.get("voucher_subtype"),
            against_voucher_type=entry.get("against_voucher_type"),
            against_voucher=entry.get("against_voucher"),
            cost_center=entry.get("cost_center"),
            project=entry.get("project"),
            company=entry.get("company"),
            remarks=entry.get("remarks"),
            is_opening=entry.get("is_opening") or "No",
            is_cancelled=0,
        )
        db.add(gl)
        created.append(gl)
    return created


def cancel_gl_entries(db: Session, voucher_type: str, voucher_no: str) -> int:
    """Mark all GL entries for a cancelled voucher as is_cancelled=1."""
    return (
        db.query(models.GLEntry)
        .filter(
            models.GLEntry.voucher_type == voucher_type,
            models.GLEntry.voucher_no == str(voucher_no),
            models.GLEntry.is_cancelled == 0,
        )
        .update({"is_cancelled": 1}, synchronize_session=False)
    )
