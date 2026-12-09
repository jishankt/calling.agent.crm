from fastapi import HTTPException
from sqlalchemy.orm import Session


def check_no_linked_docs(
    db: Session,
    parent_label: str,
    parent_name: str,
    checks: list,
    action: str = "cancel",
):
    """
    Prevent cancelling or deleting a document if active linked downstream documents exist.

    Args:
        db: SQLAlchemy Session
        parent_label: Human-readable parent DocType (e.g. "Sales Order")
        parent_name: Parent document identifier/series (e.g. "SO-001")
        checks: List of tuples (Model, filter_condition, child_label, name_attr)
        action: "cancel" or "delete"
    """
    for model, condition, child_label, name_attr in checks:
        query = db.query(model).filter(condition)
        if action == "cancel":
            if hasattr(model, "doc_status"):
                query = query.filter(model.doc_status != "Cancelled")
            elif hasattr(model, "docstatus"):
                query = query.filter(model.docstatus != 2)
            elif hasattr(model, "status"):
                query = query.filter(model.status != "Cancelled")

        linked = query.limit(5).all()
        if linked:
            names = [
                str(getattr(r, name_attr, None) or getattr(r, "id", ""))
                for r in linked
            ]
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Cannot {action} {parent_label} '{parent_name}' because it is linked "
                    f"with {child_label} ({', '.join(names)}). "
                    f"Please cancel or delete the linked {child_label} first."
                ),
            )
