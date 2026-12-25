@echo off
cd /d "%~dp0"
if not exist node_modules\@primno\dpapi (
 call npm ci || (pause & exit /b 1)
)
curl.exe -fsS http://127.0.0.1:3187/status >nul 2>&1
if errorlevel 1 (
 start "Trang server" /min node server.mjs
 timeout /t 3 /nobreak >nul
)
curl.exe -fsS http://127.0.0.1:3187/status >nul 2>&1 || (echo Server not ready. Try again. & pause & exit /b 1)
node privacy.mjs || (pause & exit /b 1)
echo http://127.0.0.1:3187
start "" http://127.0.0.1:3187
pause
