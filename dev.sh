#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=== Starting Backend (Spring Boot on :8080) ==="
cd "$SCRIPT_DIR/backend"
./gradlew bootRun &
BACKEND_PID=$!

echo "=== Starting Frontend (Vite dev server on :5173) ==="
cd "$SCRIPT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!

cleanup() {
  echo ""
  echo "Shutting down..."
  kill $BACKEND_PID 2>/dev/null
  kill $FRONTEND_PID 2>/dev/null
  wait
}

trap cleanup EXIT INT TERM

echo ""
echo "  Backend:  http://localhost:8080"
echo "  Frontend: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both."
echo ""

wait
