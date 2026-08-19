# 🌼 Daisy

**A calm, local-first desktop productivity companion for Windows.**

[![Windows](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white)](https://github.com/Prathamesh-Prabhu/Daisy)
[![Electron](https://img.shields.io/badge/Electron-31-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Daisy is a Windows desktop productivity workspace designed around a compact, always-accessible desktop widget and a focused workspace planner. It keeps your daily tasks, scheduled commitments, and competitive programming rounds visible without cluttering your workflow.

All data is stored **100% locally on your machine** with zero external cloud accounts, OAuth logins, or remote tracking.

---

## ✨ Features

- **Glanceable Desktop Widget**: A floating desktop companion displaying your live/upcoming schedule, daily task progress, and quick task creation.
- **Local Personal Calendar**: A distraction-free calendar for planning study sessions, lectures, contests, and personal reminders.
- **Daily Tasks & Progress**: Date-bound actionable checklist with instant toggle completion and visual progress tracking.
- **Editable Recurring Daily Template**: Define recurring daily habits and tasks that propagate across all dates with full edit synchronization.
- **Global `Ctrl + Space` Command Palette**: Quick launcher with a deterministic `[DATE] [TASK]` natural language parser (`tomorrow DBMS`, `friday finish assignment`, `next friday CP contest`, `tuesday C++ practice`).
- **Contest Planning**: Dedicated support for competitive programming rounds (Codeforces, LeetCode, AtCoder, CodeChef) with direct browser launch links.
- **NOW / NEXT Live Engine**: Real-time indicator identifying current ongoing commitments and countdowns to upcoming events.
- **Background Event Reminders**: Multi-stage alerts with configurable global reminder intervals and native Windows desktop notifications.
- **Light & Dark Neo-Brutalist Aesthetics**: High-contrast, typography-driven visual theme with instant switching.
- **Widget ↔ Main App Synchronization**: Two-way state synchronization over local Electron IPC channels.

---

## 🖥️ Desktop Widget

- **Frameless & Draggable**: Freely position the widget anywhere on your desktop. Position and size are preserved automatically.
- **Preset Sizing**:
  - **Compact** (`300 × 420`)
  - **Standard** (`340 × 520`)
  - **Large** (`380 × 640`)
- **Always on Top**: Pin the widget above other windows while coding, studying, or gaming.
- **Direct Event Navigation**: Clicking `+ Event` in the widget focuses the Main App and opens the full event creator on the Calendar tab.
- **Inline Quick Task Add**: Add tasks directly to today or any selected date from inside the widget.

---

## ⌨️ Command Palette (`Ctrl + Space`)

Press **`Ctrl + Space`** anywhere in Daisy to open the Command Palette. Type a command using the deterministic format:

```text
[DATE] [TASK]
```

### Examples:
- `tomorrow dbms assignment` → Adds "DBMS assignment" for tomorrow.
- `friday submit code` → Adds "Submit code" for this coming Friday.
- `next friday cp round` → Adds "CP round" for Friday of the following week.
- `tuesday c++ practice` → Adds "C++ practice" for this coming Tuesday.
- `next tuesday revision` → Adds "Revision" for Tuesday of the following week.
- `today solve 3 graph problems` → Adds "Solve 3 graph problems" for today.

---

## 🔔 Background Event Reminders

Daisy calculates multi-stage event reminders using a clean separation of concerns:

- **Per-Event Lead Time**: Configures when the first reminder fires (e.g. `5m`, `10m`, `15m`, `30m`, `1h before`).
- **Global Reminder Interval**: Configured in **Settings** (e.g. `1m`, `2m`, `3m`, `5m`, `10m`, `15m`, `30m`) to control spacing between repeated alerts.
- **Native Windows Notifications**: Displays native Windows notification toasts with custom sound profiles (`Digital Chime`, `Liquid Drop`, `Electric Zap`).

---

## 💾 Local-First Persistence

- **No Cloud Required**: No accounts, logins, or remote server dependencies.
- **Single Source of Truth**: All tasks, events, templates, and settings are saved locally in:
  ```text
  %APPDATA%\Daisy\daisy_db.json
  ```
- **Safe Migrations**: Automatic schema versioning preserves user data across app updates.

---

## 🛠️ Development

### Prerequisites
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher)
- **Windows OS**

### Setup & Commands

```bash
# Clone the repository
git clone https://github.com/Prathamesh-Prabhu/Daisy.git
cd Daisy

# Install dependencies
npm install

# Start Vite & Electron in development mode
npm run dev

# Run automated test suites
npm test

# Type-check TypeScript codebase
npm run typecheck

# Build renderer and main bundles
npm run build

# Package Windows installer and portable executable
npm run dist
```

---

## 📦 Building for Windows

To build production binaries:

```bash
npm run dist
```

This generates distributable Windows packages in the `release/` directory:
- `release/Daisy-Setup-1.0.0.exe` (NSIS Installer)
- `release/Daisy-Portable-1.0.0.exe` (Standalone Portable Binary)

---

## 🧰 Tech Stack

- **Runtime**: [Electron 31](https://www.electronjs.org/)
- **UI Framework**: [React 18](https://react.dev/)
- **Language**: [TypeScript 5](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 5](https://vitejs.dev/) with `vite-plugin-electron`
- **Styling**: [Tailwind CSS 3](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Packaging**: [Electron Builder 24](https://www.electron.build/)

---

## 📁 Project Structure

```text
Daisy/
├── build/                 # Application icons (icon.ico, icon.png)
├── public/                # Static public assets
├── src/
│   ├── main/              # Electron main process
│   │   ├── database.ts    # Local-first JSON database engine
│   │   ├── index.ts       # Main entry & IPC handler registration
│   │   ├── services/      # ReminderScheduler & CalendarService
│   │   └── windows/       # MainWindow, WidgetWindow & CommandWindow constructors
│   ├── preload/           # Context bridge & secure IPC API
│   ├── renderer/          # React frontend application
│   │   └── src/
│   │       ├── components/
│   │       │   ├── Calendar/       # Calendar view, popover, add event modal
│   │       │   ├── CommandPalette/ # Ctrl + Space launcher & parser
│   │       │   ├── Common/         # Brand logo & reusable UI elements
│   │       │   ├── MainApp/        # Today, Tasks, Calendar, Templates, Settings
│   │       │   └── Widget/         # Floating desktop widget view
│   │       ├── services/           # Web Audio chime service
│   │       ├── styles/             # Tailwind globals & fonts
│   │       └── theme.ts            # Light and Dark Neo-Brutalist themes
│   └── shared/            # Shared TypeScript interfaces & date utilities
├── stitchdesigns/         # Reference UI prototypes & screen assets
├── tests/                 # Local test suites (parser, calendar, reminders, template)
├── .env.example           # Environment template
├── .gitignore             # Git ignore rules
├── package.json           # Scripts, dependencies, and build config
├── tsconfig.json          # TypeScript compiler configuration
├── vite.config.ts         # Vite build configuration
└── README.md
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
