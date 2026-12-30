@echo off
cd /d "%~dp0"
set "MPLCONFIGDIR=%CD%\.mpl"
".venv\Scripts\python.exe" backend\gallery.py
if errorlevel 1 (
  pause
  exit /b 1
)
