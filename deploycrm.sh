#!/bin/bash
set -e

BRANCH="${1:-main}"
VENV="/opt/kyle_crm/crm_backend/venv"
PYTHON="$VENV/bin/python"

echo "=========================================="
echo "  CRM Deployment - Branch: $BRANCH"
echo "=========================================="

# --- Pull code (mono-repo) ---
echo ""
echo ">>> [1/6] Pulling branch: $BRANCH"
cd /opt/kyle_crm
git config core.symlinks false 2>/dev/null || true
git fetch origin
git stash 2>/dev/null || true
git checkout -f "$BRANCH" 2>/dev/null || git checkout -B "$BRANCH" origin/"$BRANCH"
git pull origin "$BRANCH"

# --- Frontend ---
echo ""
echo ">>> [2/6] Installing frontend dependencies"
cd /opt/kyle_crm/crm_frontend
npm install

echo ""
echo ">>> [3/6] Building frontend"
npm run build

echo ""
echo ">>> [4/6] Reloading Nginx"
systemctl reload nginx

# --- Backend ---
echo ""
echo ">>> [5/6] Setting up backend venv & installing deps"
cd /opt/kyle_crm/crm_backend
if [ ! -f "$PYTHON" ]; then
    echo "Creating fresh venv..."
    rm -rf "$VENV"
    python3 -m venv "$VENV"
    "$PYTHON" -m ensurepip --upgrade
fi
"$PYTHON" -m pip install uvicorn fastapi sqlalchemy psycopg2-binary "databases[postgresql]" asyncpg fastapi-mail bcrypt==3.2.2 "python-jose[cryptography]" "passlib[bcrypt]" python-multipart pydantic-settings tzdata

echo ""
echo ">>> [6/6] Running migrations & restarting PM2"
"$PYTHON" migrate_all_columns.py
pm2 restart kylecrm-be

echo ""
echo "=========================================="
echo "  Deployment Complete!"
echo "=========================================="
sleep 3
pm2 status kylecrm-be
pm2 logs kylecrm-be --lines 5 --nostream
