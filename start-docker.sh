#!/usr/bin/env bash

# Set up automatic exit on failure for critical parts
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"

echo "=============================================="
echo " Starting LeadFlow CRM with Docker "
echo "=============================================="

cd "$ROOT_DIR"

# Check if Docker is running
if ! docker info >/dev/null 2>&1; then
  echo "❌ Error: Docker is not running. Please start the Docker daemon and try again."
  exit 1
fi

echo "--> Building and starting containers in detached mode..."
docker compose up --build -d

# Print status and URLs
echo ""
echo "🔥 Setup complete!"
echo "👉 Backend API running at: http://localhost:8000"
echo "👉 Frontend App running at: http://localhost:5173"
echo "👉 Database running at: localhost:5432"
echo "👉 Editing any files in backend/ or frontend/ will trigger instant reload!"
echo ""
echo "=============================================="
echo " Showing live logs (Press Ctrl+C to stop viewing logs, containers will keep running)"
echo " To stop the containers entirely, run: docker compose down"
echo "=============================================="
echo ""

docker compose logs -f
