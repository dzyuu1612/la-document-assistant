@echo off
chcp 65001 >nul
echo ============================================================
echo   GHIM - CAI DAT MO HINH AI CUC BO (QWEN3.5 4B)
echo ============================================================
echo.
where ollama >nul 2>&1
if errorlevel 1 (
 echo [1/2] May chua co Ollama. Dang thu cai Ollama bang winget...
 winget install -e --id Ollama.Ollama --accept-package-agreements --accept-source-agreements
 if errorlevel 1 (
  echo.
  echo Khong tu cai duoc qua winget. Dang mo trang tai Ollama chinh thuc...
  start "" https://ollama.com/download/windows
  echo Sau khi cai Ollama xong, hay mo lai tep Cai-AI-Qwen.cmd nay.
  pause
  exit /b 1
 )
 echo Da cai Ollama. Hay dong cua so nay va chay lai Cai-AI-Qwen.cmd de cap nhat PATH.
 pause
 exit /b 0
)

echo [2/2] Dang tai mo hinh Qwen3.5 4B (~3-4 GB, chi tai 1 lan duy nhat)...
echo.
ollama pull qwen3.5:4b
if errorlevel 1 (
 echo.
 echo Tai mo hinh chua thanh cong. Hay kiem tra ket noi mang hoac mo ung dung Ollama truoc roi thu lai.
 pause
 exit /b 1
)

echo.
echo ============================================================
echo   HOAN TAT! Ban co the mo Ghim.exe va dung AI ngoai tuyen.
echo ============================================================
pause
