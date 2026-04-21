# 贡献指南

感谢您考虑为 AI 政务周报系统做出贡献！

## 如何贡献

### 报告问题

如果您发现了 bug 或有功能建议，请：

1. 检查 [Issues](../../issues) 中是否已有相关问题
2. 如果没有，创建新的 Issue，包含：
   - 清晰的标题和描述
   - 复现步骤（如果是 bug）
   - 期望行为和实际行为
   - 截图（如适用）
   - 环境信息（操作系统、浏览器版本等）

### 提交代码

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

### 代码规范

- 使用 TypeScript 编写代码
- 遵循 ESLint 配置
- 为新功能编写测试
- 更新相关文档

### 提交信息规范

使用清晰的提交信息：

- `feat: 添加新功能`
- `fix: 修复 bug`
- `docs: 文档更新`
- `style: 代码格式调整`
- `refactor: 代码重构`
- `test: 测试相关`
- `chore: 构建/工具相关`

## 开发环境设置

### 前置要求

- Node.js 18+
- npm 或 bun
- Rust 1.70+ (用于 Tauri 桌面应用，可选)

### 安装依赖

```bash
npm install
# 或使用 bun（推荐）
bun install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

### 运行测试

```bash
npm run test
```

### 构建生产版本

Web 版本：
```bash
npm run build
```

桌面版本（需要 Rust 环境）：
```bash
npm run tauri build
```

## 项目结构

```
.
├── docs/              # 项目文档
│   ├── user-guide.md      # 用户指南
│   ├── deployment-guide.md # 部署指南
│   ├── prd/               # 产品需求文档
│   └── technical/         # 技术文档
├── scripts/          # 脚本文件
├── src/              # React 源代码
│   ├── components/       # 组件
│   ├── pages/           # 页面
│   ├── hooks/           # React Hooks
│   └── lib/             # 工具函数
├── src-tauri/        # Tauri 后端
├── tests/            # 测试文件
├── public/           # 公共资源
└── dist/             # 构建输出
```

## 许可证

通过提交代码，您同意您的代码将采用 MIT 许可证。

## 联系方式

如有问题，请通过 GitHub Issues 联系我们。