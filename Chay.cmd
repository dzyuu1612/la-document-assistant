@echo off
cd /d "%~dp0"
if not exist node_modules\@primno\dpapi (
 call npm ci || (pause & exit /b 1)
)
node desktop.mjs --check
if errorlevel 1 (
 start "Ghim server" /min node server.mjs
 timeout /t 3 /nobreak >nul
)
for /f "delims=" %%i in ('node desktop.mjs') do (
 start "" "%%i"
 exit /b 0
)
echo Server not ready or identity check failed. Check port 3187.
pause
exit /b 1
