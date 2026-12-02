@echo off
title LUMEA PARIS Full-Stack Store
cd /d "%~dp0"
echo Starting LUMEA PARIS Backend API (port 5000)...
start "LUMEA Backend" cmd /c "npm --prefix backend run start"
echo Starting LUMEA PARIS React Frontend (port 3000)...
start "LUMEA Frontend" cmd /c "npm --prefix frontend run dev"
timeout /t 3 /nobreak >nul
start http://localhost:3000/
exit
