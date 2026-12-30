@echo off
cd /d "%~dp0"
echo GravityLab: http://127.0.0.1:8000/
echo Stop: Ctrl+C
".venv\Scripts\python.exe" -m uvicorn api:app --app-dir backend --host 127.0.0.1 --port 8000
if errorlevel 1 pause
