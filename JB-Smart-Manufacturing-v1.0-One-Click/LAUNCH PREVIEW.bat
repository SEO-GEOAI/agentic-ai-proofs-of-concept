@echo off
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (set "PY=py -3") else (set "PY=python")
%PY% --version >nul 2>&1
if errorlevel 1 (
 echo Python 3 is required. Install Python from python.org and try again.
 pause
 exit /b 1
)
start "JB Local Preview Server" %PY% -m http.server 3000 --bind 127.0.0.1 --directory app
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:3000/"
