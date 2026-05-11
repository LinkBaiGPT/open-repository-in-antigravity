# Open In Antigravity

Open In Antigravity 是一个 VS Code 兼容扩展，可在资源管理器右键菜单中用 Antigravity 打开选中项所属项目根目录。

## 功能

- 右键菜单只显示一个入口：`Open In Antigravity`。
- 优先向上查找 `.git` 根目录，找不到时使用当前 workspace 根目录，最后使用选中目录。
- 文件右键时从文件所在目录开始查找。
- 支持 Windows、macOS 和 Linux。

## 平台默认行为

当 `openInAntigravity.executablePath` 和 `openInAntigravity.customCommand` 都为空时，扩展使用以下默认启动方式：

| 平台 | 启动方式 |
| --- | --- |
| Windows | 常见安装路径下直接运行 Antigravity 的 Electron CLI 入口；找不到时使用隐藏 PowerShell `Start-Process` 兜底 |
| macOS | 优先检查常见 `.app` 路径，并在可用时运行 Antigravity 内置 CLI；否则回退到 `/usr/bin/open -a "Google Antigravity" <path>` 和 `/usr/bin/open -a "Antigravity" <path>` |
| Linux | `antigravity <path>` |

## 配置项

```json
{
  "openInAntigravity.executablePath": "",
  "openInAntigravity.macAppName": "Google Antigravity",
  "openInAntigravity.customCommand": "",
  "openInAntigravity.preferWorkspaceRoot": false,
  "openInAntigravity.showSuccessMessage": true
}
```

- `openInAntigravity.executablePath`：可选的 Antigravity 可执行文件、CLI 或 `.app` 路径。
- `openInAntigravity.macAppName`：常见 `.app` 路径都不可用时，macOS 上 `open -a` 使用的应用名称。
- `openInAntigravity.customCommand`：自定义启动命令，支持 `${path}` 占位符；设置后会覆盖默认启动逻辑。
- `openInAntigravity.preferWorkspaceRoot`：设为 `true` 时优先打开 workspace 根目录，而不是 `.git` 根目录。
- `openInAntigravity.showSuccessMessage`：执行后是否显示成功提示。

## 打包

```powershell
npx --yes @vscode/vsce package
```

打包后会生成：

```text
open-in-antigravity-0.0.7.vsix
```
