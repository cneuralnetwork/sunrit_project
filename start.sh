#!/bin/bash
echo "Starting SunRIT Application..."

echo "Starting Backend (FastAPI on port 8000)..."
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

echo "Waiting for backend to start..."
sleep 3

echo "Starting Frontend (Vite on port 5173)..."
cd frontend/sunrit-frontend
npm run dev &
FRONTEND_PID=$!
cd ../..

echo "SunRIT is running!"
echo "Backend: http://localhost:8000"
echo "Frontend: http://localhost:5173"
echo ""
echo "Default login credentials:"
echo "  Admin: admin / admin123"
echo "  Manager: manager / manager123"
echo ""
echo "To stop: kill $BACKEND_PID $FRONTEND_PID"