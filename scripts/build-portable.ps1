param(
    [string]$OutDir = (Join-Path (Split-Path -Parent $PSScriptRoot) 'dist\Ghim-Windows-x64'),
    [string]$ZipPath = (Join-Path (Split-Path -Parent $PSScriptRoot) 'dist\Ghim-Windows-x64.zip')
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$csc = Get-ChildItem 'C:\Windows\Microsoft.NET\Framework64\v4*\csc.exe' -ErrorAction Stop | Select-Object -Last 1 -ExpandProperty FullName
$nodeExe = (Get-Command node -ErrorAction Stop).Source

Write-Output "Repo:    $repoRoot"
Write-Output "OutDir:  $OutDir"
Write-Output "ZipPath: $ZipPath"
Write-Output "Node:    $nodeExe"
Write-Output "CSC:     $csc"

if (Test-Path -LiteralPath $OutDir) { Remove-Item -Recurse -Force -LiteralPath $OutDir }
if (Test-Path -LiteralPath $ZipPath) { Remove-Item -Force -LiteralPath $ZipPath }
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $OutDir 'runtime') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $OutDir 'app') | Out-Null

# 1. Ensure Ghim.ico exists (use committed icons\Ghim.ico or generate)
$icoPath = Join-Path $repoRoot 'icons\Ghim.ico'
if (-not (Test-Path -LiteralPath $icoPath)) {
    New-Item -ItemType Directory -Force -Path (Join-Path $repoRoot 'icons') | Out-Null
    Push-Location $repoRoot
    & $nodeExe (Join-Path $repoRoot 'launcher\make-icon.mjs') $icoPath (Join-Path $repoRoot 'icons\ghim-icon.png')
    if ($LASTEXITCODE -ne 0) { throw 'Icon generation failed' }
    Pop-Location
}

# 2. Compile native Ghim.exe GUI launcher with Ghim.ico
$exeOut = Join-Path $OutDir 'Ghim.exe'
& $csc /nologo /target:winexe /optimize+ /platform:x64 `
    /win32icon:$icoPath `
    /reference:System.Windows.Forms.dll `
    /reference:System.Drawing.dll `
    /out:$exeOut `
    (Join-Path $repoRoot 'launcher\GhimLauncher.cs')
if ($LASTEXITCODE -ne 0) { throw 'C# compilation failed' }

# 3. Bundle portable Node.js 24 x64 runtime
Copy-Item -LiteralPath $nodeExe -Destination (Join-Path $OutDir 'runtime\node.exe') -Force

# 4. Copy runtime app files only (clean, zero tests/evals/git)
$appFiles = @(
    'package.json',
    'package-lock.json',
    'server.mjs',
    'privacy.mjs',
    'desktop.mjs',
    'extract.mjs',
    'word-pages.ps1',
    'tables.mjs',
    'regions.mjs',
    'retrieval.mjs',
    'clarification.mjs',
    'index.html',
    'style.css',
    'client.js',
    'sample.pdf',
    'doi-chieu.html',
    'README.md'
)
$appDir = Join-Path $OutDir 'app'
foreach ($f in $appFiles) {
    Copy-Item -LiteralPath (Join-Path $repoRoot $f) -Destination (Join-Path $appDir $f) -Force
}
Copy-Item -Recurse -Force -LiteralPath (Join-Path $repoRoot 'fonts') -Destination (Join-Path $appDir 'fonts')
Copy-Item -Recurse -Force -LiteralPath (Join-Path $repoRoot 'icons') -Destination (Join-Path $appDir 'icons')

# 5. Copy production node_modules (exclude devDependencies pdf-lib / @pdf-lib)
$srcNm = Join-Path $repoRoot 'node_modules'
$dstNm = Join-Path $appDir 'node_modules'
if (-not (Test-Path -LiteralPath $srcNm)) {
    throw "node_modules not found at $srcNm. Run npm ci first."
}
$robocopyArgs = @($srcNm, $dstNm, '/E', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/XD', 'pdf-lib', '@pdf-lib', '.cache')
& robocopy @robocopyArgs | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed with exit code $LASTEXITCODE" }

# 6. Copy 1-click AI installer & quick guide
Copy-Item -LiteralPath (Join-Path $repoRoot 'launcher\Cai-AI-Qwen.cmd') -Destination (Join-Path $OutDir 'Cai-AI-Qwen.cmd') -Force
Copy-Item -LiteralPath (Join-Path $repoRoot 'launcher\Mo-Ghim-2B.cmd') -Destination (Join-Path $OutDir 'Mo-Ghim-2B.cmd') -Force

$quickGuide = @'
========================================================================
GHIM - TRO LY TAI LIEU CUC BO (PHIEN BAN CHAY TRUC TIEP WINDOWS x64)
========================================================================

1. MO UNG DUNG NGAY (KHONG CAN CAI NODE.JS, KHONG CAN CAI THU VIEN)
   - Giai nen thu muc nay ra mot vi tri bat ky (vi du D:\Ghim-Windows-x64).
   - Nhap dup tep: Ghim.exe
   - Ung dung se tu mo cua so desktop rieng (hoac trinh duyet) tai:
       http://127.0.0.1:3187
   - Khong can nhap ma mo khoa. Bieu tuong Ghim nam o goc khay he thong
     (Taskbar/System Tray) - bam chuot phai de "Mo Ghim" hoac "Thoat Ghim".

2. KICH HOAT AI TRA LOI TU DONG (CHI LAM 1 LAN DUY NHAT)
   - Ung dung doc tai lieu, tim kiem va trich doan nguon chay ngay khong can mang.
   - De AI Qwen3.5 4B tu viet cau tra loi kem dan trang [trang N] va OCR anh scan:
     Nhap dup tep: Cai-AI-Qwen.cmd
     (Lenh se tu cai Ollama neu may chua co va tai mo hinh qwen3.5:4b ~3-4 GB).
   - De thu ban 2B, chon Thoat Ghim o khay he thong roi mo Mo-Ghim-2B.cmd.
   - Tra nhanh tim nguon ma khong can hoi AI. Tep scan van can OCR truoc.
   - Mo lai Ghim.exe de vao thu vien neu phien het han. Khong nhap ma.
   - Sau khi tai du model, co the dung khi ngat Internet.

3. LUU TRU & BAO MAT
   - Thu vien cua ban luu cuc bo tai: %LOCALAPPDATA%\DocViet\docs.sqlite
   - Ten tep va noi dung trich xuat duoc ma hoa bang Windows DPAPI theo tai khoan
     Windows dang dang nhap. Nguoi dung cung tai khoan Windows co the mo thu vien.
========================================================================
'@
[System.IO.File]::WriteAllText((Join-Path $OutDir 'HUONG-DAN-NHANH.txt'), $quickGuide, [System.Text.UTF8Encoding]::new($false))

# 7. Package single downloadable ZIP
$zipParent = Split-Path -Parent $ZipPath
if (-not (Test-Path -LiteralPath $zipParent)) { New-Item -ItemType Directory -Force -Path $zipParent | Out-Null }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::CreateFromDirectory($OutDir, $ZipPath, [System.IO.Compression.CompressionLevel]::Optimal, $true)

$zipMB = [math]::Round((Get-Item -LiteralPath $ZipPath).Length / 1MB, 2)
$exeKB = [math]::Round((Get-Item -LiteralPath (Join-Path $OutDir 'Ghim.exe')).Length / 1KB, 1)
Write-Output "BUILD_SUCCESS: Ghim.exe ($exeKB KB), Zip ($zipMB MB) -> $ZipPath"
