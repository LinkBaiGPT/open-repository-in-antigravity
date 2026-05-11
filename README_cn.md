# Open repository in Antigravity

Open repository in Antigravity 是一个 VS Code 兼容扩展，可在资源管理器右键菜单中用 Antigravity 打开选中的 Git 仓库。

它会在资源管理器右键菜单中增加命令：

```text
Antigravity: Open repository in Antigravity
```

## 功能

- 右键文件夹时，自动向上查找最近的 Git 仓库根目录并用 Antigravity 打开。
- 右键文件时，从该文件所在目录开始向上查找最近的 Git 仓库根目录。
- 找不到 Git 仓库时，可以选择仍然用 Antigravity 打开当前选中的文件夹。
- 支持 Windows 和 macOS。

## 平台默认行为

当 `antigravityFolderOpener.executablePath` 为空时，扩展会自动使用以下默认启动方式：

| 平台 | 启动方式 |
| --- | --- |
| Windows | 优先查找内置 `bin\antigravity.cmd`，其次查找常见 `Antigravity.exe` 路径，最后通过 `cmd.exe` 回退到 `antigravity <path>` |
| macOS | 优先查找内置 `Antigravity.app/Contents/Resources/app/bin/antigravity`，找不到时回退到 `open -a Antigravity <path>` |

如果 Antigravity 安装在其他位置，可以手动设置 `antigravityFolderOpener.executablePath`。

Windows 示例：

```json
{
  "antigravityFolderOpener.executablePath": "D:\\Apps\\Antigravity\\Antigravity.exe"
}
```

macOS 示例：

```json
{
  "antigravityFolderOpener.executablePath": "/Applications/Antigravity.app"
}
```

## 配置项

```json
{
  "antigravityFolderOpener.executablePath": "",
  "antigravityFolderOpener.openSelectedFolderWhenNoGitRoot": true
}
```

- `antigravityFolderOpener.executablePath`：可选的 Antigravity 可执行文件路径。留空时使用平台默认方式。
- `antigravityFolderOpener.openSelectedFolderWhenNoGitRoot`：找不到 Git 仓库根目录时，是否仍然打开当前选中的文件夹。

## 打包

在克隆后的扩展仓库根目录执行：

```powershell
npx --yes @vscode/vsce package
```

打包后会生成 `.vsix` 文件，例如：

```text
open-repository-in-antigravity-0.0.3.vsix
```

## 本地安装

安装到 Antigravity：

```powershell
antigravity --install-extension .\open-repository-in-antigravity-0.0.3.vsix --force
```

安装到 VS Code：

```powershell
code --install-extension .\open-repository-in-antigravity-0.0.3.vsix --force
```

安装到 Cursor：

```powershell
cursor --install-extension .\open-repository-in-antigravity-0.0.3.vsix --force
```

macOS 也可以使用同样命令，只要当前 shell 能访问对应编辑器命令即可。

## 说明

- 扩展会识别普通 `.git` 目录，也会识别 Git worktree 使用的 `.git` 文件。
- 选中的路径必须真实存在。
- Windows 下扩展会优先使用 Antigravity 自带的命令行脚本，因为它比直接启动 `Antigravity.exe` 更可靠地处理文件夹参数。
- macOS 下通常建议保持 `antigravityFolderOpener.executablePath` 为空，扩展会先尝试内置 CLI，再让系统通过 `open -a Antigravity` 自动定位应用。
