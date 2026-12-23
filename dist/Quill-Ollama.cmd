@echo off
setlocal
title Quill - Local writing setup
where ollama >nul 2>&1
if errorlevel 1 (
 echo Install Ollama for Windows, then reopen this file.
 start "" "https://ollama.com/download/windows"
 pause
 exit /b 1
)
echo Quit Ollama from the system tray before continuing.
echo This starts a local server for Quill in this window only.
echo Allowing Quill means the site can call your local Ollama API.
pause
powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort 11434 -ErrorAction SilentlyContinue) {exit 1} else {exit 0}"
if errorlevel 1 (
 echo Ollama is still running. Quit it, then reopen this file.
 pause
 exit /b 1
)
set "OLLAMA_HOST=127.0.0.1:11434"
set "OLLAMA_ORIGINS=https://quill-book-studio.vercel.app"
set "OLLAMA_NO_CLOUD=1"
start "Quill - Keep open while writing" ollama serve
timeout /t 5 /nobreak >nul
ollama list
choice /m "Download or update Qwen 2.5 7B (about 4.7 GB)"
if not errorlevel 2 ollama pull qwen2.5:7b
start "" "https://quill-book-studio.vercel.app/studio.html?ollama=1"
pause
