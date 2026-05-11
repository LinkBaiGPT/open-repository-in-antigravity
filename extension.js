const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const vscode = require("vscode");

const ANTIGRAVITY_APP_NAME = "Antigravity";
const ANTIGRAVITY_COMMAND = "antigravity";
const WINDOWS_SCRIPT_EXTENSIONS = new Set([".bat", ".cmd"]);

function activate(context) {
  const disposable = vscode.commands.registerCommand(
    "antigravityFolderOpener.openInAntigravity",
    async (uri) => {
      try {
        await openInAntigravity(uri);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        vscode.window.showErrorMessage(`Failed to open Antigravity: ${message}`);
      }
    }
  );

  context.subscriptions.push(disposable);
}

async function openInAntigravity(uri) {
  const selectedPath = await resolveSelectedPath(uri);
  const config = vscode.workspace.getConfiguration("antigravityFolderOpener");

  const gitRoot = findGitRoot(selectedPath);
  const openSelectedFolder = config.get("openSelectedFolderWhenNoGitRoot", true);
  const targetPath = gitRoot || (openSelectedFolder ? selectedPath : undefined);

  if (!targetPath) {
    throw new Error(`No Git repository was found from: ${selectedPath}`);
  }

  const launch = resolveAntigravityLaunch(config, targetPath);
  const child = spawn(launch.command, launch.args, {
    cwd: targetPath,
    detached: true,
    stdio: "ignore",
    windowsHide: true
  });

  child.on("error", (error) => {
    vscode.window.showErrorMessage(`Failed to launch Antigravity: ${error.message}`);
  });

  child.unref();
}

function resolveAntigravityLaunch(config, targetPath) {
  const executablePath = config.get("executablePath", "").trim();

  if (process.platform === "darwin") {
    if (!executablePath) {
      const cliPath = findMacAntigravityCliPath();
      if (cliPath) {
        return {
          command: cliPath,
          args: [targetPath]
        };
      }

      return {
        command: "open",
        args: ["-a", ANTIGRAVITY_APP_NAME, targetPath]
      };
    }

    if (executablePath.toLowerCase().endsWith(".app")) {
      ensureExecutableExists(executablePath);
      return {
        command: "open",
        args: ["-a", executablePath, targetPath]
      };
    }

    ensureExecutableExists(executablePath);
    return {
      command: executablePath,
      args: [targetPath]
    };
  }

  if (process.platform === "win32" && !executablePath) {
    const defaultPath = findWindowsAntigravityPath();
    return createWindowsLaunch(defaultPath || ANTIGRAVITY_COMMAND, targetPath);
  }

  if (process.platform === "win32" && executablePath) {
    if (looksLikeFilePath(executablePath)) {
      ensureExecutableExists(executablePath);
    }

    return createWindowsLaunch(executablePath, targetPath);
  }

  if (executablePath && looksLikeFilePath(executablePath)) {
    ensureExecutableExists(executablePath);
  }

  return {
    command: executablePath || ANTIGRAVITY_COMMAND,
    args: [targetPath]
  };
}

function findWindowsAntigravityPath() {
  const candidates = [
    path.join(process.env.LOCALAPPDATA || "", "Programs", "Antigravity", "bin", "antigravity.cmd"),
    path.join(process.env.LOCALAPPDATA || "", "Programs", "Google", "Antigravity", "bin", "antigravity.cmd"),
    path.join(process.env.ProgramFiles || "", "Antigravity", "bin", "antigravity.cmd"),
    path.join(process.env.ProgramFiles || "", "Google", "Antigravity", "bin", "antigravity.cmd"),
    path.join(process.env["ProgramFiles(x86)"] || "", "Antigravity", "bin", "antigravity.cmd"),
    path.join(process.env["ProgramFiles(x86)"] || "", "Google", "Antigravity", "bin", "antigravity.cmd"),
    path.join(process.env.LOCALAPPDATA || "", "Programs", "Antigravity", "Antigravity.exe"),
    path.join(process.env.LOCALAPPDATA || "", "Programs", "Google", "Antigravity", "Antigravity.exe"),
    path.join(process.env.ProgramFiles || "", "Antigravity", "Antigravity.exe"),
    path.join(process.env.ProgramFiles || "", "Google", "Antigravity", "Antigravity.exe"),
    path.join(process.env["ProgramFiles(x86)"] || "", "Antigravity", "Antigravity.exe"),
    path.join(process.env["ProgramFiles(x86)"] || "", "Google", "Antigravity", "Antigravity.exe")
  ];

  return candidates.find((candidate) => candidate && fs.existsSync(candidate));
}

function findMacAntigravityCliPath() {
  const home = process.env.HOME || "";
  const candidates = [
    "/Applications/Antigravity.app/Contents/Resources/app/bin/antigravity",
    path.join(home, "Applications", "Antigravity.app", "Contents", "Resources", "app", "bin", "antigravity")
  ];

  return candidates.find((candidate) => candidate && fs.existsSync(candidate));
}

function createWindowsLaunch(commandPath, targetPath) {
  if (!looksLikeFilePath(commandPath) || WINDOWS_SCRIPT_EXTENSIONS.has(path.extname(commandPath).toLowerCase())) {
    return {
      command: process.env.ComSpec || "cmd.exe",
      args: ["/d", "/s", "/c", `${quoteForCmd(commandPath)} ${quoteForCmd(targetPath)}`]
    };
  }

  return {
    command: commandPath,
    args: [targetPath]
  };
}

function quoteForCmd(value) {
  return `"${String(value).replace(/"/g, '\\"')}"`;
}

function looksLikeFilePath(value) {
  return path.isAbsolute(value) || value.includes("\\") || value.includes("/");
}

function ensureExecutableExists(executablePath) {
  if (!fs.existsSync(executablePath)) {
    throw new Error(`Antigravity executable was not found: ${executablePath}`);
  }
}

async function resolveSelectedPath(uri) {
  if (uri && uri.fsPath) {
    return resolveDirectoryForGitSearch(uri.fsPath);
  }

  const folder = vscode.workspace.workspaceFolders?.[0];
  if (folder) {
    return resolveDirectoryForGitSearch(folder.uri.fsPath);
  }

  throw new Error("No folder was selected and no workspace is open.");
}

function resolveDirectoryForGitSearch(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Path does not exist: ${filePath}`);
  }

  const stat = fs.statSync(filePath);
  if (stat.isDirectory()) {
    return path.resolve(filePath);
  }

  return path.dirname(path.resolve(filePath));
}

function findGitRoot(startPath) {
  let current = path.resolve(startPath);

  while (true) {
    if (isGitRoot(current)) {
      return current;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      return undefined;
    }

    current = parent;
  }
}

function isGitRoot(directory) {
  const dotGit = path.join(directory, ".git");
  if (!fs.existsSync(dotGit)) {
    return false;
  }

  const stat = fs.statSync(dotGit);
  return stat.isDirectory() || stat.isFile();
}

function deactivate() {}

module.exports = {
  activate,
  deactivate
};
