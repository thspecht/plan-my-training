const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");

let mainWindow = null;
let backendProcess = null;

const BACKEND_PORT = 9090;
const BACKEND_URL = `http://localhost:${BACKEND_PORT}`;
const isDev = !app.isPackaged;

/**
 * Determines the best location for the SQLite database file.
 *
 * Priority:
 * 1. iCloud Drive (~/Library/Mobile Documents/com~apple~CloudDocs/PlanMyTraining/)
 *    → enables automatic cross-device sync on macOS
 * 2. Local app data (~/Library/Application Support/plan-my-training/)
 *    → fallback when iCloud Drive is unavailable
 *
 * If an existing local DB is found but no iCloud DB exists yet,
 * the local file is copied to iCloud to migrate the user's data.
 */
function getDatabasePath() {
  const dbFileName = "planmytraining.db";
  const localDir = app.getPath("userData");
  const localDbPath = path.join(localDir, dbFileName);

  const homeDir = app.getPath("home");
  const iCloudDriveDir = path.join(
    homeDir,
    "Library",
    "Mobile Documents",
    "com~apple~CloudDocs"
  );

  if (fs.existsSync(iCloudDriveDir)) {
    const iCloudAppDir = path.join(iCloudDriveDir, "PlanMyTraining");
    const iCloudDbPath = path.join(iCloudAppDir, dbFileName);

    if (!fs.existsSync(iCloudAppDir)) {
      fs.mkdirSync(iCloudAppDir, { recursive: true });
    }

    if (fs.existsSync(localDbPath) && !fs.existsSync(iCloudDbPath)) {
      console.log("[DB] Migrating local database to iCloud Drive...");
      fs.copyFileSync(localDbPath, iCloudDbPath);
    }

    console.log("[DB] Using iCloud Drive:", iCloudDbPath);
    return iCloudDbPath;
  }

  if (!fs.existsSync(localDir)) {
    fs.mkdirSync(localDir, { recursive: true });
  }

  console.log("[DB] iCloud Drive not available. Using local:", localDbPath);
  return localDbPath;
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: "hiddenInset",
    show: false,
  });

  // Avoids white flash — window stays hidden until DOM is painted
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  await mainWindow.loadURL(BACKEND_URL);

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function startBackend() {
  if (isDev) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const jarPath = path.join(
      process.resourcesPath,
      "backend",
      "plan-my-training.jar"
    );
    const javaPath = path.join(process.resourcesPath, "runtime", "bin", "java");
    const frontendPath = path.join(process.resourcesPath, "frontend") + "/";
    const dbPath = getDatabasePath();

    backendProcess = spawn(
      javaPath,
      [
        `-DSTATIC_LOCATION=file:${frontendPath}`,
        `-DDATASOURCE_URL=jdbc:sqlite:${dbPath}`,
        "-jar",
        jarPath,
      ],
      { stdio: ["ignore", "pipe", "pipe"] }
    );

    backendProcess.stdout.on("data", (data) => {
      const output = data.toString();
      // Spring Boot logs this exact string when fully initialized
      if (output.includes("Started PlanMyTrainingApplication")) {
        resolve();
      }
    });

    backendProcess.stderr.on("data", (data) => {
      console.error("[Backend]", data.toString().trim());
    });

    backendProcess.on("error", (err) => reject(err));

    backendProcess.on("exit", (code) => {
      if (code !== 0 && code !== null) {
        reject(new Error(`Backend exited with code ${code}`));
      }
    });

    setTimeout(() => {
      reject(new Error("Backend startup timed out after 30 seconds"));
    }, 30000);
  });
}

function stopBackend() {
  if (backendProcess) {
    backendProcess.kill("SIGTERM");
    backendProcess = null;
  }
}

async function waitForBackend(maxRetries = 60, interval = 500) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${BACKEND_URL}/actuator/health`);
      if (response.ok) return;
    } catch {
      // not ready yet
    }
    await new Promise((r) => setTimeout(r, interval));
  }
  throw new Error("Backend not reachable after 30s");
}

app.whenReady().then(async () => {
  try {
    await startBackend();
    await waitForBackend();
    await createWindow();
  } catch (err) {
    console.error("[Electron] Startup failed:", err);
    app.quit();
  }
});

app.on("window-all-closed", () => {
  stopBackend();
  app.quit();
});

app.on("before-quit", () => {
  stopBackend();
});

// macOS convention: clicking dock icon re-creates the window if none exist
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
