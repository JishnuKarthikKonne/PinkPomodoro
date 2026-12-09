export type TabId = 'timer' | 'tasks' | 'stats' | 'settings';

export type ThemeId = 'strawberry' | 'sakura' | 'lavender';

export type SkyMode = 'auto' | 'day' | 'sunset' | 'starry';

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export type TaskCategory = 'Study' | 'Coding' | 'Reading' | 'Self-Care';

export type SoundChannelId = 'rain' | 'cafe' | 'fireplace' | 'musicbox';

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  estimatedPomodoros: number;
  completedPomodoros: number;
  completed: boolean;
  createdAt: number;
}

export interface DurationsConfig {
  focus: number; // minutes (1-120)
  shortBreak: number;
  longBreak: number;
}

export interface SoundConfig {
  masterMuted: boolean;
  channels: Record<SoundChannelId, { enabled: boolean; volume: number }>;
}

export interface AppSettings {
  theme: ThemeId;
  skyMode: SkyMode;
  durations: DurationsConfig;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  longBreakInterval: number; // 2-8
  sounds: SoundConfig;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  pomodoros: number;
  focusMinutes: number;
}

export type StickerId =
  | 'first-berry'
  | 'focus-queen'
  | 'night-owl'
  | 'task-crusher'
  | 'four-combo'
  | 'seven-streak';

export interface StatsData {
  todayCount: number;
  todayDate: string;
  totalPomodoros: number;
  totalFocusMinutes: number;
  totalTasksCompleted: number;
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string | null;
  history: Record<string, DailyRecord>;
  unlockedStickers: StickerId[];
}

export interface ElectronAPI {
  isElectron: boolean;
  minimize: () => Promise<void>;
  maximize: () => Promise<boolean>;
  isMaximized: () => Promise<boolean>;
  close: () => Promise<void>;
  toggleAlwaysOnTop: () => Promise<boolean>;
  getAlwaysOnTop: () => Promise<boolean>;
  setMiniMode: (enabled: boolean) => Promise<boolean>;
  showNativeNotification: (title: string, body: string) => Promise<boolean>;
  onMaximizeChange: (cb: (isMax: boolean) => void) => () => void;
  onMiniModeChange: (cb: (isMini: boolean) => void) => () => void;
  onTrayToggleTimer: (cb: () => void) => () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
