# AI 政务周报系统 - 部署指南

## 系统要求

### 开发环境
- Node.js 18+
- Rust 1.70+（用于 Tauri 打包）
- npm 或 bun

### 目标平台
- **Windows**: Windows 10/11
- **macOS**: macOS 11+
- **Linux**: Ubuntu 20.04+, 麒麟 OS, 统信 UOS 等

---

## 部署方式

### 方式一：Web 部署（推荐）

最简单的部署方式，用户通过浏览器访问。

#### 构建步骤

```bash
# 1. 安装依赖
npm install

# 2. 构建生产版本
npm run build

# 3. 构建产物位于 dist/ 目录
```

#### 部署到 Web 服务器

将 `dist/` 目录部署到任何静态文件服务器：

**Nginx 配置示例：**
```nginx
server {
    listen 80;
    server_name weekly-report.example.com;
    root /path/to/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Apache 配置示例：**
```apache
<VirtualHost *:80>
    ServerName weekly-report.example.com
    DocumentRoot /path/to/dist
    
    <Directory /path/to/dist>
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

---

### 方式二：桌面应用（Tauri）

打包成独立的桌面应用程序，无需浏览器即可运行。

#### 环境准备

**1. 安装 Rust**
```bash
# Linux/macOS
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Windows
# 下载安装程序：https://rustup.rs/
```

**2. 安装系统依赖（Linux）**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install libwebkit2gtk-4.0-dev \
    build-essential \
    curl \
    wget \
    libssl-dev \
    libgtk-3-dev \
    libayatana-appindicator3-dev \
    librsvg2-dev

# 麒麟 OS / 统信 UOS
sudo apt install libwebkit2gtk-4.0-dev \
    build-essential \
    curl \
    libssl-dev \
    libgtk-3-dev \
    librsvg2-dev
```

#### 构建桌面应用

```bash
# 1. 安装依赖
npm install

# 2. 构建 Tauri 应用
npm run tauri build
```

构建产物位置：
- **Windows**: `src-tauri/target/release/周报工具.exe`
- **macOS**: `src-tauri/target/release/bundle/macos/周报工具.app`
- **Linux**: `src-tauri/target/release/周报工具` (可执行文件)

---

### 方式三：国产麒麟电脑部署

#### 方案 A：Web 部署（推荐）

在麒麟电脑上部署 Web 服务器，用户通过浏览器访问。

**优点：**
- 无需安装任何软件
- 支持所有浏览器
- 自动更新

**部署步骤：**
1. 在麒麟电脑上安装 Nginx
   ```bash
   sudo apt install nginx
   ```
2. 将构建好的 `dist/` 目录复制到 `/var/www/html/`
3. 配置 Nginx（参考方式一）
4. 访问 `http://localhost` 即可使用

#### 方案 B：桌面应用

打包成 Linux 桌面应用，双击运行。

**在麒麟电脑上构建：**

```bash
# 1. 安装 Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env

# 2. 安装系统依赖
sudo apt update
sudo apt install libwebkit2gtk-4.0-dev build-essential curl libssl-dev libgtk-3-dev librsvg2-dev

# 3. 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 4. 克隆项目并构建
git clone <项目地址>
cd weekly-report-ui
npm install
npm run tauri build

# 5. 构建产物
# src-tauri/target/release/周报工具
```

**分发方式：**
- 将 `src-tauri/target/release/周报工具` 可执行文件复制到目标电脑
- 双击即可运行（可能需要赋予执行权限：`chmod +x 周报工具`）

---

## 免安装运行方案

### 方案一：绿色版 Web 应用（推荐）

**适用场景**：内网环境，多台电脑使用

**发布包文件结构：**
```
release/
├── dist/                      # 应用静态文件（必需）
├── start-windows.bat          # Windows 启动脚本
├── start-macos.command        # macOS 历史脚本，仅显示废弃提示
├── start-kylin.sh             # 麒麟系统启动脚本
├── README.md                  # 项目说明
├── USER_GUIDE.md              # 用户使用手册
├── DEPLOYMENT_GUIDE.md        # 部署指南
├── PRD_V2.1.md                # 产品需求文档
└── KYLIN_INSTALL.md           # 麒麟系统安装说明
```

**快速启动步骤：**

**Windows 用户：**
1. 解压 release_v2.2.zip
2. 双击 `start-windows.bat`
3. 自动打开浏览器访问 http://localhost:8080

**macOS 用户：**
1. 从 GitHub Releases 下载 `weekly-report-v2.5.2-macos-universal.dmg`（正式发布优先下载 DMG）
2. 双击 DMG，将“周报工具”拖入“应用程序”文件夹
3. 从“应用程序”打开客户端；不需要 Node.js 或 npx

详细说明见 [macOS 客户端安装说明](./macos-install.md)。`start-macos.command` 仅保留作历史兼容提示，已不再启动客户端。

正式发布的 notarization/stapling 只作用于 DMG；`.app.zip` 仅供高级用户或备用分发，不能替代 DMG 的 Gatekeeper 验证。

**麒麟系统用户：**
1. 解压 release_v2.2.zip
2. 终端执行：
   ```bash
   chmod +x start-kylin.sh
   ./start-kylin.sh
   ```
3. 自动打开浏览器访问 http://localhost:8080

### 方案二：绿色版桌面应用

**适用场景**：单机使用，无网络环境

**步骤：**
1. 在一台电脑上构建 Tauri 应用
2. 将以下文件复制到 U 盘或目标电脑：
   ```
   周报工具（可执行文件）
   ```
3. 在目标电脑上双击运行

**注意：**
- 麒麟 OS 可能需要安装运行库：`sudo apt install libwebkit2gtk-4.0-dev`
- 如果提示缺少依赖，可以使用 `ldd 周报工具` 查看缺少的库

---

## 常见问题

### Q1: 麒麟电脑上浏览器兼容性问题？

**解决方案：**
- 推荐使用系统自带的浏览器（如奇安信、360安全浏览器国产版）
- 或安装 Chrome/Firefox 国产版
- 确保浏览器支持 ES6+ 和 WebGL

### Q2: Tauri 应用无法启动？

**可能原因：**
1. 缺少系统库
   ```bash
   # 安装依赖
   sudo apt install libwebkit2gtk-4.0-dev libgtk-3-dev
   ```
2. 权限问题
   ```bash
   # 赋予执行权限
   chmod +x 周报工具
   ```

### Q3: 如何更新系统？

**Web 部署：**
- 重新构建并替换 `dist/` 目录文件
- 用户刷新浏览器即可使用新版本

**桌面应用：**
- 重新构建并分发新版本
- 替换旧的可执行文件

### Q4: 数据如何备份？

**Web 版本：**
- 数据保存在浏览器 localStorage
- 建议定期导出周报文件备份

**桌面应用：**
- 数据保存在应用内部存储
- 可以通过导出功能备份

---

## 推荐部署方案

### 场景一：单机使用
**推荐**：Web 部署 + 本地 Nginx
- 在麒麟电脑上安装 Nginx
- 部署本系统
- 浏览器访问 `http://localhost`

### 场景二：局域网多台电脑使用
**推荐**：Web 部署 + 内网服务器
- 在一台服务器上部署 Nginx + 本系统
- 其他电脑通过内网 IP 访问
- 无需在每台电脑上安装

### 场景三：无网络环境单机使用
**推荐**：Tauri 桌面应用
- 构建 Linux 桌面应用
- 复制可执行文件到目标电脑
- 双击运行

---

## 技术支持

**开发单位**：龙岗区政数服务和数据管理局 · 数据管理科  
**系统版本**：v2.5.2
**更新日期**：2026-07-31
