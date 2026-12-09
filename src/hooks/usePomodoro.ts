import { useCallback, useEffect, useRef, useState } from 'react';
import { DurationsConfig, TimerMode } from '../types';

interface UsePomodoroOptions {
  durations: DurationsConfig;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  longBreakInterval: number;
  onSessionComplete: (completedMode: TimerMode, minutesCompleted: number) => void;
}

export function usePomodoro({
  durations,
  autoStartBreaks,
  autoStartFocus,
  longBreakInterval,
  onSessionComplete,
}: UsePomodoroOptions) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(durations.focus * 60);
  const [cycleCount, setCycleCount] = useState(0);
  const [justCompletedMode, setJustCompletedMode] = useState<TimerMode | null>(null);

  const endTimeRef = useRef<number | null>(null);
  const completedGuardRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onSessionComplete);
  onCompleteRef.current = onSessionComplete;

  const getDurationSeconds = useCallback(
    (targetMode: TimerMode) => {
      const mins =
        targetMode === 'focus'
          ? durations.focus
          : targetMode === 'shortBreak'
            ? durations.shortBreak
            : durations.longBreak;
      return Math.max(1, Math.min(120, Math.round(mins))) * 60;
    },
    [durations]
  );

  // Sync duration when settings change while paused at full time
  const prevDurationsRef = useRef(durations);
  useEffect(() => {
    const prev = prevDurationsRef.current;
    prevDurationsRef.current = durations;
    if (!isRunning) {
      const prevFull =
        (mode === 'focus'
          ? prev.focus
          : mode === 'shortBreak'
            ? prev.shortBreak
            : prev.longBreak) * 60;
      if (secondsLeft === prevFull) {
        setSecondsLeft(getDurationSeconds(mode));
      }
    }
  }, [durations, mode, isRunning, secondsLeft, getDurationSeconds]);

  const switchMode = useCallback(
    (nextMode: TimerMode, autoStart = false) => {
      completedGuardRef.current = false;
      setMode(nextMode);
      const nextSec = getDurationSeconds(nextMode);
      setSecondsLeft(nextSec);
      if (autoStart) {
        endTimeRef.current = Date.now() + nextSec * 1000;
        setIsRunning(true);
      } else {
        endTimeRef.current = null;
        setIsRunning(false);
      }
    },
    [getDurationSeconds]
  );

  const start = useCallback(() => {
    setJustCompletedMode(null);
    completedGuardRef.current = false;
    setIsRunning((prev) => {
      if (prev) return true;
      endTimeRef.current = Date.now() + secondsLeft * 1000;
      return true;
    });
  }, [secondsLeft]);

  const pause = useCallback(() => {
    setIsRunning((prev) => {
      if (!prev) return false;
      if (endTimeRef.current !== null) {
        const rem = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
        setSecondsLeft(rem);
      }
      endTimeRef.current = null;
      return false;
    });
  }, []);

  const toggle = useCallback(() => {
    if (isRunning) pause();
    else start();
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    setJustCompletedMode(null);
    completedGuardRef.current = false;
    endTimeRef.current = null;
    setIsRunning(false);
    setSecondsLeft(getDurationSeconds(mode));
  }, [getDurationSeconds, mode]);

  const advanceNext = useCallback(
    (wasSkipped: boolean) => {
      if (!wasSkipped) {
        const mins =
          mode === 'focus'
            ? durations.focus
            : mode === 'shortBreak'
              ? durations.shortBreak
              : durations.longBreak;
        setJustCompletedMode(mode);
        onCompleteRef.current(mode, mins);
      } else {
        setJustCompletedMode(null);
      }

      if (mode === 'focus') {
        const nextCycle = wasSkipped ? cycleCount : cycleCount + 1;
        setCycleCount(nextCycle);
        const isLong = nextCycle > 0 && nextCycle % Math.max(2, longBreakInterval) === 0;
        const nextBreak: TimerMode = isLong ? 'longBreak' : 'shortBreak';
        switchMode(nextBreak, !wasSkipped && autoStartBreaks);
      } else {
        switchMode('focus', !wasSkipped && autoStartFocus);
      }
    },
    [mode, durations, cycleCount, longBreakInterval, switchMode, autoStartBreaks, autoStartFocus]
  );

  const skip = useCallback(() => {
    advanceNext(true);
  }, [advanceNext]);

  // Drift-free Date.now() delta timer loop
  useEffect(() => {
    if (!isRunning) return;
    if (endTimeRef.current === null) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    const tick = () => {
      if (endTimeRef.current === null || completedGuardRef.current) return;
      const remainingMs = endTimeRef.current - Date.now();
      const nextSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
      setSecondsLeft((prev) => (prev !== nextSeconds ? nextSeconds : prev));
      if (remainingMs <= 0 && !completedGuardRef.current) {
        completedGuardRef.current = true;
        endTimeRef.current = null;
        setIsRunning(false);
        advanceNext(false);
      }
    };

    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [isRunning, advanceNext, secondsLeft]);

  const totalSeconds = getDurationSeconds(mode);
  const progress = totalSeconds > 0 ? Math.min(1, Math.max(0, (totalSeconds - secondsLeft) / totalSeconds)) : 0;

  return {
    mode,
    isRunning,
    secondsLeft,
    totalSeconds,
    progress,
    cycleCount,
    justCompletedMode,
    clearJustCompleted: () => setJustCompletedMode(null),
    start,
    pause,
    toggle,
    reset,
    skip,
    switchMode: (m: TimerMode) => {
      setJustCompletedMode(null);
      switchMode(m, false);
    },
  };
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
