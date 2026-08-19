import { Priority } from '../../../../shared/types';
import { formatLocalDate, getLocalTodayStr, parseLocalDate } from '../../../../shared/calendarUtils';

export interface ParsedCommand {
  raw: string;
  intent: 'create_task' | 'navigate' | 'toggle_theme' | 'incomplete_date' | 'unknown';
  isValid: boolean;
  title: string;
  date: string; // YYYY-MM-DD
  priority?: Priority;
  destination?: 'today' | 'tasks' | 'calendar' | 'templates' | 'settings';
  themeTarget?: 'light' | 'dark';
  previewLabel: string;
  previewSubtitle: string;
}

export function parseCommand(input: string, baseDate: Date = new Date()): ParsedCommand {
  const raw = input.trim();
  if (!raw) {
    return {
      raw: '',
      intent: 'unknown',
      isValid: false,
      title: '',
      date: formatLocalDate(baseDate),
      previewLabel: 'Type [DATE] [TASK]...',
      previewSubtitle: 'e.g. "tomorrow dbms", "friday finish assignment", "next friday cp contest"',
    };
  }

  const lower = raw.toLowerCase();

  // 1. Navigation Commands
  if (lower.startsWith('open ') || lower.startsWith('go to ') || lower.startsWith('show ')) {
    if (lower.includes('calendar')) {
      return {
        raw,
        intent: 'navigate',
        isValid: true,
        title: 'Open Calendar',
        date: formatLocalDate(baseDate),
        destination: 'calendar',
        previewLabel: 'Navigate to Calendar',
        previewSubtitle: 'Switch workspace view to Calendar',
      };
    }
    if (lower.includes('template')) {
      return {
        raw,
        intent: 'navigate',
        isValid: true,
        title: 'Open Templates',
        date: formatLocalDate(baseDate),
        destination: 'templates',
        previewLabel: 'Navigate to Templates',
        previewSubtitle: 'Manage Daily Recurring Tasks',
      };
    }
    if (lower.includes('setting') || lower.includes('appearance') || lower.includes('theme')) {
      return {
        raw,
        intent: 'navigate',
        isValid: true,
        title: 'Open Settings',
        date: formatLocalDate(baseDate),
        destination: 'settings',
        previewLabel: 'Navigate to Settings',
        previewSubtitle: 'Configure theme and reminder options',
      };
    }
    if (lower.includes('task') || lower.includes('inbox')) {
      return {
        raw,
        intent: 'navigate',
        isValid: true,
        title: 'Open Tasks',
        date: formatLocalDate(baseDate),
        destination: 'tasks',
        previewLabel: 'Navigate to Tasks',
        previewSubtitle: 'View all task backlogs',
      };
    }
    if (lower.includes('today') || lower.includes('plan') || lower.includes('daily')) {
      return {
        raw,
        intent: 'navigate',
        isValid: true,
        title: 'Open Daily Plan',
        date: formatLocalDate(baseDate),
        destination: 'today',
        previewLabel: 'Navigate to Daily View',
        previewSubtitle: "View today's plan and tasks",
      };
    }
  }

  // 2. Theme Switching Commands
  if (lower === 'dark' || lower === 'dark mode' || lower === 'dark theme') {
    return {
      raw,
      intent: 'toggle_theme',
      isValid: true,
      title: 'Switch to Dark Mode',
      date: formatLocalDate(baseDate),
      themeTarget: 'dark',
      previewLabel: 'Theme: Daisy Dark',
      previewSubtitle: 'Switch workspace appearance to Dark theme',
    };
  }
  if (lower === 'light' || lower === 'light mode' || lower === 'light theme') {
    return {
      raw,
      intent: 'toggle_theme',
      isValid: true,
      title: 'Switch to Light Mode',
      date: formatLocalDate(baseDate),
      themeTarget: 'light',
      previewLabel: 'Theme: Daisy Light',
      previewSubtitle: 'Switch workspace appearance to Light theme',
    };
  }

  // 3. Deterministic [DATE] [TASK] Syntax Parser
  const targetDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  let dateMatched = false;
  let dateLength = 0;

  // Day names indexing: 0 = sunday, 1 = monday, ..., 6 = saturday
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const currentDay = baseDate.getDay();

  // Check prefix: "tomorrow", "today", "yesterday"
  if (lower.startsWith('tomorrow')) {
    targetDate.setDate(targetDate.getDate() + 1);
    dateMatched = true;
    dateLength = 'tomorrow'.length;
  } else if (lower.startsWith('today')) {
    dateMatched = true;
    dateLength = 'today'.length;
  } else if (lower.startsWith('yesterday')) {
    targetDate.setDate(targetDate.getDate() - 1);
    dateMatched = true;
    dateLength = 'yesterday'.length;
  } else {
    // Check "next <weekday>" vs "this <weekday>" vs "<weekday>"
    for (let i = 0; i < dayNames.length; i++) {
      const dName = dayNames[i];
      const nextRegex = new RegExp(`^next\\s+${dName}\\b`, 'i');
      const thisRegex = new RegExp(`^this\\s+${dName}\\b`, 'i');
      const directRegex = new RegExp(`^${dName}\\b`, 'i');

      const nextMatch = lower.match(nextRegex);
      if (nextMatch) {
        // "next <weekday>" specifically means the weekday of the FOLLOWING week!
        let diff = i - currentDay;
        if (diff <= 0) diff += 7; // jump to coming occurrence
        diff += 7; // jump to following week's occurrence
        targetDate.setDate(targetDate.getDate() + diff);
        dateMatched = true;
        dateLength = nextMatch[0].length;
        break;
      }

      const thisMatch = lower.match(thisRegex);
      if (thisMatch) {
        // "this <weekday>" means the upcoming occurrence in the current cycle
        let diff = i - currentDay;
        if (diff <= 0) diff += 7;
        targetDate.setDate(targetDate.getDate() + diff);
        dateMatched = true;
        dateLength = thisMatch[0].length;
        break;
      }

      const directMatch = lower.match(directRegex);
      if (directMatch) {
        // Plain "<weekday>" means the next upcoming occurrence
        let diff = i - currentDay;
        if (diff <= 0) diff += 7;
        targetDate.setDate(targetDate.getDate() + diff);
        dateMatched = true;
        dateLength = directMatch[0].length;
        break;
      }
    }

    // Check "in <N> days"
    if (!dateMatched) {
      const inDaysMatch = lower.match(/^in\s+(\d+)\s+days?\b/);
      if (inDaysMatch) {
        const daysToAdd = parseInt(inDaysMatch[1], 10);
        targetDate.setDate(targetDate.getDate() + daysToAdd);
        dateMatched = true;
        dateLength = inDaysMatch[0].length;
      }
    }
  }

  const resolvedDateStr = formatLocalDate(targetDate);

  // Extract task text
  let taskText = '';
  if (dateMatched) {
    taskText = raw.slice(dateLength).trim();
  } else {
    // If not starting with a date token, treat entire input as task for Today
    taskText = raw.trim();
  }

  // If user only typed a date token without any task following:
  if (dateMatched && !taskText) {
    return {
      raw,
      intent: 'incomplete_date',
      isValid: false,
      title: '',
      date: resolvedDateStr,
      previewLabel: 'Add a task after the date.',
      previewSubtitle: `e.g. "${raw} dbms assignment"`,
    };
  }

  // Format task title cleanly
  const formattedTitle = taskText
    .split(' ')
    .map((word, idx) => {
      const upperWord = word.toUpperCase();
      if (['DBMS', 'CP', 'DSA', 'OS', 'CN', 'OOP', 'AI', 'ML', 'API', 'UI', 'UX', 'SQL', 'C++'].includes(upperWord)) {
        return upperWord;
      }
      if (idx === 0) {
        return word.charAt(0).toUpperCase() + word.slice(1);
      }
      return word;
    })
    .join(' ');

  return {
    raw,
    intent: 'create_task',
    isValid: true,
    title: formattedTitle,
    date: resolvedDateStr,
    priority: 'medium',
    previewLabel: `Create Task: ${formattedTitle}`,
    previewSubtitle: `Scheduled for ${resolvedDateStr}`,
  };
}
