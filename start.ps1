Write-Host "🚀 Starting Decentralized Gig Identity Platform..." -ForegroundColor Green

# Lock the root directory to wherever this script is saved
$rootDir = $PSScriptRoot

# 1. Start the FastAPI Backend
Write-Host "⚙️ Booting FastAPI Backend (Port 8000)..." -ForegroundColor Cyan
$backendCmd = "cd '$rootDir\backend'; uvicorn app.main:app --reload --port 8000"
Start-Process powershell -ArgumentList "-NoExit", "-WindowStyle Normal", "-Command", $backendCmd

# 2. Start the Next.js Frontend
Write-Host "🖥️ Booting Next.js Frontend (Port 3000)..." -ForegroundColor Cyan
$frontendCmd = "cd '$rootDir\frontend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-WindowStyle Normal", "-Command", $frontendCmd

Write-Host "✅ Both services are starting in separate windows!" -ForegroundColor Green