@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
where node.exe >nul 2>nul || goto neednode
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)" || goto neednode
where gh.exe >nul 2>nul || goto needgh
echo 此操作仅将 Clumsy-ratio/- 改名为 Clumsy-ratio/signal-road。
echo 保留仓库可见性与提交历史，不会开启 Pages 或更改许可证。
choice /C YN /N /M "Rename repository to signal-road? [Y/N] "
if not "%ERRORLEVEL%"=="1" goto finished
node "%~dp0publish.cjs" --rename
goto finished
:neednode
echo 请先安装 Node.js 24 LTS 或更新版本 https://nodejs.org/
goto finished
:needgh
echo 请先安装 GitHub CLI https://cli.github.com/
:finished
pause
endlocal
