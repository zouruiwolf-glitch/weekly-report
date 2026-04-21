@echo off
chcp 65001 >nul
echo 正在启动周报工具...
echo.
echo 请稍候，系统正在准备...
echo.

:: 切换到脚本所在目录
cd /d "%~dp0"
echo 工作目录: %cd%
echo.

:: 检查 dist 目录是否存在
if not exist "dist\" (
    echo 错误：找不到 dist 目录
    echo 请确保 dist 文件夹与启动脚本在同一目录
    pause
    exit /b 1
)

:: 检查是否安装了 Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo 错误：未检测到 Node.js 环境
    echo 请先安装 Node.js：https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js 版本:
node --version
echo.

:: 检查 serve 是否可用
echo 正在检查 serve 模块...
npx serve --version >nul 2>&1
if errorlevel 1 (
    echo 正在安装 serve 模块...
    npm install -g serve
    if errorlevel 1 (
        echo 错误：安装 serve 失败
        pause
        exit /b 1
    )
)

:: 启动静态服务器
echo.
echo 正在启动服务...
echo 请访问: http://localhost:8080
echo.
start http://localhost:8080
npx serve dist -p 8080 --cors

pause
