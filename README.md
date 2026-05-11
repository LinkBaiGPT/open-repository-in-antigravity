# Open In Antigravity

Open In Antigravity is a VS Code-compatible extension that opens the selected folder, a file's containing folder, or the detected project root in Antigravity from the Explorer context menu.

## Features

- Open the project root: search upward for `.git`, then fall back to the matching workspace root, then the selected folder.
- Open the current folder: for files, open the containing folder; for folders, open that folder.
- Copy the detected project root path.
- Open a terminal at the detected project root.
- Supports Windows, macOS, and Linux.

## Platform Defaults

When both `openInAntigravity.executablePath` and `openInAntigravity.customCommand` are empty, the extension uses these defaults:

| Platform | Launch behavior |
| --- | --- |
| Windows | Directly runs Antigravity's Electron CLI entry when installed in a common location; otherwise uses hidden PowerShell `Start-Process` fallback |
| macOS | First tries `/usr/bin/open -a "Google Antigravity" <path>`, then falls back to `/usr/bin/open -a "Antigravity" <path>` |
| Linux | `antigravity <path>` |

If Antigravity is installed under a different command or location, set `customCommand`.

Windows example:

```json
{
  "openInAntigravity.customCommand": "antigravity \"${path}\""
}
```

macOS example:

```json
{
  "openInAntigravity.macAppName": "Google Antigravity"
}
```

## Settings

```json
{
  "openInAntigravity.executablePath": "",
  "openInAntigravity.macAppName": "Google Antigravity",
  "openInAntigravity.customCommand": "",
  "openInAntigravity.preferWorkspaceRoot": false,
  "openInAntigravity.showSuccessMessage": true
}
```

- `openInAntigravity.executablePath`: Optional Antigravity executable, CLI, or `.app` path.
- `openInAntigravity.macAppName`: macOS app name used by `open -a`.
- `openInAntigravity.customCommand`: Custom launch command with `${path}` placeholder support. Overrides default launch logic.
- `openInAntigravity.preferWorkspaceRoot`: When enabled, prefer workspace root over `.git` root.
- `openInAntigravity.showSuccessMessage`: Show a success notification after an action runs.

## Build

From the extension repository root, run:

```powershell
npx --yes @vscode/vsce package
```

The command generates a `.vsix` package, for example:

```text
open-in-antigravity-0.0.5.vsix
```

## Install Locally

Install into Antigravity:

```powershell
antigravity --install-extension .\open-in-antigravity-0.0.5.vsix --force
```

Install into VS Code:

```powershell
code --install-extension .\open-in-antigravity-0.0.5.vsix --force
```

Install into Cursor:

```powershell
cursor --install-extension .\open-in-antigravity-0.0.5.vsix --force
```

## Notes

- This version aligns its launch behavior with the known working `antigravity-root-tools_allplatform-1.0.0.vsix` package.
- On Windows, the extension avoids visible `cmd.exe` windows by using Antigravity's Electron CLI entry directly when possible.
- On macOS, the default app name is `Google Antigravity`, with `Antigravity` as fallback.
