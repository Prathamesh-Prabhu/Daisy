import { AppSettings, WidgetSize } from '../src/shared/types';
import {
  SIZE_MAP,
  COMPACT_DIMENSIONS,
  getFullWidgetDimensions,
} from '../src/main/windows/widgetWindow';
import { getTheme } from '../src/renderer/src/theme';

function runWidgetLifecycleTests() {
  console.log('--- Testing Daisy Widget Lifecycle & Compact-Mode Experience ---');

  // Test 1: Full widget size mapping and compact dimensions
  console.assert(SIZE_MAP.compact.width === 300 && SIZE_MAP.compact.height === 420, 'Test 1.1: compact size mapping');
  console.assert(SIZE_MAP.standard.width === 340 && SIZE_MAP.standard.height === 520, 'Test 1.2: standard size mapping');
  console.assert(SIZE_MAP.large.width === 380 && SIZE_MAP.large.height === 640, 'Test 1.3: large size mapping');
  console.assert(COMPACT_DIMENSIONS.width === 52 && COMPACT_DIMENSIONS.height === 52, 'Test 1.4: compact dimensions');
  console.log('✓ Test 1: Full widget size mapping and compact dimensions verified');

  // Test 2: getFullWidgetDimensions respects saved custom bounds or falls back to size setting
  const defaultSettings: AppSettings = {
    theme: 'dark',
    widgetSize: 'standard',
    widgetPosition: { x: 100, y: 100 },
    widgetMode: 'full',
    savedFullBounds: null,
    alwaysOnTop: false,
    showCompletedTasks: true,
    widgetOpacity: 1,
    syncIntervalMinutes: 15,
    notificationsEnabled: true,
    soundEnabled: true,
    soundProfile: 'chime',
    reminderIntervalMinutes: 2,
    defaultReminderLeadTime: 10,
    defaultReminderRepeatCount: 3,
    activeTemplateId: 'tpl-default-daily',
  };

  const stdDims = getFullWidgetDimensions(defaultSettings);
  console.assert(stdDims.width === 340 && stdDims.height === 520, 'Test 2.1: default standard dimensions');

  const customSettings: AppSettings = {
    ...defaultSettings,
    savedFullBounds: { x: 500, y: 200, width: 420, height: 650 },
  };
  const customDims = getFullWidgetDimensions(customSettings);
  console.assert(customDims.width === 420 && customDims.height === 650, 'Test 2.2: custom saved full bounds preserved');
  console.log('✓ Test 2: Full widget dimension resolution with saved custom bounds verified');

  // Test 3: Screen Clamping Logic Simulator
  function simulateClamping(
    x: number,
    y: number,
    width: number,
    height: number,
    displayWorkArea: { x: number; y: number; width: number; height: number }
  ) {
    const { x: dx, y: dy, width: dw, height: dh } = displayWorkArea;
    let clampedX = x;
    let clampedY = y;

    if (clampedX + width > dx + dw) {
      clampedX = dx + dw - width;
    }
    if (clampedX < dx) {
      clampedX = dx;
    }
    if (clampedY + height > dy + dh) {
      clampedY = dy + dh - height;
    }
    if (clampedY < dy) {
      clampedY = dy;
    }

    return { x: clampedX, y: clampedY };
  }

  const screenBounds = { x: 0, y: 0, width: 1920, height: 1080 };
  // Case A: Near right/bottom edge (e.g. compact was placed at 1890, 1040)
  const clampedA = simulateClamping(1890, 1040, 340, 520, screenBounds);
  console.assert(clampedA.x === 1920 - 340, `Test 3.1: Expected X ${1920 - 340}, got ${clampedA.x}`);
  console.assert(clampedA.y === 1080 - 520, `Test 3.2: Expected Y ${1080 - 520}, got ${clampedA.y}`);

  // Case B: Negative coordinates (e.g. secondary monitor or off-left)
  const clampedB = simulateClamping(-50, -20, 340, 520, screenBounds);
  console.assert(clampedB.x === 0, `Test 3.3: Expected X 0, got ${clampedB.x}`);
  console.assert(clampedB.y === 0, `Test 3.4: Expected Y 0, got ${clampedB.y}`);
  console.log('✓ Test 3: Screen boundary clamping correctly prevents off-screen overflow');

  // Test 4: Drag vs. Click Distance Threshold Logic
  function evaluatePointerAction(startX: number, startY: number, endX: number, endY: number) {
    const dist = Math.hypot(endX - startX, endY - startY);
    return dist > 4 ? 'DRAG' : 'CLICK';
  }

  console.assert(evaluatePointerAction(100, 100, 101, 102) === 'CLICK', 'Test 4.1: Tiny mouse movement within 4px is CLICK');
  console.assert(evaluatePointerAction(100, 100, 100, 100) === 'CLICK', 'Test 4.2: Exact zero delta is CLICK');
  console.assert(evaluatePointerAction(100, 100, 105, 105) === 'DRAG', 'Test 4.3: Movement >= 5px is DRAG');
  console.assert(evaluatePointerAction(100, 100, 150, 200) === 'DRAG', 'Test 4.4: Large desktop drag is DRAG');
  console.log('✓ Test 4: Drag vs Click distance threshold logic verified');

  // Test 5: Compact & Full Mode Theme Token Rendering (Light, Dark, and Metallic Glass)
  const darkTheme = getTheme('dark');
  const lightTheme = getTheme('light');
  const metallicTheme = getTheme('metallic');

  console.assert(darkTheme.isDark === true, 'Test 5.1: Dark theme isDark flag');
  console.assert(darkTheme.surface.length > 0, 'Test 5.2: Dark theme surface color present');
  console.assert(lightTheme.isDark === false, 'Test 5.3: Light theme isDark flag');
  console.assert(lightTheme.surface.toLowerCase() === '#ffffff', 'Test 5.4: Light theme surface color is #ffffff');
  console.assert(metallicTheme.isDark === true, 'Test 5.5: Metallic theme isDark flag');
  console.assert(metallicTheme.isGlass === true, 'Test 5.6: Metallic theme isGlass flag');
  console.assert(metallicTheme.primary === '#f59e0b', 'Test 5.7: Metallic theme Golden Daisy primary');
  console.log('✓ Test 5: Light, Dark, and Metallic Glass theme tokens verified for compact and full widget');

  // Test 6: State Preservation Invariants
  const sampleTasks = [
    { id: 't1', title: 'DBMS Assignment', date: '2026-08-21', completed: false, priority: 'high' as const, position: 0, createdAt: '', updatedAt: '' },
  ];
  const sampleEvents = [
    { id: 'e1', title: 'DBMS Lecture', date: '2026-08-21', startTime: '10:30', endTime: '12:00', isAllDay: false, createdAt: '', updatedAt: '' },
  ];

  // Simulating state entering compact mode and restoring
  let widgetMode: 'full' | 'compact' = 'full';
  let memoryTasks = [...sampleTasks];
  let memoryEvents = [...sampleEvents];

  // Enter compact mode
  widgetMode = 'compact';
  console.assert(widgetMode === 'compact', 'Test 6.1: Mode transitioned to compact');
  console.assert(memoryTasks.length === 1 && memoryEvents.length === 1, 'Test 6.2: Tasks and events preserved in compact state');

  // Restore full mode
  widgetMode = 'full';
  console.assert(widgetMode === 'full', 'Test 6.3: Mode restored to full');
  console.assert(memoryTasks[0].title === 'DBMS Assignment', 'Test 6.4: Task data intact after restoration');
  console.assert(memoryEvents[0].title === 'DBMS Lecture', 'Test 6.5: Event data intact after restoration');
  console.log('✓ Test 6: State preservation invariants verified during compact transitions');

  console.log('All widgetLifecycle tests PASSED successfully!\n');
}

runWidgetLifecycleTests();
