import { BrowserWindow, screen } from 'electron';
import path from 'path';
import { getAppIconPath, getAppIcon } from './mainWindow';

export function createCommandWindow(): BrowserWindow {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  const winWidth = 620;
  const winHeight = 360;
  const x = Math.round((screenWidth - winWidth) / 2);
  const y = Math.round(screenHeight * 0.22); // Position in upper-middle of screen like Raycast / Spotlight

  const iconPath = getAppIconPath();
  const iconImage = getAppIcon();

  const commandWin = new BrowserWindow({
    width: winWidth,
    height: winHeight,
    x,
    y,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    show: false,
    hasShadow: true,
    icon: iconPath || iconImage,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  commandWin.on('blur', () => {
    if (!commandWin.isDestroyed() && commandWin.isVisible()) {
      commandWin.hide();
    }
  });

  return commandWin;
}
