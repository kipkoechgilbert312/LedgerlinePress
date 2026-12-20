#!/bin/sh
# Production startup for cPanel / Passenger / generic Node hosts.
set -eu
cd "$(dirname "$0")"

export NODE_ENV="${NODE_ENV:-production}"

# Fail if critical env is missing (persistent DB required)
node scripts/require-production-env.mjs

# Apply pending migrations
npm run db:migrate

# Prefer built output
if [ ! -d dist ] && [ ! -d .output ]; then
  echo "[startup] Building..."
  npm run build
fi

exec node scripts/start-production.mjs
