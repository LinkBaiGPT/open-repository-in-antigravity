# Open In Antigravity

Open In Antigravity 是一个 VS Code 兼容扩展，可在资源管理器右键菜单中把选中的目录、文件所在目录或所属项目根目录发送到 Antigravity。

## 功能

- 打开所属项目根目录：优先向上查找 `.git` 根目录，找不到时使用当前 workspace 根目录，最后使用选中目录。
- 打开当前文件夹：文件右键时打开文件所在目录，文件夹右键时打开该文件夹。
- 复制所属项目根目录路径。
- 在所属项目根目录打开终端。
- 支持 Windows、macOS 和 Linux。

## 平台默认行为

当 `openInAntigravity.executablePath` 和 `openInAntigravity.customCommand` 都为空时，扩展使用以下默认启动方式：

| 平台 | 启动方式 |
| --- | --- |
| Windows | 常见安装路径下直接运行 Antigravity 的 Electron CLI 入口；找不到时使用隐藏 PowerShell `Start-Process` 兜底 |
| macOS | 先执行 `/usr/bin/open -a "Google Antigravity" <path>`，失败后回退到 `/usr/bin/open -a "Antigravity" <path>` |
| Linux | `antigravity <path>` |

如果 Antigravity 安装位置或命令名不同，可以设置 `customCommand`。

Windows 示例：

```json
{
  "openInAntigravity.customCommand": "antigravity \"${path}\""
}
```

macOS 示例：

```json
{
  "openInAntigravity.macAppName": "Google Antigravity"
}
```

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
- `openInAntigravity.macAppName`：macOS 上 `open -a` 使用的应用名称。
- `openInAntigravity.customCommand`：自定义启动命令，支持 `${path}` 占位符；设置后会覆盖默认启动逻辑。
- `openInAntigravity.preferWorkspaceRoot`：设为 `true` 时优先打开 workspace 根目录，而不是 `.git` 根目录。
- `openInAntigravity.showSuccessMessage`：执行后是否显示成功提示。

## 打包

在扩展仓库根目录执行：

```powershell
npx --yes @vscode/vsce package
```

打包后会生成 `.vsix` 文件，例如：

```text
open-in-antigravity-0.0.5.vsix
```

## 本地安装

安装到 Antigravity：

```powershell
antigravity --install-extension .\open-in-antigravity-0.0.5.vsix --force
```

安装到 VS Code：

```powershell
code --install-extension .\open-in-antigravity-0.0.5.vsix --force
```

安装到 Cursor：

```powershell
cursor --install-extension .\open-in-antigravity-0.0.5.vsix --force
```

## 说明

- 这版启动逻辑对齐 `antigravity-root-tools_allplatform-1.0.0.vsix` 的可用实现。
- Windows 默认不再打开可见的 `cmd.exe` 窗口，能定位常见安装路径时会直接调用 Antigravity 的 Electron CLI 入口。
- macOS 默认应用名使用 `Google Antigravity`，并保留 `Antigravity` 兜底。
