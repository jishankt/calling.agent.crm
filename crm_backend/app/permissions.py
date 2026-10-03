from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from .models import RolePermission, User

ADMIN_ROLES = ["super_admin", "superadmin", "admin", "System Admin", "Administrator"]


def get_user_roles(db: Session, user_email: str) -> list:
    """Get all roles for a user from the database."""
    user = db.query(User).filter(User.email == user_email).first()
    if not user:
        return []
    
    # If user has multiple roles stored, return them
    if user.roles and isinstance(user.roles, list) and len(user.roles) > 0:
        return user.roles
    
    # Fallback to single role
    return [user.role] if user.role else []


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
    if any(r in ADMIN_ROLES for r in effective_roles):
        return True

    # Collect all permissions across all roles (OR logic)
    all_perms = []
    for r in effective_roles:
        perm = db.query(RolePermission).filter(
            RolePermission.role_name == r,
            RolePermission.doctype == doctype
        ).first()
        if perm:
            all_perms.append(perm)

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

    # Check owner restrictions — user is restricted ONLY IF ALL roles restrict it
    if owner_email and current_user_email:
        owner_map = {
            "create": any(p.create_if_owner for p in all_perms),
            "read":   any(p.read_if_owner   for p in all_perms),
            "write":  any(p.write_if_owner  for p in all_perms),
            "delete": any(p.delete_if_owner for p in all_perms),
            "submit": any(p.submit_if_owner for p in all_perms),
            "cancel": any(p.cancel_if_owner for p in all_perms),
        }

        is_owner = (current_user_email in [e.strip() for e in owner_email.split(',')]) if owner_email else False
        only_if_owner = owner_map.get(action, False)

        if only_if_owner and not is_owner:
            return False

    return True