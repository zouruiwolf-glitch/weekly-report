#!/bin/bash

# 周报工具 - 麒麟系统启动脚本
# 支持 x86_64 和 ARM64 架构

echo "=========================================="
echo "       周报工具 - 麒麟系统版"
echo "=========================================="
echo ""

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "工作目录: $SCRIPT_DIR"
echo ""

# 检查 dist 目录是否存在
if [ ! -d "dist" ]; then
    echo "错误：找不到 dist 目录"
    echo "请确保 dist 文件夹与启动脚本在同一目录"
    read -p "按回车键退出..."
    exit 1
fi

# 检查系统类型
echo "正在检测系统环境..."
ARCH=$(uname -m)
OS=$(uname -s)
echo "系统架构: $ARCH"
echo "操作系统: $OS"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "警告：未检测到 Node.js 环境"
    echo ""
    echo "正在尝试使用系统自带方式启动..."
    echo ""
    
    # 检查是否有 Python3（麒麟系统通常预装）
    if command -v python3 &> /dev/null; then
        echo "使用 Python3 启动本地服务器..."
        echo ""
        
        # 检测可用浏览器
        BROWSER=""
        if command -v firefox &> /dev/null; then
            BROWSER="firefox"
        elif command -v chromium-browser &> /dev/null; then
            BROWSER="chromium-browser"
        elif command -v google-chrome &> /dev/null; then
            BROWSER="google-chrome"
        elif [ -f "/usr/bin/kylin-browser" ]; then
            BROWSER="kylin-browser"
        elif [ -f "/usr/bin/360se" ]; then
            BROWSER="360se"
        fi
        
        if [ -n "$BROWSER" ]; then
            echo "检测到浏览器: $BROWSER"
            echo "正在启动服务并打开浏览器..."
            sleep 2
            $BROWSER "http://localhost:8080" &
        else
            echo "未检测到支持的浏览器，请手动打开: http://localhost:8080"
        fi
        
        # 使用 Python3 启动 HTTP 服务器
        cd "$SCRIPT_DIR/dist"
        python3 -m http.server 8080
        
    else
        echo "错误：系统缺少 Node.js 和 Python3"
        echo ""
        echo "请安装 Node.js："
        echo "  1. 打开终端"
        echo "  2. 执行: sudo apt-get install nodejs npm"
        echo ""
        read -p "按回车键退出..."
        exit 1
    fi
else
    # Node.js 可用，使用 npx serve
    NODE_VERSION=$(node --version)
    echo "Node.js 版本: $NODE_VERSION"
    echo ""
    
    # 检测可用浏览器
    BROWSER=""
    if command -v firefox &> /dev/null; then
        BROWSER="firefox"
    elif command -v chromium-browser &> /dev/null; then
        BROWSER="chromium-browser"
    elif command -v google-chrome &> /dev/null; then
        BROWSER="google-chrome"
    elif [ -f "/usr/bin/kylin-browser" ]; then
        BROWSER="kylin-browser"
    elif [ -f "/usr/bin/360se" ]; then
        BROWSER="360se"
    fi
    
    if [ -n "$BROWSER" ]; then
        echo "检测到浏览器: $BROWSER"
        echo "正在启动服务并打开浏览器..."
        sleep 2
        $BROWSER "http://localhost:8080" &
    else
        echo "未检测到支持的浏览器，请手动打开: http://localhost:8080"
    fi
    
    echo ""
    npx serve dist -p 8080 --cors
fi
