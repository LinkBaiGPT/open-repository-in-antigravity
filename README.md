# Open repository in Antigravity

Open repository in Antigravity is a VS Code-compatible extension that adds an Explorer context menu action for opening the selected Git repository in Antigravity.

It adds an Explorer context menu command:

```text
Antigravity: Open repository in Antigravity
```

## Features

- Right-click a folder and open the nearest parent Git repository in Antigravity.
- Right-click a file and open the nearest parent Git repository from its containing folder.
- If no Git repository is found, optionally open the selected folder directly in Antigravity.
- Works on Windows and macOS.

## Platform Defaults

When `antigravityFolderOpener.executablePath` is empty, the extension uses these defaults:

| Platform | Launch behavior |
| --- | --- |
| Windows | Tries the bundled `bin\antigravity.cmd`, then common `Antigravity.exe` paths, then falls back to `antigravity <path>` through `cmd.exe` |
| macOS | Tries the bundled `Antigravity.app/Contents/Resources/app/bin/antigravity`, then falls back to `open -a Antigravity <path>` |

If Antigravity is installed somewhere else, set `antigravityFolderOpener.executablePath` manually.

Examples:

```json
{
  "antigravityFolderOpener.executablePath": "D:\\Apps\\Antigravity\\Antigravity.exe"
}
```

```json
{
  "antigravityFolderOpener.executablePath": "/Applications/Antigravity.app"
}
```

## Settings

```json
{
  "antigravityFolderOpener.executablePath": "",
  "antigravityFolderOpener.openSelectedFolderWhenNoGitRoot": true
}
```

- `antigravityFolderOpener.executablePath`: Optional Antigravity executable path. Leave it empty to use the platform default.
- `antigravityFolderOpener.openSelectedFolderWhenNoGitRoot`: When enabled, the selected folder is opened even if no Git root is found.

## Build

From the cloned extension repository, run:

```powershell
npx --yes @vscode/vsce package
```

The command generates a `.vsix` package, for example:

```text
open-repository-in-antigravity-0.0.3.vsix
```

## Install Locally

Install into Antigravity:

```powershell
antigravity --install-extension .\open-repository-in-antigravity-0.0.3.vsix --force
```

Install into VS Code:

```powershell
code --install-extension .\open-repository-in-antigravity-0.0.3.vsix --force
```

Install into Cursor:

```powershell
cursor --install-extension .\open-repository-in-antigravity-0.0.3.vsix --force
```

On macOS, use the same commands from a shell where the target editor command is available.

## Notes

- The extension checks for `.git` folders and Git worktree `.git` files.
- The selected path must exist on disk.
- On Windows, the extension prefers Antigravity's bundled command line script because it understands folder arguments more reliably than launching `Antigravity.exe` directly.
- On macOS, leaving the executable path empty is usually the most portable option because the extension first tries the bundled CLI and then lets macOS locate the app.
