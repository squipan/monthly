@echo off
title Kakeibo — iPhone Preview (Local Live Reload)
cd /d "%~dp0"

if not exist "node_modules" (
  echo Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo Failed to install dependencies.
    pause
    exit /b 1
  )
)

echo Opening iPhone-sized preview window (live reload)...
start "" /min cmd /c timeout /t 2 /nobreak ^>nul ^& call "%~dp0preview-phone-live.bat" http://localhost:5173/monthly/

call npm run dev
pause
