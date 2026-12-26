@echo off
title D ^& S Kakeibo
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

echo Starting D ^& S Kakeibo...
echo Opening http://localhost:5173/monthly/ in your browser...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5173/monthly/"

call npm run dev
pause
