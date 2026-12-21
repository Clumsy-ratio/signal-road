@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul || goto neednode
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)" || goto neednode
node server\server.cjs private
pause
exit /b
:neednode
echo Please install Node.js 24 LTS from https://nodejs.org/
pause
