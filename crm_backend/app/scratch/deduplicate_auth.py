import ast
import sys
import os

def clean_auth_py():
    file_path = r"c:\Users\Fujitsu\react\New folder\KyleCrm\crm_backend\app\api\auth.py"
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    # Parse the content
    tree = ast.parse(content)
    
    # Find all FunctionDef nodes named 'setup_tenant_database'
    nodes_to_remove = []
    for node in tree.body:
        if isinstance(node, ast.FunctionDef) and node.name == 'setup_tenant_database':
            nodes_to_remove.append(node)
            
    if not nodes_to_remove:
        print("No duplicate setup_tenant_database functions found!")
        return

    print(f"Found {len(nodes_to_remove)} definitions of setup_tenant_database to remove.")

    # Sort nodes in descending order of their start lines so we can delete lines from bottom to top
    # without affecting the indices of the lines above.
    nodes_to_remove.sort(key=lambda n: n.lineno, reverse=True)

    lines = content.splitlines(keepends=True)
    for node in nodes_to_remove:
        start_idx = node.lineno - 1
        end_idx = node.end_lineno
        print(f"Removing lines {node.lineno} to {node.end_lineno}")
        del lines[start_idx:end_idx]

    new_content = "".join(lines)

    # Now let's handle the import update.
    # We want to replace:
    # from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context
    # with:
    # from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context, setup_tenant_database
    old_import = "from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context"
    new_import = "from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context, setup_tenant_database"
    
    if old_import in new_content:
        new_content = new_content.replace(old_import, new_import)
        print("Updated import successfully.")
    else:
        # Check if setup_tenant_database is already imported
        if "setup_tenant_database" not in new_content:
            print("Warning: Import line not found exactly. Prepending custom import.")
            new_content = "from app.auth import setup_tenant_database\n" + new_content

    # Verify that the modified code compiles successfully
    try:
        compile(new_content, file_path, "exec")
        print("New content compiled successfully!")
    except Exception as e:
        print(f"Compilation error on new content: {e}")
        sys.exit(1)

    # Write the cleaned file back
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(new_content)
    print("app/api/auth.py successfully cleaned and updated!")

if __name__ == "__main__":
    clean_auth_py()
