import { BrowserWindow, app, nativeImage } from 'electron';
import path from 'path';
import fs from 'fs';

export function getAppIconPath(): string {
  const candidates = [
    path.join(process.resourcesPath, 'icon.ico'),
    path.join(process.resourcesPath, 'build/icon.ico'),
    path.join(app.getAppPath(), 'build/icon.ico'),
    path.join(app.getAppPath(), 'dist/icon.ico'),
    path.join(app.getAppPath(), 'public/icon.ico'),
    path.join(__dirname, '../../build/icon.ico'),
    path.join(__dirname, '../build/icon.ico'),
    path.join(process.cwd(), 'build/icon.ico'),
    path.join(process.cwd(), 'public/icon.ico'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return path.join(process.cwd(), 'build/icon.ico');
}

export function getAppIcon(): Electron.NativeImage | undefined {
  const iconPath = getAppIconPath();
  if (fs.existsSync(iconPath)) {
    const img = nativeImage.createFromPath(iconPath);
    if (!img.isEmpty()) {
      return img;
    }
  }
  return undefined;
}

export function createMainWindow(): BrowserWindow {
  const iconPath = getAppIconPath();
  const iconExists = fs.existsSync(iconPath);
  const iconImage = getAppIcon();

  const mainWin = new BrowserWindow({
    width: 1040,
    height: 720,
    minWidth: 840,
    minHeight: 580,
    frame: false,
    transparent: true,
    show: false,
    skipTaskbar: false,
    icon: iconExists ? iconPath : iconImage,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (iconImage && !iconImage.isEmpty()) {
    mainWin.setIcon(iconImage);
  }

  mainWin.once('ready-to-show', () => {
    mainWin.show();
    mainWin.focus();
  });

  return mainWin;
}
