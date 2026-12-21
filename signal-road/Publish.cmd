@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
where node.exe >nul 2>nul || goto neednode
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)" || goto neednode
where gh.exe >nul 2>nul || goto needgh
echo 即将为 GitHub 上的《信号之路》启用或检查 Pages。
echo 试玩网页及其中的游戏内容将可供公众访问。仓库可见性不变。
echo 不会上传本机文件、账号、存档或密码。取消可直接关闭本窗口。
choice /C YN /N /M "Publish the game to GitHub Pages? [Y/N] "
if not "%ERRORLEVEL%"=="1" goto finished
node "%~dp0publish.cjs"
if errorlevel 1 goto finished
if exist "%~dp0URL.txt" start "" notepad.exe "%~dp0URL.txt"
goto finished
:neednode
echo 请先安装 Node.js 24 LTS 或更新版本 https://nodejs.org/
goto finished
:needgh
echo 请先安装 GitHub CLI https://cli.github.com/
:finished
pause
endlocal
