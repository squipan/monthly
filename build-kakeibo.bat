@echo off
title Build D ^& S Kakeibo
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

echo Checking types and building production bundle...
call npm run typecheck
if errorlevel 1 (
  echo Typecheck failed.
  pause
  exit /b 1
)

call npm run build
if errorlevel 1 (
  echo Build failed.
  pause
  exit /b 1
)

echo.
echo Build complete! Output is in the dist folder.
pause
