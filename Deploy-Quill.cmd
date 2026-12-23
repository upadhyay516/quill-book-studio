@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24 LTS from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
call npm ci || goto failed
call npm test || goto failed
call npm run build || goto failed
call npx --yes vercel@69.8.0 whoami --non-interactive
if errorlevel 1 call npx --yes vercel@69.8.0 login
if errorlevel 1 goto failed
call npx --yes vercel@69.8.0 deploy --prod
if errorlevel 1 goto failed
echo Deployment complete. See README.md for account and AI configuration.
pause
exit /b 0
:failed
echo Deployment stopped. Check the error above.
pause
exit /b 1
