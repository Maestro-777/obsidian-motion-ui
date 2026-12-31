// Desktop shell: one window showing the published ARIA site, updated from GitHub Releases.
const { app, BrowserWindow, dialog, shell } = require("electron");
const { autoUpdater } = require("electron-updater");

const SITE = require("./package.json").ariaSiteUrl;

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: "#0b0c0e",
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  win.loadURL(SITE);
}

app.on("web-contents-created", (_event, contents) => {
  // Links that leave the site open in the user's browser, never in the app window.
  contents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(SITE)) return { action: "allow" };
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
});

function watchForUpdates() {
  if (!app.isPackaged) return;
  autoUpdater.on("update-downloaded", async (info) => {
    const { response } = await dialog.showMessageBox({
      type: "info",
      message: `Доступна версия ${info.version}`,
      detail: "Обновление загружено. Перезапустить ARIA сейчас?",
      buttons: ["Перезапустить", "Позже"],
      defaultId: 0,
      cancelId: 1,
    });
    if (response === 0) autoUpdater.quitAndInstall();
  });
  autoUpdater.on("error", (error) => console.error("update check failed", error));
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  check();
  setInterval(check, 6 * 60 * 60 * 1000);
}

if (!app.requestSingleInstanceLock()) app.exit(0);
app.on("second-instance", () => {
  const [win] = BrowserWindow.getAllWindows();
  if (win?.isMinimized()) win.restore();
  win?.focus();
});
app.on("window-all-closed", () => app.quit());
app.whenReady().then(() => {
  if (!SITE) {
    dialog.showErrorBox("ARIA", "Адрес сайта не задан в сборке.");
    return app.quit();
  }
  createWindow();
  watchForUpdates();
});
