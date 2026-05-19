import ast
import os
import shutil
import re

def classify_route(path, func_name):
    path = path.lower()
    if not path.startswith('/api/'):
        path = '/api/' + path.lstrip('/')
        
    # auth
    if path.startswith('/api/auth') or path.startswith('/api/login') or path.startswith('/api/forgot-password') or path.startswith('/api/reset-password'):
        return 'auth'
    # dashboard
    elif path.startswith('/api/dashboard'):
        return 'dashboard'
    # opportunities
    elif path.startswith('/api/opportunities'):
        return 'opportunities'
    # companies
    elif path.startswith('/api/companies'):
        return 'companies'
    # activities, tasks, events, notes
    elif path.startswith('/api/activities') or path.startswith('/api/tasks') or path.startswith('/api/events') or path.startswith('/api/notes') or path.endswith('/tasks') or path.endswith('/events'):
        return 'activities'
    # leads
    elif path.startswith('/api/leads') or path.startswith('/api/admin/all-leads') or path.startswith('/api/admin/master/leads'):
        return 'leads'
    # users
    elif path.startswith('/api/users') or path.startswith('/api/create-user') or path.startswith('/api/role-permissions'):
        return 'users'
    # masters
    elif path.startswith('/api/genders') or path.startswith('/api/salutations') or path.startswith('/api/sources') or path.startswith('/api/countries') or path.startswith('/api/currencies') or path.startswith('/api/territories') or path.startswith('/api/market-segments') or path.startswith('/api/custom-fields') or path.startswith('/api/industries') or path.startswith('/api/campaigns') or path.startswith('/api/states'):
        return 'masters'
    else:
        return 'other'

def run():
    print("Starting refactor and split...")
    
    source_file = 'app/main_backup.py' if os.path.exists('app/main_backup.py') else 'app/main.py'
    print(f"Reading source from {source_file}...")
    with open(source_file, 'r', encoding='utf-8') as f:
        source_code = f.read()
        lines = source_code.splitlines()
        
    tree = ast.parse(source_code)
    
    # Store information about decorated route functions
    route_functions = []
    
    for node in ast.walk(tree):
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            # Check if this function is decorated with @app.<method>
            is_route = False
            route_path = ""
            route_method = ""
            
            for decorator in node.decorator_list:
                # Typically decorator is an ast.Call: app.get("/api/dashboard")
                if isinstance(decorator, ast.Call) and isinstance(decorator.func, ast.Attribute):
                    # Check if object is 'app' or 'router'
                    if isinstance(decorator.func.value, ast.Name) and decorator.func.value.id in ('app', 'router'):
                        is_route = True
                        route_method = decorator.func.attr
                        # Path is the first argument
                        if decorator.args and isinstance(decorator.args[0], ast.Constant):
                            route_path = decorator.args[0].value
                            
            if is_route:
                route_functions.append({
                    'node': node,
                    'func_name': node.name,
                    'path': route_path,
                    'method': route_method,
                    'lineno': node.decorator_list[0].lineno, # Start line of decorator
                    'end_lineno': node.end_lineno            # End line of function body
                })
                
    print(f"Parsed {len(route_functions)} route functions from AST.")
    
    # Classify each route function
    modules = {
        'auth': [],
        'dashboard': [],
        'leads': [],
        'opportunities': [],
        'users': [],
        'companies': [],
        'activities': [],
        'masters': [],
        'other': []
    }
    
    # Keep track of all lines belonging to routes to omit them in the new main.py
    route_lines_set = set()
    
    for rf in route_functions:
        mod = classify_route(rf['path'], rf['func_name'])
        modules[mod].append(rf)
        
        # Mark lines as route lines
        for l in range(rf['lineno'], rf['end_lineno'] + 1):
            route_lines_set.add(l)
            
    # Check if directory crm_backend/app/api exists
    os.makedirs('app/api', exist_ok=True)
    
    # Create empty __init__.py inside app/api
    with open('app/api/__init__.py', 'w', encoding='utf-8') as f:
        f.write("# API module initializer\n")
        
    # Templates for standard imports in all router files
    router_imports = """from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile, Request, Response, Form, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from sqlalchemy import func, text, create_engine
from typing import Optional, List, Annotated
from uuid import UUID
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
import os
import shutil
import json

from app.database import get_db
from app import database, models, schemas
from app.schemas import *
from app.models import *
from app.auth import get_current_user, create_access_token, get_password_hash, verify_password, SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES, pwd_context
from app.utils import ADMIN_ROLES, get_utc_now, convert_to_utc, sync_user_to_master, UPLOAD_DIR, LEADS_UPLOAD_DIR

router = APIRouter()
"""

    for mod_name, rfs in modules.items():
        if mod_name == 'other' or not rfs:
            if rfs:
                print(f"Skipping {len(rfs)} uncategorized routes in 'other'.")
            continue
            
        print(f"Writing {len(rfs)} routes to app/api/{mod_name}.py...")
        
        mod_code = [router_imports]
        
        # Sort routes by their appearance line number to keep same order
        rfs_sorted = sorted(rfs, key=lambda x: x['lineno'])
        
        for rf in rfs_sorted:
            # Extract actual lines
            # Node line numbers in Python ast are 1-based index
            rf_lines = lines[rf['lineno'] - 1 : rf['end_lineno']]
            rf_text = "\n".join(rf_lines)
            
            # Replace @app. decorators with @router.
            rf_text = re.sub(r'^@app\.', '@router.', rf_text, flags=re.MULTILINE)
            
            mod_code.append(rf_text)
            mod_code.append("") # Spacer
            
        with open(f'app/api/{mod_name}.py', 'w', encoding='utf-8') as out_f:
            out_f.write("\n\n".join(mod_code))
            
    # Write a new clean main.py
    print("Writing backup of app/main.py to app/main_backup.py...")
    if os.path.exists('app/main.py'):
        shutil.copyfile('app/main.py', 'app/main_backup.py')
        
    print("Generating new clean main.py...")
    new_main_lines = []
    
    # We want to keep everything that is NOT part of a route function
    in_route = False
    
    for idx, line in enumerate(lines):
        line_num = idx + 1
        if line_num in route_lines_set:
            continue
        new_main_lines.append(line)
        
    new_main_code = "\n".join(new_main_lines)
    
    # Add imports of all routers to new main.py
    imports_to_add = """
# Import modular API routers
from app.api import auth, dashboard, leads, opportunities, users, companies, activities, masters
"""
    
    # Add include_router calls right before or after middleware setup, or at the end of file
    include_routers_code = """
# Include modular API routers
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(leads.router)
app.include_router(opportunities.router)
app.include_router(users.router)
app.include_router(companies.router)
app.include_router(activities.router)
app.include_router(masters.router)
"""

    # We insert the imports at the top (say after first few imports)
    # And we append include_routers_code at the very end of main.py
    new_main_code = new_main_code + "\n" + imports_to_add + "\n" + include_routers_code + "\n"
    
    # We also need to clean up any empty definitions or leftover comments at the end
    with open('app/main.py', 'w', encoding='utf-8') as f:
        f.write(new_main_code)
        
    print("Refactoring and splitting successfully completed!")

if __name__ == "__main__":
    run()
