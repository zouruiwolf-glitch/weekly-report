# 开发验证流程

这个项目按“普通人拿到就能用”的标准验证。任何功能迭代、导出逻辑、打包脚本、版本号、模板样式调整，都先跑完对应验证，再说完成。

## 一、每次提交前必跑

在 `app/weekly-report` 目录执行：

```bash
npm run verify
```

它会依次执行：

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
```

当前 `test:e2e` 会自动构建生产包、启动 `vite preview`，并用 Chromium 真机点击右侧预览区的 `导出 PNG` 和 `导出 PDF` 按钮，确认浏览器确实生成下载文件。

如果改动涉及 Tauri、桌面保存、下载目录、系统文件写入，再额外执行：

```bash
npm run verify:desktop
```

如果改动涉及 macOS 客户端、Tauri 配置或发布脚本，在 macOS runner/真实 Mac 上继续执行：

```bash
npm ci
npm run tauri:build:macos
npm run package:macos
```

应检查 `releases/v当前版本-macos-universal/` 中存在 `weekly-report-v当前版本-macos-universal.dmg`、`.app.zip` 和 `SHA256SUMS.txt`；打包脚本会验证 `arm64 + x86_64`、`Info.plist` 版本、最低 macOS 11.0 和 DMG 完整性。Windows 无法替代这些 macOS 专属检查。

## 二、按改动类型加测

导出相关改动必须确认：

- PNG 按钮触发真实下载，文件头是 PNG，文件体积不是空文件。
- PDF 按钮触发真实下载，文件头是 `%PDF-`，文件体积不是空文件。
- Tauri 桌面版保存到下载目录时，提示里包含实际路径。
- 中文标题、自然段首行缩进、动态栏目在预览和导出中一致。

版本和发布相关改动必须确认：

- `package.json`、`src-tauri/tauri.conf.json`、`src-tauri/Cargo.toml`、`src/lib/app-meta.ts` 版本一致。
- `npm run test` 里的版本一致性测试通过。
- `scripts/create-release-zip.ps1 -SkipBuild` 能压缩当前版本的 Windows 和麒麟/UOS 发布目录。

导入和模板相关改动必须确认：

- 至少用 `tests/fixtures` 里的样例文本做一次导入。
- 多级标题、动态栏目、百分比进度、普通正文不会串层级。
- 修改模板样式后，右侧预览区仍能导出 PNG/PDF。

## 三、发给别人前的发布检查

发包前按顺序执行：

```powershell
npm run verify
powershell -ExecutionPolicy Bypass -File scripts/create-release-zip.ps1 -SkipBuild
```

然后检查：

- Windows 用户优先发送 `v当前版本-desktop-portable.zip`。
- 麒麟/UOS 用户发送 `v当前版本-kylin-uos-portable.zip`，按里面 README 启动。
- 鸿蒙电脑目前先按浏览器兼容方案处理：优先试麒麟/UOS 浏览器便携版；不要承诺原生鸿蒙安装包，除非后续单独做适配验证。

## 四、完成标准

不能只看“页面提示成功”。稳定完成必须同时满足：

- 自动化命令通过。
- 关键用户路径手动或 E2E 有证据。
- 下载/保存类功能检查真实文件。
- 发布物版本号、文件名、说明文档一致。
- 如果有失败项，要么修复，要么在交付说明里明确风险和绕过方法。

macOS 正式发布还必须确认：只有完整签名公证 secrets + 匹配的 `v版本` 标签才创建 Draft Release；无 secrets 的手动构建必须标记为 unsigned/adhoc 测试包。
