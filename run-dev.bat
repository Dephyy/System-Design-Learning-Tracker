@echo off
setlocal EnableExtensions
cd /d "%~dp0"

where npm >nul 2>&1
if errorlevel 1 (
  echo [ERROR] npm not found. Install Node.js LTS and ensure it is on your PATH.
  pause
  exit /b 1
)

if not exist "backend\venv\Scripts\python.exe" (
  echo [ERROR] Virtualenv not found: backend\venv
  echo Create it with:  cd backend ^&^& python -m venv venv
  pause
  exit /b 1
)

if not exist "frontend\node_modules\" (
  echo [ERROR] Frontend dependencies missing.
  echo Install with:  cd frontend ^&^& npm install
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Installing root dev runner ^(concurrently^)...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed at project root.
    pause
    exit /b 1
  )
)

echo.
echo Starting Django + Vite in THIS window ^(Ctrl+C stops both^).
echo   API:  http://127.0.0.1:8000/api/
echo   App:  http://127.0.0.1:5173/
echo.
echo Opening the app in your browser after a short delay...
echo.

REM Open the app after servers bind (no nested start/quote escaping — avoids "Windows cannot find \\").
start /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 7; Start-Process 'http://127.0.0.1:5173/'"

call npm run dev
set "EXITCODE=%ERRORLEVEL%"
echo.
if not "%EXITCODE%"=="0" echo Process exited with code %EXITCODE%.
exit /b %EXITCODE%
