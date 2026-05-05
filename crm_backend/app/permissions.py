from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from .models import RolePermission

ADMIN_ROLES = ["super_admin", "admin", "System Admin", "Administrator"]

def has_permission(
    db: Session,
    role: str,
    doctype: str,
    action: str,  # "create", "read", "write", "delete", "submit", "cancel"
    owner_email: str = None,  # Owner of the document
    current_user_email: str = None  # Current user's email
) -> bool:
    
    # Super Admins have full access
    if role in ADMIN_ROLES:
        return True

    # Get permissions for this role and doctype
    perm = db.query(RolePermission).filter(
        RolePermission.role_name == role,
        RolePermission.doctype == doctype
    ).first()

    if not perm:
        return False

    # Check if the action is allowed at all
    permission_map = {
        "create": perm.can_create,
        "read": perm.can_read,
        "write": perm.can_write,
        "delete": perm.can_delete,
        "submit": perm.can_submit,
        "cancel": perm.can_cancel,
    }
    
    action_allowed = permission_map.get(action, False)
    
    if not action_allowed:
        return False
    # If document has an owner and we're checking owner-restricted action
    if owner_email and current_user_email:
        owner_restricted_map = {
            "create": perm.create_if_owner,
            "read": perm.read_if_owner,
            "write": perm.write_if_owner,
            "delete": perm.delete_if_owner,
            "submit": perm.submit_if_owner,
            "cancel": perm.cancel_if_owner,
        }
        
        is_owner = (owner_email == current_user_email)
        only_if_owner = owner_restricted_map.get(action, False)
        
        # If permission is restricted to owner only AND user is not owner
        if only_if_owner and not is_owner:
            return False
    
    return True