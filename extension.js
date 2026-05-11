const fs = require("fs");
const path = require("path");
const { spawn, exec } = require("child_process");
const vscode = require("vscode");

const CONFIG_SECTION = "openInAntigravity";
const COMMANDS = {
  open: "openInAntigravity.open"
};

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand(COMMANDS.open, async (uri) => {
      const selected = getSelectedFolder(uri);
      if (!selected) {
        return;
      }

      const root = getProjectRoot(selected);
      await openInAntigravity(root);
    })
  );
}

function deactivate() {}

function getSelectedFolder(uri) {
  let fsPath = uri && uri.fsPath;

  if (!fsPath && vscode.window.activeTextEditor) {
    fsPath = vscode.window.activeTextEditor.document.uri.fsPath;
  }

  if (!fsPath && vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
    fsPath = vscode.workspace.workspaceFolders[0].uri.fsPath;
  }

  if (!fsPath) {
    vscode.window.showWarningMessage("没有找到可打开的文件夹。请在资源管理器中右键一个文件夹。");
    return null;
  }

  try {
    const stat = fs.statSync(fsPath);
    return stat.isDirectory() ? path.resolve(fsPath) : path.dirname(path.resolve(fsPath));
  } catch (_) {
    vscode.window.showWarningMessage(`路径不存在: ${fsPath}`);
    return null;
  }
}

function getProjectRoot(selectedFolder) {
  const cfg = vscode.workspace.getConfiguration(CONFIG_SECTION);
  const preferWorkspaceRoot = cfg.get("preferWorkspaceRoot", false);
  const workspaceRoot = getWorkspaceRootForPath(selectedFolder);
  const gitRoot = findGitRoot(selectedFolder);

  if (preferWorkspaceRoot && workspaceRoot) {
    return workspaceRoot;
  }

  if (gitRoot) {
    return gitRoot;
  }

  if (workspaceRoot) {
    return workspaceRoot;
  }

  return selectedFolder;
}

function getWorkspaceRootForPath(folder) {
  const workspaceFolders = vscode.workspace.workspaceFolders || [];
  const normalized = normalizePath(folder);
  let best = null;

  for (const workspaceFolder of workspaceFolders) {
    const workspacePath = normalizePath(workspaceFolder.uri.fsPath);
    if (normalized === workspacePath || normalized.startsWith(workspacePath + path.sep)) {
      if (!best || workspacePath.length > best.length) {
        best = workspaceFolder.uri.fsPath;
      }
    }
  }

  return best;
}

function findGitRoot(startDir) {
  let current = path.resolve(startDir);

  while (true) {
    if (fs.existsSync(path.join(current, ".git"))) {
      return current;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      return null;
    }

    current = parent;
  }
}

function normalizePath(value) {
  return path.resolve(value);
}

async function openInAntigravity(targetPath) {
  const cfg = vscode.workspace.getConfiguration(CONFIG_SECTION);
  const customCommand = cfg.get("customCommand", "").trim();
  const executablePath = cfg.get("executablePath", "").trim();
  const macAppName = cfg.get("macAppName", "Google Antigravity").trim() || "Google Antigravity";
  let lastError = null;

  try {
    if (customCommand) {
      const command = customCommand.replaceAll("${path}", shellQuote(targetPath));
      await execPromise(command);
      info(`已发送到 Antigravity: ${targetPath}`);
      return;
    }

    if (executablePath) {
      if (process.platform === "darwin" && executablePath.endsWith(".app")) {
        await openMacAppBundle(executablePath, targetPath);
      } else {
        await spawnPromise(executablePath, [targetPath]);
      }

      info(`已发送到 Antigravity: ${targetPath}`);
      return;
    }

    if (process.platform === "darwin") {
      await openOnMac(macAppName, targetPath);
    } else if (process.platform === "win32") {
      const launch = resolveWindowsDefaultLaunch(targetPath);
      await spawnPromise(launch.command, launch.args, launch.options);
    } else {
      await spawnPromise("antigravity", [targetPath]);
    }

    info(`已发送到 Antigravity: ${targetPath}`);
  } catch (error) {
    lastError = error instanceof Error ? error.message : String(error);
    const message = `无法自动打开 Antigravity。请在设置里配置 openInAntigravity.executablePath 或 openInAntigravity.customCommand。目标路径: ${targetPath}。错误: ${lastError}`;
    vscode.window.showErrorMessage(message, "复制路径").then(async (choice) => {
      if (choice === "复制路径") {
        await vscode.env.clipboard.writeText(targetPath);
      }
    });
  }
}

