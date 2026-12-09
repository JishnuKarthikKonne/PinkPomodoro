# 🍓 Pixel Pomodoro

A cozy, pastel-pink retro pixel-art Windows desktop focus timer built with **Electron**, **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS**.

> **Why I built this:** A friend asked me to build a cute, cozy study timer like this—so I put together **Pixel Pomodoro** as a distraction-free, offline-ready Windows desktop app complete with a sleeping pixel kitty, ambient soundscapes, study tasks, and kawaii sticker rewards.

---

## ✨ Features

- **Cozy Pixel Study Room**: Animated pastel window skyline (`Day Blush`, `Sunset Rose`, `Starry Lilac`), swaying curtains, bookshelf, potted plant, gingham desk, and an interactive pixel kitty that naps during focus sessions and celebrates on breaks.
- **Drift-Free Pomodoro Engine**: Uses `Date.now()` delta timestamps so countdowns stay accurate even when minimized, with customizable `Focus`, `Short Break`, and `Long Break` durations (`1–120` min), auto-start toggles, and keyboard shortcuts (`Space`, `R`, `M`, `1/2/3`).
- **Floating Mini-Widget Mode**: Compact draggable `260×110` always-on-top pill showing the kitty, active task, live countdown, and play/pause controls.
- **Study To-Do List**: Create, edit, reorder, categorize (`Study`, `Coding`, `Reading`, `Self-Care`), track `1–6 🍓` Pomodoro estimates, and set a Current Focus Goal.
- **Built-In Offline Soundscapes**: Procedural Web Audio API sound synthesizer (*Soft Rain on Window*, *Cozy Café & Page Turns*, *Warm Fireplace*, *Dreamy Music Box*) plus music-box completion chimes—no external MP3 files needed.
- **Stats & Kawaii Stickers**: Persistent `localStorage` tracking for today's strawberry count, total focus hours, day streaks, a 7-day chart, and 6 unlockable achievement stickers.
- **3 Switchable Themes**: *Cozy Pixel Strawberry*, *Sakura Milk Tea*, and *Dreamy Lavender Pink*.
- **100% Offline Ready**: Fonts (`Press Start 2P`, `Silkscreen`, `Quicksand`) and custom pink strawberry icons are bundled locally for Windows NSIS installer builds (`Setup.exe`).

---

## 🛠️ Tech Stack

- **Desktop**: Electron, `electron-builder` (Windows x64 NSIS)
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React
- **Audio**: Native Web Audio API synthesizer

---

## 🚀 Local Development & Packaging

```powershell
# Install dependencies
npm install

# Run Vite + Electron in development
npm run dev:electron

# Build production bundle (TypeScript + Vite)
npm run build

# Package Windows x64 NSIS Installer (dist-electron\Pixel Pomodoro Setup 1.0.0.exe)
npm run dist
```
