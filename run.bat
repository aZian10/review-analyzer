@echo off
REM Review Analyzer - Windows Batch Launcher
REM Works with both `python` and `py` (Python Launcher)

cd /d "%~dp0"

REM Try to use the virtual environment first
if exist ".venv\Scripts\python.exe" (
    echo [✓] Using virtual environment
    .venv\Scripts\python.exe backend\main.py
    goto :end
)

REM Check if `python` works (not the Microsoft Store stub)
python --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [✓] Using python from PATH
    python backend\main.py
    goto :end
)

REM Fallback to `py` (Python Launcher for Windows)
py --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [✓] Using py (Python Launcher)
    py backend\main.py
    goto :end
)

echo [✗] Python not found. Install Python from https://python.org
exit /b 1

:end
pause
