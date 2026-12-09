import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSettings,
  SoundChannelId,
  StatsData,
  TabId,
  Task,
  TaskCategory,
  TimerMode,
} from './types';
import {
  computeStickers,
  getDateKey,
  getYesterdayKey,
  loadActiveTaskId,
  loadSettings,
  loadStats,
  loadTasks,
  normalizeStatsForToday,
  saveActiveTaskId,
  saveSettings,
  saveStats,
  saveTasks,
} from './utils/storage';
import { THEMES } from './utils/themes';
import { cozyAudio } from './utils/audio';
import { usePomodoro } from './hooks/usePomodoro';
import { TitleBar } from './components/TitleBar';
import { SideRail } from './components/SideRail';
import { StudyRoomBackdrop } from './components/StudyRoomBackdrop';
import { TimerView } from './components/TimerView';
import { MiniWidgetView } from './components/MiniWidgetView';
import { TasksView } from './components/TasksView';
import { StatsView } from './components/StatsView';
import { SettingsView } from './components/SettingsView';
import { BottomStatusBar } from './components/BottomStatusBar';
import { ConfettiBurst } from './components/ConfettiBurst';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('timer');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [activeTaskId, setActiveTaskId] = useState<string | null>(() => loadActiveTaskId());
  const [stats, setStats] = useState<StatsData>(() => loadStats());
  const [confettiKey, setConfettiKey] = useState(0);

  // Desktop window states
  const [isMiniMode, setIsMiniMode] = useState(false);
  const [alwaysOnTop, setAlwaysOnTop] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);

  const theme = THEMES[settings.theme] || THEMES.strawberry;
  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId) || null,
    [tasks, activeTaskId]
  );

  // Persist changes
  useEffect(() => {
    saveSettings(settings);
    cozyAudio.syncSoundConfig(settings.sounds);
  }, [settings]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveActiveTaskId(activeTaskId);
  }, [activeTaskId]);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  // Clean up Web Audio on unmount
  useEffect(() => {
    return () => {
      cozyAudio.dispose();
    };
  }, []);

  const notifyUser = useCallback((title: string, body: string) => {
    if (window.electronAPI?.isElectron) {
      window.electronAPI.showNativeNotification(title, body).catch(() => {});
    } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  }, []);

  const activeTaskIdRef = useRef(activeTaskId);
  activeTaskIdRef.current = activeTaskId;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const handleSessionComplete = useCallback(
    (completedMode: TimerMode, minutesCompleted: number) => {
      const muted = settingsRef.current.sounds.masterMuted;

      if (completedMode === 'focus') {
        cozyAudio.playFocusCompleteChime(muted);
        setConfettiKey((k) => k + 1);
        notifyUser(
          '🍓 Focus Session Complete!',
          'Great job! Time for a cozy break — kitty is proud of you!'
        );

        // Increment active task pomodoro progress
        const targetId = activeTaskIdRef.current;
        if (targetId) {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === targetId
                ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
                : t
            )
          );
        }

        // Update stats, streak, history, and stickers
        setStats((prevRaw) => {
          const prev = normalizeStatsForToday(prevRaw);
          const today = getDateKey();
          const yesterday = getYesterdayKey();
          const prevDayRec = prev.history[today] || {
            date: today,
            pomodoros: 0,
            focusMinutes: 0,
          };

          let nextStreak = prev.currentStreak;
          if (prev.lastActiveDate === today) {
            nextStreak = Math.max(1, prev.currentStreak);
          } else if (prev.lastActiveDate === yesterday) {
            nextStreak = prev.currentStreak + 1;
          } else {
            nextStreak = 1;
          }

          const nextTodayCount = prev.todayCount + 1;
          const updated: StatsData = {
            ...prev,
            todayDate: today,
            todayCount: nextTodayCount,
            totalPomodoros: prev.totalPomodoros + 1,
            totalFocusMinutes: prev.totalFocusMinutes + minutesCompleted,
            currentStreak: nextStreak,
            bestStreak: Math.max(prev.bestStreak, nextStreak),
            lastActiveDate: today,
            history: {
              ...prev.history,
              [today]: {
                date: today,
                pomodoros: prevDayRec.pomodoros + 1,
                focusMinutes: prevDayRec.focusMinutes + minutesCompleted,
              },
            },
          };
          updated.unlockedStickers = computeStickers(updated, nextTodayCount);
          return updated;
        });
      } else {
        cozyAudio.playBreakCompleteChime(muted);
        notifyUser('✨ Break Over!', 'Ready for another cozy focus session?');
      }
    },
    [notifyUser]
  );

  const pomodoro = usePomodoro({
    durations: settings.durations,
    autoStartBreaks: settings.autoStartBreaks,
    autoStartFocus: settings.autoStartFocus,
    longBreakInterval: settings.longBreakInterval,
    onSessionComplete: handleSessionComplete,
  });

  // Electron IPC lifecycle
  const toggleRef = useRef(pomodoro.toggle);
  toggleRef.current = pomodoro.toggle;

  useEffect(() => {
    const api = window.electronAPI;
    if (!api) return;

    api.isMaximized().then(setIsMaximized).catch(() => {});
    api.getAlwaysOnTop().then(setAlwaysOnTop).catch(() => {});

    const unsubMax = api.onMaximizeChange(setIsMaximized);
    const unsubMini = api.onMiniModeChange(setIsMiniMode);
    const unsubTray = api.onTrayToggleTimer(() => {
      toggleRef.current();
    });

    return () => {
      unsubMax();
      unsubMini();
      unsubTray();
    };
  }, []);

  const handleToggleMiniMode = useCallback(async () => {
    const next = !isMiniMode;
    if (window.electronAPI?.isElectron) {
      await window.electronAPI.setMiniMode(next);
    } else {
      setIsMiniMode(next);
    }
  }, [isMiniMode]);

  const handleToggleAlwaysOnTop = useCallback(async () => {
    if (window.electronAPI?.isElectron) {
      const next = await window.electronAPI.toggleAlwaysOnTop();
      setAlwaysOnTop(next);
    } else {
      setAlwaysOnTop((v) => !v);
    }
  }, []);

  // Global keyboard shortcuts (Space, R, M, 1/2/3)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        pomodoro.toggle();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        pomodoro.reset();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMiniMode();
      } else if (e.key === '1') {
        pomodoro.switchMode('focus');
      } else if (e.key === '2') {
        pomodoro.switchMode('shortBreak');
      } else if (e.key === '3') {
        pomodoro.switchMode('longBreak');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pomodoro, handleToggleMiniMode]);

  // Task handlers
  const handleAddTask = (title: string, category: TaskCategory, estimatedPomodoros: number) => {
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      category,
      estimatedPomodoros,
      completedPomodoros: 0,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
    if (!activeTaskId) {
      setActiveTaskId(newTask.id);
    }
  };

  const handleToggleTaskComplete = (id: string) => {
    let becameCompleted = false;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        becameCompleted = !t.completed;
        return { ...t, completed: !t.completed };
      })
    );

    if (becameCompleted) {
      cozyAudio.playTaskCompleteChime(settings.sounds.masterMuted);
      setConfettiKey((k) => k + 1);
      setStats((prev) => {
        const updated: StatsData = {
          ...prev,
          totalTasksCompleted: prev.totalTasksCompleted + 1,
        };
        updated.unlockedStickers = computeStickers(updated, prev.todayCount);
        return updated;
      });
    }
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (activeTaskId === id) {
      setActiveTaskId(null);
    }
  };

  const handleEditTask = (
    id: string,
    title: string,
    category: TaskCategory,
    estimatedPomodoros: number
  ) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, title, category, estimatedPomodoros } : t
      )
    );
  };

  const handleMoveTask = (id: string, direction: 'up' | 'down') => {
    setTasks((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  const handleToggleSoundChannel = (id: SoundChannelId) => {
    setSettings((prev) => ({
      ...prev,
      sounds: {
        ...prev.sounds,
        masterMuted: false,
        channels: {
          ...prev.sounds.channels,
          [id]: {
            ...prev.sounds.channels[id],
            enabled: !prev.sounds.channels[id].enabled,
          },
        },
      },
    }));
  };

  const themeVars = {
    '--panel-border': theme.panelBorder,
    '--gingham-a': theme.ginghamA,
    '--gingham-b': theme.ginghamB,
  } as React.CSSProperties;

  // Compact Floating Mini-Widget View (260x110)
  if (isMiniMode) {
    return (
      <div style={themeVars} className="flex h-full w-full items-center justify-center">
        <div className="h-[110px] w-[260px] overflow-hidden">
          <MiniWidgetView
            theme={theme}
            mode={pomodoro.mode}
            isRunning={pomodoro.isRunning}
            secondsLeft={pomodoro.secondsLeft}
            progress={pomodoro.progress}
            activeTask={activeTask}
            onToggle={pomodoro.toggle}
            onExpand={handleToggleMiniMode}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        ...themeVars,
        backgroundColor: theme.wallPrimary,
        borderColor: theme.panelBorder,
      }}
      className="flex h-full w-full flex-col overflow-hidden border-[2.5px]"
    >
      <ConfettiBurst triggerKey={confettiKey} />

      <TitleBar
        theme={theme}
        alwaysOnTop={alwaysOnTop}
        isMaximized={isMaximized}
        onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
        onEnterMiniMode={handleToggleMiniMode}
        onMinimize={() => window.electronAPI?.minimize()}
        onMaximize={() => window.electronAPI?.maximize()}
        onClose={() => window.electronAPI?.close()}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <SideRail
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          theme={theme}
          pendingTaskCount={tasks.filter((t) => !t.completed).length}
        />

        <main className="relative flex-1 overflow-hidden">
          <StudyRoomBackdrop theme={theme} skyMode={settings.skyMode} />

          {activeTab === 'timer' && (
            <TimerView
              theme={theme}
              mode={pomodoro.mode}
              isRunning={pomodoro.isRunning}
              secondsLeft={pomodoro.secondsLeft}
              progress={pomodoro.progress}
              cycleCount={pomodoro.cycleCount}
              longBreakInterval={settings.longBreakInterval}
              justCompletedMode={pomodoro.justCompletedMode}
              activeTask={activeTask}
              onToggle={pomodoro.toggle}
              onReset={pomodoro.reset}
              onSkip={pomodoro.skip}
              onSwitchMode={pomodoro.switchMode}
              onGoToTasks={() => setActiveTab('tasks')}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              theme={theme}
              tasks={tasks}
              activeTaskId={activeTaskId}
              onAddTask={handleAddTask}
              onToggleComplete={handleToggleTaskComplete}
              onDeleteTask={handleDeleteTask}
              onEditTask={handleEditTask}
              onMoveTask={handleMoveTask}
              onSelectActiveTask={(id) => {
                setActiveTaskId(id);
              }}
            />
          )}

          {activeTab === 'stats' && <StatsView theme={theme} stats={stats} />}

          {activeTab === 'settings' && (
            <SettingsView
              theme={theme}
              settings={settings}
              onUpdateSettings={setSettings}
            />
          )}
        </main>
      </div>

      <BottomStatusBar
        theme={theme}
        todayCount={stats.todayCount}
        sounds={settings.sounds}
        onToggleSoundChannel={handleToggleSoundChannel}
        onToggleMasterMute={() =>
          setSettings((prev) => ({
            ...prev,
            sounds: { ...prev.sounds, masterMuted: !prev.sounds.masterMuted },
          }))
        }
        onSkip={pomodoro.skip}
      />
    </div>
  );
}

export default App;
