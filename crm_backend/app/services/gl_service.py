from decimal import Decimal
from sqlalchemy.orm import Session
from app import models


def make_gl_entries(gl_map: list[dict], db: Session, cancel: bool = False):
    """
    Post balanced GL Entry rows (Debit == Credit) into `gl_entries`,
    or mark existing entries for (voucher_type, voucher_no) as cancelled.
    """
    if not gl_map:
        return []

    if cancel:
        first = gl_map[0]
        vtype = first.get("voucher_type")
        vno = first.get("voucher_no")
        if vtype and vno:
            db.query(models.GLEntry).filter(
                models.GLEntry.voucher_type == vtype,
                models.GLEntry.voucher_no == vno,
                models.GLEntry.is_cancelled == 0,
            ).update({"is_cancelled": 1}, synchronize_session=False)
            db.commit()
        return []

    total_debit = sum(Decimal(str(e.get("debit") or 0)) for e in gl_map)
    total_credit = sum(Decimal(str(e.get("credit") or 0)) for e in gl_map)
    if round(total_debit, 2) != round(total_credit, 2):
        raise ValueError(
            f"GL Entries are not balanced: Total Debit ({total_debit}) != Total Credit ({total_credit})"
        )

    created = []
    for entry in gl_map:
        row = models.GLEntry(
            posting_date=str(entry.get("posting_date") or ""),
            account=entry["account"],
            party_type=entry.get("party_type"),
            party=entry.get("party"),
            debit=float(entry.get("debit") or 0.0),
            credit=float(entry.get("credit") or 0.0),
            against=entry.get("against"),
            voucher_type=entry["voucher_type"],
            voucher_no=entry["voucher_no"],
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
        db.add(row)
        created.append(row)

    db.commit()
    for row in created:
        db.refresh(row)
    return created
