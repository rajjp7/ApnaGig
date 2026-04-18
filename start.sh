#!/bin/bash

echo "🚀 Starting Decentralized Gig Identity Platform..."

# Define a cleanup function to kill both background processes if you press Ctrl+C
cleanup() {
    echo ""
    echo "🛑 Stopping services gracefully..."
    kill $BACKEND_PID
    kill $FRONTEND_PID
    exit 0
}

# Trap the Ctrl+C signal and route it to the cleanup function
trap cleanup SIGINT

# 1. Start the FastAPI Backend
echo "⚙️ Starting FastAPI Backend (Port 8000)..."
cd backend
# Note: If you use a virtual environment, uncomment the line below:
# source venv/bin/activate 
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# 2. Start the Next.js Frontend
echo "🖥️ Starting Next.js Frontend (Port 3000)..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "✅ Both services are booting up! Press Ctrl+C to stop both."

# Keep the script running to hold the terminal open
wait $FRONTEND_PID $BACKEND_PID