async function openOnMac(macAppName, targetPath) {
  const appBundle = findMacAntigravityAppBundle();
  if (appBundle) {
    await openMacAppBundle(appBundle, targetPath);
    return;
  }

  try {
    await spawnPromise("/usr/bin/open", ["-a", macAppName, targetPath]);
  } catch (_) {
    await spawnPromise("/usr/bin/open", ["-a", "Antigravity", targetPath]);
  }
}

async function openMacAppBundle(appBundle, targetPath) {
  const cliPath = findMacAntigravityElectronCli(appBundle);
  if (cliPath) {
    await spawnPromise(cliPath, [targetPath]);
    return;
  }

  await spawnPromise("/usr/bin/open", ["-a", appBundle, targetPath]);
}

function findMacAntigravityAppBundle() {
  const home = process.env.HOME || "";
  const candidates = [
    "/Applications/Google Antigravity.app",
    "/Applications/Antigravity.app",
    path.join(home, "Applications", "Google Antigravity.app"),
    path.join(home, "Applications", "Antigravity.app")
  ];

  return candidates.find((candidate) => candidate && fs.existsSync(candidate));
}

function findMacAntigravityElectronCli(appBundle) {
  const candidates = [
    path.join(appBundle, "Contents", "Resources", "app", "bin", "antigravity"),
    path.join(appBundle, "Contents", "Resources", "app", "bin", "code"),
    path.join(appBundle, "Contents", "MacOS", "Antigravity"),
    path.join(appBundle, "Contents", "MacOS", "Google Antigravity")
  ];

  return candidates.find((candidate) => candidate && fs.existsSync(candidate));
}

function resolveWindowsDefaultLaunch(targetPath) {
  const directLaunch = findWindowsAntigravityElectronCli(targetPath);
  if (directLaunch) {
    return directLaunch;
  }

  return {
    command: "powershell.exe",
    args: [
      "-NoProfile",
      "-WindowStyle",
      "Hidden",
      "-Command",
      "Start-Process -FilePath 'antigravity' -ArgumentList @($args[0]) -WindowStyle Hidden",
      targetPath
    ]
  };
}

function findWindowsAntigravityElectronCli(targetPath) {
  const roots = [
    path.join(process.env.LOCALAPPDATA || "", "Programs", "Antigravity"),
    path.join(process.env.LOCALAPPDATA || "", "Programs", "Google", "Antigravity"),
    path.join(process.env.ProgramFiles || "", "Antigravity"),
    path.join(process.env.ProgramFiles || "", "Google", "Antigravity"),
    path.join(process.env["ProgramFiles(x86)"] || "", "Antigravity"),
    path.join(process.env["ProgramFiles(x86)"] || "", "Google", "Antigravity")
  ];

  for (const root of roots) {
    const executablePath = path.join(root, "Antigravity.exe");
    const cliPath = path.join(root, "resources", "app", "out", "cli.js");
    if (fs.existsSync(executablePath) && fs.existsSync(cliPath)) {
      return {
        command: executablePath,
        args: [cliPath, targetPath],
        options: {
          env: {
            ...process.env,
            ELECTRON_RUN_AS_NODE: "1",
            VSCODE_DEV: ""
          }
        }
      };
    }
  }

  return null;
}

function spawnPromise(command, args, extraOptions = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      detached: true,
      stdio: "ignore",
      shell: false,
      windowsHide: true,
      ...extraOptions
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0 || code === null) {
        resolve();
      } else {
        reject(new Error(`${command} exited with code ${code}`));
      }
    });
    child.unref();
  });
}

function execPromise(command) {
  return new Promise((resolve, reject) => {
    exec(command, (error) => (error ? reject(error) : resolve()));
  });
}

function shellQuote(value) {
  if (process.platform === "win32") {
    return `"${String(value).replace(/"/g, '\\"')}"`;
  }

  return `'${String(value).replace(/'/g, "'\\''")}'`;
}

function info(message) {
  const cfg = vscode.workspace.getConfiguration(CONFIG_SECTION);
  if (cfg.get("showSuccessMessage", true)) {
    vscode.window.showInformationMessage(message);
  }
}

module.exports = {
  activate,
  deactivate
};
