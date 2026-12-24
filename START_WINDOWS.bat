@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 goto fallback
start "Ebook Studio local server" py -3 server.py
goto open
:fallback
where python >nul 2>nul
if errorlevel 1 goto missing
start "Ebook Studio local server" python server.py
:open
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:8765/
exit /b
:missing
echo Install Python 3 from python.org, then run this file again.
pause
