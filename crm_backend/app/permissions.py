from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from .models import RolePermission, User

ADMIN_ROLES = ["super_admin", "superadmin", "admin", "System Admin", "Administrator"]


def get_user_roles(db: Session, user_email: str) -> list:
    """Get all roles for a user from the database (combining primary and secondary roles)."""
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        return []
    
    roles = []
    if user.role:
        roles.append(user.role)
    if user.roles and isinstance(user.roles, list):
        for r in user.roles:
            if r and r not in roles:
                roles.append(r)
    return roles


def has_permission(
    db: Session,
    role: str,  # kept for backward compatibility
    doctype: str,
    action: str,
    owner_email: str = None,
    current_user_email: str = None,
    roles: list = None,  # new — pass full roles list if available
) -> bool:

    # Build the effective roles list
    if roles:
        effective_roles = roles
    elif current_user_email:
        # Fetch all roles from DB if email is provided
        effective_roles = get_user_roles(db, current_user_email)
        if not effective_roles:
            effective_roles = [role]
    else:
        effective_roles = [role]

    # Super Admins have full access — if ANY role is admin, allow
    admin_roles_lower = {a.lower() for a in ADMIN_ROLES}
    if any(r and r.lower() in admin_roles_lower for r in effective_roles):
        return True

    # Case-insensitive role matching
    lower_roles = [r.lower() for r in effective_roles if r]
    if not lower_roles:
        return False

    # Collect all permissions across all roles (single query using in_ with func.lower)
    all_perms = db.query(RolePermission).filter(
        func.lower(RolePermission.role_name).in_(lower_roles),
        func.lower(RolePermission.doctype) == doctype.lower()
    ).all()


    if not all_perms:
        return False

    # Merge permissions with OR logic — if ANY role allows the action, it's allowed
    permission_map = {
        "create": any(p.can_create for p in all_perms),
        "read":   any(p.can_read   for p in all_perms),
        "write":  any(p.can_write  for p in all_perms),
        "delete": any(p.can_delete for p in all_perms),
        "submit": any(p.can_submit for p in all_perms),
        "cancel": any(p.can_cancel for p in all_perms),
    }

    action_allowed = permission_map.get(action, False)

    if not action_allowed:
        return False

    # Check owner restrictions — user is restricted ONLY IF ALL granting roles restrict it
    if owner_email and current_user_email:
        # If at least one granting role does NOT require ownership, access is unrestricted
        has_unrestricted_grant = any(
            getattr(p, f"can_{action}", False) and not getattr(p, f"{action}_if_owner", False)
            for p in all_perms
        )

        owner_parts = [e.strip().lower() for e in str(owner_email).split(',') if e.strip()]
        user_idents = [current_user_email.strip().lower()]
        try:
            user_obj = db.query(User).filter(func.lower(User.email) == current_user_email.lower()).first()
            if user_obj:
                if user_obj.first_name:
                    user_idents.append(user_obj.first_name.strip().lower())
                full_n = f"{user_obj.first_name or ''} {user_obj.last_name or ''}".strip().lower()
                if full_n:
                    user_idents.append(full_n)
                user_idents.append(str(user_obj.id))
        except Exception:
            pass

        is_owner = any(ident in owner_parts for ident in user_idents)

        if not has_unrestricted_grant and not is_owner:
            return False

    return True