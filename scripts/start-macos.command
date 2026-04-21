#!/bin/bash

echo "正在启动周报工具..."
echo ""
echo "请稍候，系统正在准备..."
echo ""

# 检查是否安装了 Node.js
if ! command -v node &> /dev/null; then
    echo "错误：未检测到 Node.js 环境"
    echo "请先安装 Node.js：https://nodejs.org/"
    read -p "按回车键退出..."
    exit 1
fi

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

# 启动静态服务器
echo "正在启动服务..."
open "http://localhost:8080"
npx serve dist -p 8080 --cors

read -p "按回车键退出..."
