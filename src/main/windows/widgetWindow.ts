import { BrowserWindow, screen, app } from 'electron';
import path from 'path';
import fs from 'fs';
import { WidgetSize, AppSettings } from '../../shared/types';
import { getAppIconPath, getAppIcon } from './mainWindow';

export const SIZE_MAP: Record<WidgetSize, { width: number; height: number }> = {
  compact: { width: 300, height: 420 },
  standard: { width: 340, height: 520 },
  large: { width: 380, height: 640 },
};

/**
 * Validates if the given coordinates (x, y) with dimensions (width, height)
 * fall reasonably within any connected display area.
 * Supports multi-monitor setups (which can have negative x/y offsets).
 */
export function isValidPositionOnDisplays(
  x: number,
  y: number,
  width: number,
  height: number
): boolean {
  try {
    const displays = screen.getAllDisplays();
    return displays.some((display) => {
      const { x: dx, y: dy, width: dw, height: dh } = display.bounds;
      // Ensure at least a 40x40 portion of the window top-left is visible within this display
      return (
        x + 40 > dx &&
        x < dx + dw - 40 &&
        y + 40 > dy &&
        y < dy + dh - 40
      );
    });
  } catch {
    return false;
  }
}

export function createWidgetWindow(settings: AppSettings): BrowserWindow {
  const dimensions = SIZE_MAP[settings.widgetSize] || SIZE_MAP.standard;

  let x = settings.widgetPosition?.x;
  let y = settings.widgetPosition?.y;

  const isPositionValid =
    typeof x === 'number' &&
    typeof y === 'number' &&
    isValidPositionOnDisplays(x, y, dimensions.width, dimensions.height);

  if (!isPositionValid) {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: workWidth } = primaryDisplay.workAreaSize;
    x = workWidth - dimensions.width - 32;
    y = 48;
  }

  const iconPath = getAppIconPath();

  const widget = new BrowserWindow({
    width: dimensions.width,
    height: dimensions.height,
    x,
    y,
    frame: false,
    transparent: true,
    alwaysOnTop: settings.alwaysOnTop ?? false,
    skipTaskbar: true, // Desktop widget does not create an unwanted duplicate taskbar button
    resizable: false,
    minimizable: false, // Prevents unintended OS-level auto-minimizing on Win+D or blur
    hasShadow: true,
    show: true,
    icon: fs.existsSync(iconPath) ? iconPath : getAppIcon(),
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  return widget;
}

export function updateWidgetSize(widget: BrowserWindow, size: WidgetSize): void {
  if (!widget || widget.isDestroyed()) return;
  const dimensions = SIZE_MAP[size] || SIZE_MAP.standard;
  const [x, y] = widget.getPosition();
  
  // On Windows, temporarily unlock resizable so setBounds is never blocked by OS
  widget.setResizable(true);
  widget.setBounds({
    x,
    y,
    width: dimensions.width,
    height: dimensions.height,
  });
  widget.setResizable(false);
}
