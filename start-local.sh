#!/usr/bin/env bash

# Set up automatic exit on failure for critical parts
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"

echo "=============================================="
echo " Starting LeadFlow CRM locally (Without Docker) "
echo "=============================================="

# 1. Setup Backend
echo "--> Configuring backend..."
cd "$ROOT_DIR/backend"

# Create virtual environment if it doesn't exist
if [ ! -d ".venv" ]; then
  echo "    Creating virtual environment (.venv)..."
  python3 -m venv .venv
fi

# Activate virtualenv and install dependencies
source .venv/bin/activate
echo "    Installing/verifying backend dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

# Start backend in the background
echo "    Starting backend on http://localhost:8000..."
uvicorn app.main:app --reload --port 8000 &
BACKEND_PID=$!

# 2. Setup Frontend
echo "--> Configuring frontend..."
cd "$ROOT_DIR/frontend"

# Install npm dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
  echo "    node_modules not found. Installing frontend dependencies..."
  npm install
fi

# Start frontend in the background
echo "    Starting frontend on http://localhost:5173..."
npm run dev &
FRONTEND_PID=$!

# Cleanup function to kill processes when exiting
cleanup() {
  echo ""
  echo "=============================================="
  echo " Stopping development servers..."
  echo "=============================================="
  kill "$BACKEND_PID" 2>/dev/null || true
  kill "$FRONTEND_PID" 2>/dev/null || true
  exit 0
}

# Trap SIGINT (Ctrl+C) and SIGTERM
trap cleanup SIGINT SIGTERM

echo ""
echo "🔥 Setup complete!"
echo "👉 Backend API running at: http://localhost:8000"
echo "👉 Frontend App running at: http://localhost:5173"
echo "👉 Editing any files in backend/ or frontend/ will trigger instant reload!"
echo "Press Ctrl+C to stop both servers."
echo ""

# Keep running to wait for servers to close
wait
