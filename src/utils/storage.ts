import { AppSettings, StatsData, StickerId, Task } from '../types';

const KEYS = {
  SETTINGS: 'pixel_pomodoro_settings_v1',
  TASKS: 'pixel_pomodoro_tasks_v1',
  ACTIVE_TASK_ID: 'pixel_pomodoro_active_task_v1',
  STATS: 'pixel_pomodoro_stats_v1',
};

export function getDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(date: Date = new Date()): string {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getDateKey(prev);
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'strawberry',
  skyMode: 'auto',
  durations: {
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
  },
  autoStartBreaks: false,
  autoStartFocus: false,
  longBreakInterval: 4,
  sounds: {
    masterMuted: false,
    channels: {
      rain: { enabled: false, volume: 0.45 },
      cafe: { enabled: false, volume: 0.4 },
      fireplace: { enabled: false, volume: 0.35 },
      musicbox: { enabled: false, volume: 0.35 },
    },
  },
};

export const DEFAULT_TASKS: Task[] = [
  {
    id: 'welcome-task-1',
    title: 'Review cozy study notes',
    category: 'Study',
    estimatedPomodoros: 2,
    completedPomodoros: 0,
    completed: false,
    createdAt: Date.now(),
  },
  {
    id: 'welcome-task-2',
    title: 'Hydrate & stretch during break',
    category: 'Self-Care',
    estimatedPomodoros: 1,
    completedPomodoros: 0,
    completed: false,
    createdAt: Date.now() + 1,
  },
];

export const DEFAULT_STATS: StatsData = {
  todayCount: 0,
  todayDate: getDateKey(),
  totalPomodoros: 0,
  totalFocusMinutes: 0,
  totalTasksCompleted: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastActiveDate: null,
  history: {},
  unlockedStickers: [],
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      durations: {
        ...DEFAULT_SETTINGS.durations,
        ...(parsed.durations || {}),
      },
      sounds: {
        masterMuted: parsed.sounds?.masterMuted ?? DEFAULT_SETTINGS.sounds.masterMuted,
        channels: {
          rain: { ...DEFAULT_SETTINGS.sounds.channels.rain, ...(parsed.sounds?.channels?.rain || {}) },
          cafe: { ...DEFAULT_SETTINGS.sounds.channels.cafe, ...(parsed.sounds?.channels?.cafe || {}) },
          fireplace: { ...DEFAULT_SETTINGS.sounds.channels.fireplace, ...(parsed.sounds?.channels?.fireplace || {}) },
          musicbox: { ...DEFAULT_SETTINGS.sounds.channels.musicbox, ...(parsed.sounds?.channels?.musicbox || {}) },
        },
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(KEYS.TASKS);
    if (!raw) return DEFAULT_TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_TASKS;
  } catch {
    return DEFAULT_TASKS;
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
  } catch {
    // ignore
  }
}

export function loadActiveTaskId(): string | null {
  try {
    return localStorage.getItem(KEYS.ACTIVE_TASK_ID) || 'welcome-task-1';
  } catch {
    return null;
  }
}

export function saveActiveTaskId(id: string | null): void {
  try {
    if (id) localStorage.setItem(KEYS.ACTIVE_TASK_ID, id);
    else localStorage.removeItem(KEYS.ACTIVE_TASK_ID);
  } catch {
    // ignore
  }
}

export function normalizeStatsForToday(stats: StatsData): StatsData {
  const today = getDateKey();
  const yesterday = getYesterdayKey();
  let nextStreak = stats.currentStreak;
  if (stats.lastActiveDate && stats.lastActiveDate !== today && stats.lastActiveDate !== yesterday) {
    nextStreak = 0;
  }
  if (stats.todayDate !== today) {
    return {
      ...stats,
      todayDate: today,
      todayCount: stats.history[today]?.pomodoros || 0,
      currentStreak: nextStreak,
    };
  }
  return { ...stats, currentStreak: nextStreak };
}

export function loadStats(): StatsData {
  try {
    const raw = localStorage.getItem(KEYS.STATS);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<StatsData>;
    const merged: StatsData = {
      ...DEFAULT_STATS,
      ...parsed,
      history: parsed.history || {},
      unlockedStickers: Array.isArray(parsed.unlockedStickers) ? parsed.unlockedStickers : [],
    };
    return normalizeStatsForToday(merged);
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: StatsData): void {
  try {
    localStorage.setItem(KEYS.STATS, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function computeStickers(
  stats: StatsData,
  sessionCombo: number,
  now: Date = new Date()
): StickerId[] {
  const set = new Set<StickerId>(stats.unlockedStickers);
  if (stats.totalPomodoros >= 1) set.add('first-berry');
  if (stats.totalFocusMinutes >= 120) set.add('focus-queen');
  if (now.getHours() >= 21 || now.getHours() < 5) {
    if (stats.todayCount >= 1) set.add('night-owl');
  }
  if (stats.totalTasksCompleted >= 3) set.add('task-crusher');
  if (sessionCombo >= 4 || stats.todayCount >= 4) set.add('four-combo');
  if (stats.currentStreak >= 7 || stats.bestStreak >= 7) set.add('seven-streak');
  return Array.from(set);
}

export interface StickerMeta {
  id: StickerId;
  title: string;
  description: string;
  emoji: string;
  badgeColor: string;
}

export const STICKER_CATALOG: StickerMeta[] = [
  {
    id: 'first-berry',
    title: 'First Berry',
    description: 'Complete your very first Pomodoro session',
    emoji: '🍓',
    badgeColor: '#FFD1E3',
  },
  {
    id: 'focus-queen',
    title: '2-Hour Focus Queen',
    description: 'Accumulate 120 total minutes of deep focus',
    emoji: '👑',
    badgeColor: '#FFE5B4',
  },
  {
    id: 'night-owl',
    title: 'Night Owl',
    description: 'Complete a cozy focus session after 9 PM',
    emoji: '🌙',
    badgeColor: '#E8D5FF',
  },
  {
    id: 'task-crusher',
    title: 'Task Crusher',
    description: 'Check off 3 study to-do tasks',
    emoji: '🎀',
    badgeColor: '#FFC9DE',
  },
  {
    id: 'four-combo',
    title: '4-Pomodoro Combo',
    description: 'Finish 4 focus sessions in a single day',
    emoji: '✨',
    badgeColor: '#D6F5E3',
  },
  {
    id: 'seven-streak',
    title: '7-Day Streak',
    description: 'Keep your study streak alive for 7 days',
    emoji: '🌸',
    badgeColor: '#FFE0EC',
  },
];

export function getLast7DaysData(stats: StatsData): { label: string; date: string; pomodoros: number; minutes: number }[] {
  const result: { label: string; date: string; pomodoros: number; minutes: number }[] = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const base = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    const key = getDateKey(d);
    const rec = stats.history[key];
    result.push({
      label: i === 0 ? 'Today' : dayNames[d.getDay()],
      date: key,
      pomodoros: rec?.pomodoros || 0,
      minutes: rec?.focusMinutes || 0,
    });
  }
  return result;
}
