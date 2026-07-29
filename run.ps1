# Review Analyzer - Windows PowerShell Launcher
# Works with both `python` and `py` (Python Launcher)

Set-Location $PSScriptRoot

# Try virtual environment first
if (Test-Path ".venv\Scripts\python.exe") {
    Write-Host "[✓] Using virtual environment" -ForegroundColor Green
    & ".venv\Scripts\python.exe" backend\main.py
    exit
}

# Try `python`
try {
    $ver = python --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[✓] Using python from PATH" -ForegroundColor Green
        python backend\main.py
        exit
    }
} catch {}

# Fallback to `py` (Python Launcher for Windows)
try {
    $ver = py --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[✓] Using py (Python Launcher)" -ForegroundColor Green
        py backend\main.py
        exit
    }
} catch {}

Write-Host "[✗] Python not found. Install Python from https://python.org" -ForegroundColor Red
exit 1
