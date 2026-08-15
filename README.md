# 🌼 Daisy

**A calm desktop productivity companion for your day.**

[![Windows](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white)](https://github.com)
[![Electron](https://img.shields.io/badge/Electron-31-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Daisy is a lightweight Windows desktop productivity companion designed to keep your daily priorities front and center without cluttering your workspace. Built around a compact, always-accessible desktop widget and a focused calendar planner, Daisy helps you stay aware of your next scheduled event and daily tasks at a glance.

Traditional productivity tools often require keeping heavy browser tabs or complex window layouts open all day. Daisy operates as a quiet desktop companion: the floating widget sits calmly on your screen to show what is happening now and what is coming up next, allowing you to open the full planner only when you need to schedule or reflect.

---

## ✨ Features

- **Glanceable Desktop Widget**: A sleek, floating companion that displays your active/upcoming events, daily task progress, and quick actions.
- **Local Personal Calendar**: A distraction-free calendar for planning study sessions, lectures, contests, and personal reminders.
- **Daily Tasks & Progress**: Date-specific task checklist with instant completion tracking and a visual progress indicator.
- **Contest Planning**: Dedicated support for competitive programming and timed events with direct URL launcher links.
- **NOW / NEXT Live Engine**: Real-time indicator identifying current ongoing commitments and countdowns to upcoming events.
- **6 Curated Visual Themes**: Tailored color palettes crafted for day, night, study, and transparent glass desktop aesthetics.
- **100% Offline & Private**: All data is stored locally on your machine with zero external cloud accounts, OAuth logins, or remote tracking.
- **Windows Integration**: Native taskbar identity, single-instance protection, and optional auto-launch on system startup.

---

## 🖥️ Desktop Widget

The Daisy widget is built for instant visibility with minimal screen footprint:

- **Frameless & Draggable**: Freely position the widget anywhere on your desktop. Position is saved automatically across restarts.
- **Preset Sizing**: Switch seamlessly between three sizing options:
  - **Compact** (`300 × 420`)
  - **Standard** (`340 × 520`)
  - **Large** (`380 × 640`)
- **Always on Top**: Pin the widget above other windows while studying, coding, or working.
- **Independent Window Lifecycle**: The widget runs cleanly without cluttering your Windows taskbar with duplicate buttons.
- **Quick Expand**: Click the expand icon to open the full Daisy planner at any time.

---

## 📅 Calendar & Event Scheduling

Daisy includes a fast local calendar view designed for date-specific planning:

- **Quick Date Navigation**: Jump between days or open the interactive monthly date picker.
- **Event Management**: Create, edit, and delete scheduled commitments with precise start and end times or all-day flags.
- **Categorization**: Organize events with color-coded categories:
  - 🏆 **Contest**
  - 📚 **Study**
  - 🎓 **College**
  - 🔔 **Reminder**
  - 👤 **Personal**
  - 📌 **Other**

---

## 🏆 Contest Planning

Built with competitive programmers and students in mind, Daisy makes it easy to track upcoming rounds across platforms like Codeforces, LeetCode, AtCoder, and CodeChef:

- Schedule contest dates and exact start/end times.
- Attach direct contest URLs (e.g., `https://codeforces.com/contests/...`).
- Launch directly into your default browser with a single click from the widget or calendar.
- View live countdown badges when a contest is approaching or currently active.

---

## ✅ Tasks & Daily Planning

- **Date-Bound Todo List**: Keep each day's actionable checklist focused and manageable.
- **Priority Levels**: Flag items with Low, Medium, or High priority tags.
- **Live Progress Counter**: Monitor your daily completion percentage in real time.
- **Keyboard Friendly**: Quick input for adding tasks rapidly throughout your session.

---

## 🎨 Curated Themes

Daisy includes six handcrafted themes designed for various lighting conditions and focus environments:

| Theme | Aesthetic | Best For |
| :--- | :--- | :--- |
| **Daisy** 🌼 | Signature warm cream, golden yellow & sage accents | Warm daylight focus |
| **Clean Light** ☀️ | Crisp white surfaces with soft slate gray borders | Minimalist daytime work |
| **Deep Dark** 🌙 | Charcoal and warm dark slate tones | Low-light night sessions |
| **Professional Glass** ◼ | Translucent frosted glassmorphism with subtle backdrop blur | Modern desktop integration |
| **Focus Forest** 🌿 | Deep evergreen and muted teal tones | Deep work and study flow |
| **Midnight Bloom** 🌌 | Deep navy, indigo, and soft lavender accents | Late-night coding |

---

## 💾 Privacy & Local Storage

Daisy adheres strictly to a local-first architecture:

- **No Cloud Required**: No accounts, logins, or remote server dependencies.
- **No Third-Party Calendar Connections**: Does not connect to external calendar APIs or require OAuth credentials.
- **Local Persistence**: Tasks, events, and user settings are persisted in a single clean JSON document located in your Windows AppData directory:
  ```
  %APPDATA%\Daisy\daisy_db.json
  ```
- **Portable**: Backing up or transferring your schedule is as simple as copying `daisy_db.json`.

---

## 🚀 Installation

### Windows Installer (Recommended)
1. Download **`Daisy-Setup-1.0.0.exe`** from the [Releases](https://github.com) page.
2. Run the installer and choose your preferred installation directory.
3. Launch Daisy from the Desktop shortcut or Start Menu.
4. The floating widget will appear on your desktop ready for use.

### Portable Executable
1. Download **`Daisy-Portable-1.0.0.exe`**.
2. Place it in any folder and run directly—no administrative installation required.

---

## ⚙️ Windows Startup Behavior

Daisy can start automatically with Windows so your daily companion is ready when you log in:

- When enabled, only the lightweight Desktop Widget launches automatically; the Main Planner window stays closed until summoned.
- Toggle this behavior anytime from:
  ```
  Main App → Settings Tab → Start Daisy with Windows (ON / OFF)
  ```

---

## 🛠️ Development

### Prerequisites
- **Node.js** (v18.0.0 or higher recommended)
- **npm** (v9.0.0 or higher)
- **Windows OS** (for native window and taskbar integration)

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

# Package Windows NSIS installer and portable executable
npm run dist
```

---

## 📦 Building for Windows

To build distributable Windows binaries locally:

```bash
npm run dist
```

This compiles the production Vite bundle and uses `electron-builder` to output the following artifacts into the `release/` directory:

- `release/Daisy-Setup-1.0.0.exe` (NSIS Installer)
- `release/Daisy-Portable-1.0.0.exe` (Standalone Portable Binary)

---

## 🧰 Tech Stack

- **Runtime**: [Electron 31](https://www.electronjs.org/)
- **UI Library**: [React 18](https://react.dev/)
- **Language**: [TypeScript 5](https://www.typescriptlang.org/)
- **Build Tool**: [Vite 5](https://vitejs.dev/) with `vite-plugin-electron`
- **Styling**: [Tailwind CSS 3](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Packaging**: [Electron Builder 24](https://www.electron.build/)

---

## 📁 Project Structure

```
Daisy/
├── build/                 # Application icon assets (icon.ico)
├── public/                # Static renderer assets
├── src/
│   ├── main/              # Electron main process
│   │   ├── database.ts    # Local JSON database engine
│   │   ├── index.ts       # Application lifecycle & IPC dispatch
│   │   ├── services/      # Local calendar & event query service
│   │   └── windows/       # MainWindow & WidgetWindow constructors
│   ├── preload/           # Context bridge & secure IPC API
│   ├── renderer/          # React frontend application
│   │   └── src/
│   │       ├── components/ # Widget, Calendar, Tasks & Settings views
│   │       ├── theme.ts    # 6 Curated theme definitions & tokens
│   │       ├── App.tsx     # Window routing & state management
│   │       └── main.tsx    # React root mount
│   └── shared/            # Shared TypeScript interfaces & utilities
├── tests/                 # Local test suites (calendar & utility tests)
├── package.json           # Scripts, dependencies, and build config
├── tsconfig.json          # TypeScript compiler configuration
├── vite.config.ts         # Vite build configuration
└── README.md
```

---

## 🤝 Contributing

Contributions, feedback, and bug reports are welcome:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`.
3. Commit your changes: `git commit -m "Add feature description"`.
4. Ensure all tests pass: `npm test && npm run typecheck`.
5. Push to your branch: `git push origin feature/your-feature-name`.
6. Open a Pull Request.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
