import { BrowserWindow, screen } from 'electron';
import path from 'path';
import fs from 'fs';
import { WidgetSize, AppSettings, WindowBounds } from '../../shared/types';
import { getAppIconPath, getAppIcon } from './mainWindow';

export const SIZE_MAP: Record<WidgetSize, { width: number; height: number }> = {
  compact: { width: 300, height: 420 },
  standard: { width: 340, height: 520 },
  large: { width: 380, height: 640 },
};

export const COMPACT_DIMENSIONS = { width: 52, height: 52 };
export const FULL_WIDGET_MIN_SIZE = { width: 280, height: 360 };
export const FULL_WIDGET_MAX_SIZE = { width: 700, height: 1000 };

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
      // Ensure at least a 32x32 portion of the window is visible within this display
      return (
        x + 32 > dx &&
        x < dx + dw - 32 &&
        y + 32 > dy &&
        y < dy + dh - 32
      );
    });
  } catch {
    return false;
  }
}

/**
 * Clamps coordinates within the nearest display's workArea so the window
 * never renders partially off-screen or outside visible desktop boundaries.
 */
export function clampPositionToDisplayWorkArea(
  x: number,
  y: number,
  width: number,
  height: number
): { x: number; y: number } {
  try {
    const targetPoint = { x: x + Math.floor(width / 2), y: y + Math.floor(height / 2) };
    const targetDisplay = screen.getDisplayNearestPoint(targetPoint) || screen.getPrimaryDisplay();
    const { x: dx, y: dy, width: dw, height: dh } = targetDisplay.workArea;

    let clampedX = x;
    let clampedY = y;

    // Shift left if overflowing right edge
    if (clampedX + width > dx + dw) {
      clampedX = dx + dw - width;
    }
    // Shift right if overflowing left edge
    if (clampedX < dx) {
      clampedX = dx;
    }

    // Shift up if overflowing bottom edge
    if (clampedY + height > dy + dh) {
      clampedY = dy + dh - height;
    }
    // Shift down if overflowing top edge
    if (clampedY < dy) {
      clampedY = dy;
    }

    return { x: Math.round(clampedX), y: Math.round(clampedY) };
  } catch {
    return { x, y };
  }
}

export function getFullWidgetDimensions(settings: AppSettings): { width: number; height: number } {
  if (settings.savedFullBounds?.width && settings.savedFullBounds?.height) {
    const w = Math.max(FULL_WIDGET_MIN_SIZE.width, Math.min(FULL_WIDGET_MAX_SIZE.width, settings.savedFullBounds.width));
    const h = Math.max(FULL_WIDGET_MIN_SIZE.height, Math.min(FULL_WIDGET_MAX_SIZE.height, settings.savedFullBounds.height));
    return { width: w, height: h };
  }
  return SIZE_MAP[settings.widgetSize] || SIZE_MAP.standard;
}

export function createWidgetWindow(settings: AppSettings): BrowserWindow {
  const isCompact = settings.widgetMode === 'compact';
  const dimensions = isCompact
    ? COMPACT_DIMENSIONS
    : getFullWidgetDimensions(settings);

  let x = settings.widgetPosition?.x;
  let y = settings.widgetPosition?.y;

  const isPositionValid =
    typeof x === 'number' &&
    typeof y === 'number' &&
    isValidPositionOnDisplays(x, y, dimensions.width, dimensions.height);

  if (typeof x === 'number' && typeof y === 'number' && isPositionValid) {
    const clamped = clampPositionToDisplayWorkArea(x, y, dimensions.width, dimensions.height);
    x = clamped.x;
    y = clamped.y;
  } else {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: workWidth } = primaryDisplay.workAreaSize;
    x = workWidth - dimensions.width - 32;
    y = 48;
  }

  const iconPath = getAppIconPath();

  const widget = new BrowserWindow({
    width: dimensions.width,
    height: dimensions.height,
    minWidth: isCompact ? COMPACT_DIMENSIONS.width : FULL_WIDGET_MIN_SIZE.width,
    minHeight: isCompact ? COMPACT_DIMENSIONS.height : FULL_WIDGET_MIN_SIZE.height,
    maxWidth: isCompact ? COMPACT_DIMENSIONS.width : FULL_WIDGET_MAX_SIZE.width,
    maxHeight: isCompact ? COMPACT_DIMENSIONS.height : FULL_WIDGET_MAX_SIZE.height,
    x,
    y,
    frame: false,
    transparent: true,
    alwaysOnTop: settings.alwaysOnTop ?? false,
    skipTaskbar: true,
    resizable: !isCompact,
    minimizable: false,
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
  const clamped = clampPositionToDisplayWorkArea(x, y, dimensions.width, dimensions.height);

  widget.setResizable(true);
  widget.setBounds({
    x: clamped.x,
    y: clamped.y,
    width: dimensions.width,
    height: dimensions.height,
  });
}

export function setWidgetBounds(
  widget: BrowserWindow,
  bounds: WindowBounds,
  isCompact = false
): void {
  if (!widget || widget.isDestroyed()) return;
  
  if (isCompact) {
    widget.setResizable(true);
    widget.setMinimumSize(COMPACT_DIMENSIONS.width, COMPACT_DIMENSIONS.height);
    widget.setMaximumSize(COMPACT_DIMENSIONS.width, COMPACT_DIMENSIONS.height);
    widget.setBounds({
      x: bounds.x,
      y: bounds.y,
      width: COMPACT_DIMENSIONS.width,
      height: COMPACT_DIMENSIONS.height,
    });
    widget.setResizable(false);
  } else {
    widget.setResizable(true);
    widget.setMinimumSize(FULL_WIDGET_MIN_SIZE.width, FULL_WIDGET_MIN_SIZE.height);
    widget.setMaximumSize(FULL_WIDGET_MAX_SIZE.width, FULL_WIDGET_MAX_SIZE.height);
    widget.setBounds({
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
    });
  }
}
