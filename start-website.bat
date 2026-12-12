@echo off
setlocal
cd /d "%~dp0"

where py >nul 2>nul
if %errorlevel%==0 (
    set "PYTHON=py"
) else (
    where python >nul 2>nul
    if %errorlevel%==0 (
        set "PYTHON=python"
    ) else (
        echo Python 3 was not found.
        echo Install it from https://www.python.org/downloads/
        echo Select "Add Python to PATH" during installation.
        pause
        exit /b 1
    )
)

echo Starting the Haripriya demo website...
start "" http://localhost:8000
%PYTHON% -m http.server 8000 --directory "haripriya-demo-website"
pause
