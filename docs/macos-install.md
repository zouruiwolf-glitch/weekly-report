# macOS 客户端安装说明

## 普通用户安装

1. 从 GitHub Releases 下载 `weekly-report-v2.5.2-macos-universal.dmg`（正式发布优先下载 DMG）。
2. 双击 DMG，将“周报工具”拖入“应用程序”文件夹。
3. 从“应用程序”打开“周报工具”。Apple Silicon 和 Intel Mac 使用同一个 Universal 客户端。

客户端是原生 Tauri 应用，不需要安装 Node.js、npm、Homebrew 或本地服务器。PNG 和 PDF 导出会写入当前用户的“下载”文件夹，同名文件会自动编号，不覆盖原文件。

## 未签名测试包

手动运行 GitHub Actions 或缺少 Apple 签名 secrets 时，只会生成文件名带有 `adhoc-unsigned` 的测试包。这类包不等同于正式发布，首次打开可能出现“无法验证开发者”或“应用已损坏”提示。

确认包来源可信后，可以在 Finder 中右键应用选择“打开”，再在系统提示中确认；也可以到“系统设置 -> 隐私与安全性”中允许本次打开。不要对来源不明的应用绕过 Gatekeeper。

## DMG 与 app.zip 的区别

正式发布只对 DMG 进行 notarization 和 stapling，因此普通用户应下载 DMG。`.app.zip` 是高级用户或备用分发格式，虽然其中的应用会签名，但本身不包含 stapled ticket，不能声称拥有与 DMG 相同的 Gatekeeper 离线验证效果。

## 正式发布要求

正式版本必须使用 Apple Developer `Developer ID Application` 证书签名、Hardened Runtime、Apple notarization 和 stapling。仓库 Actions secrets 至少需要：

- `APPLE_CERTIFICATE_P12_BASE64`
- `APPLE_CERTIFICATE_PASSWORD`
- `APPLE_SIGNING_IDENTITY`
- `APPLE_ID`
- `APPLE_TEAM_ID`
- `APPLE_APP_SPECIFIC_PASSWORD`

只有推送与当前版本完全一致的 `v2.5.2` 标签，并且上述 secrets 全部存在时，工作流才会创建 Draft Release。Windows 不能本机生成、签名、公证或验证 macOS `.app` / `.dmg`，这些步骤必须在 GitHub macOS runner 或真实 Mac 上完成。

## 开发者构建

在 macOS 上执行：

```bash
npm ci
npm run verify
npm run verify:desktop
npm run tauri:build:macos
npm run package:macos
```

产物位于 `releases/v2.5.2-macos-universal/`，包括 Universal `.app.zip`、`.dmg`、`SHA256SUMS.txt` 和构建元数据。`scripts/start-macos.command` 已废弃，不再需要 Node.js，也不会启动 `npx`。
