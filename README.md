# FocusTracker Pro

FocusTracker Pro is a cross-platform desktop productivity application designed for students. It brings focus sessions, study planning, goals, analytics, assignments, attendance, CGPA tracking, fitness, and learning trackers into one workspace.

## Features

- **Dashboard** — overview of productivity and student progress
- **Pomodoro timer** — structured focus sessions
- **Calendar** — planning and schedule visibility
- **Analytics** — charts and productivity insights
- **Goals and achievements** — track targets and milestones
- **Assignment manager** — organize academic work
- **Attendance tracker** — monitor class attendance
- **CGPA tracker** — academic performance tracking
- **English tracker** — language-learning progress
- **Robotics & AI tracker** — technical learning progress
- **Fitness tracker** — health and activity goals
- **Settings** — personalize the application experience

## Tech Stack

- **Electron** — cross-platform desktop application shell
- **React** — user interface
- **TypeScript** — type-safe application code
- **Vite / electron-vite** — development and build tooling
- **Tailwind CSS** — styling
- **Zustand** — state management
- **React Router** — in-app navigation
- **Recharts** — analytics charts
- **Framer Motion** — UI animation
- **Lucide React** — icons

The codebase also includes a SQLite database layer design for focus sessions, daily statistics, and settings.

## Project Structure

```text
src/
├── main/       # Electron main process and database layer
├── preload/    # Secure preload bridge
└── renderer/   # React application
    └── src/
        ├── components/
        ├── lib/
        ├── pages/
        ├── stores/
        └── types/
```

## Getting Started

### Prerequisites

- Node.js 20
- npm

### Install

```bash
git clone https://github.com/nsingh24052006-del/FocusTracker-Pro.git
cd FocusTracker-Pro
npm install
```

### Run in Development

```bash
npm run dev
```

### Run the Web Preview

```bash
npm run dev:web
```

### Type Check

```bash
npm run typecheck
```

### Build

```bash
npm run build
```

### Preview the Build

```bash
npm run preview
```

## Packaging

Electron Builder configuration is included for:

- Windows: NSIS installer
- macOS: DMG and ZIP
- Linux: AppImage and DEB

## Current Status

FocusTracker Pro is an actively developed student project. The interface and feature modules are implemented across dashboard, planning, tracking, and analytics pages. The SQLite persistence layer is present in the codebase and is being integrated with the Electron main/preload process.

## Future Improvements

- Complete and test the SQLite persistence integration
- Add screenshots and a demo video
- Add automated tests
- Improve onboarding and data export/import
- Publish packaged releases for Windows, macOS, and Linux

## Author

**Narayan Singh**  
B.Tech Robotics & Artificial Intelligence, Thapar Institute of Engineering & Technology

- GitHub: https://github.com/nsingh24052006-del
- LinkedIn: https://www.linkedin.com/in/narayansingh-robotics

## License

MIT, as declared in `package.json`.
