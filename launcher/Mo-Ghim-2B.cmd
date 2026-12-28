@echo off
setlocal
curl.exe -s --max-time 2 http://127.0.0.1:3187/status >nul 2>&1
if not errorlevel 1 (
 echo Hay chon Thoat Ghim o khay he thong roi mo lai tep nay.
 pause
 exit /b 1
)
if not defined OLLAMA_MODELS set "OLLAMA_MODELS=%USERPROFILE%\.ollama\models"
if not exist "%OLLAMA_MODELS%\manifests\registry.ollama.ai\library\qwen3.5\2b" (
 echo Can Ollama va Internet de tai model 2B. Chi tai neu duoc phep.
 choice /M "Tai Qwen3.5 2B"
 if errorlevel 2 exit /b 1
 ollama pull qwen3.5:2b
 if errorlevel 1 (
 echo Kiem tra Ollama va ket noi mang.
 pause
 exit /b 1
 )
)
set "DOC_MODEL=qwen3.5:2b"
start "" "%~dp0Ghim.exe"
