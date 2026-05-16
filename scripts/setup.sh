#!/usr/bin/env bash
# One-command setup for the MCP server example
#
# This script:
#   1. Verifies prerequisites (Docker, Node.js)
#   2. Copies .env.example to .env if missing
#   3. Starts PostgreSQL via Docker Compose
#   4. Installs npm dependencies
#   5. Runs Prisma migrations and seeds the database
#   6. Builds the TypeScript project
#
# Usage:  bash scripts/setup.sh

set -euo pipefail

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()  { echo -e "${GREEN}==>${NC} $1"; }
warn() { echo -e "${YELLOW}!!!${NC} $1"; }
fail() { echo -e "${RED}✗${NC} $1" >&2; exit 1; }

# 1. Check prerequisites
log "Checking prerequisites..."
command -v docker >/dev/null 2>&1 || fail "Docker is not installed. Install from https://docs.docker.com/get-docker/"
command -v node   >/dev/null 2>&1 || fail "Node.js is not installed. Install Node.js 20+ from https://nodejs.org/"

NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
  fail "Node.js 20 or higher is required (found v$NODE_VERSION)"
fi

# 2. Setup environment file
if [ ! -f .env ]; then
  log "Creating .env from .env.example..."
  cp .env.example .env
else
  warn ".env already exists, skipping"
fi

# 3. Start PostgreSQL
log "Starting PostgreSQL via Docker Compose..."
docker compose up -d

log "Waiting for PostgreSQL to be ready..."
for i in {1..30}; do
  if docker compose exec -T postgres pg_isready -U mcp -d mcp_tasks >/dev/null 2>&1; then
    break
  fi
  sleep 1
  [ "$i" -eq 30 ] && fail "PostgreSQL did not become ready in time"
done

# 4. Install dependencies
log "Installing npm dependencies..."
npm install

# 5. Database migration + seed
log "Applying database schema..."
npx prisma db push --skip-generate

log "Seeding the database..."
npm run db:seed

# 6. Build
log "Building TypeScript..."
npm run build

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "Next steps:"
echo "  • Run the MCP Inspector:   npm run inspector"
echo "  • Or connect to Claude Desktop (see docs/claude-desktop-setup.md)"
echo ""
