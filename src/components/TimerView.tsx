import React from 'react';
import { Play, Pause, RotateCcw, SkipForward, Target } from 'lucide-react';
import { Task, TimerMode } from '../types';
import { ThemeTokens } from '../utils/themes';
import { formatTime } from '../hooks/usePomodoro';
import { PixelKitty } from './PixelKitty';

interface TimerViewProps {
  theme: ThemeTokens;
  mode: TimerMode;
  isRunning: boolean;
  secondsLeft: number;
  progress: number;
  cycleCount: number;
  longBreakInterval: number;
  justCompletedMode: TimerMode | null;
  activeTask: Task | null;
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
  onSwitchMode: (mode: TimerMode) => void;
  onGoToTasks: () => void;
}

const MODE_LABELS: { id: TimerMode; label: string; keyHint: string }[] = [
  { id: 'focus', label: 'Focus', keyHint: '1' },
  { id: 'shortBreak', label: 'Short Break', keyHint: '2' },
  { id: 'longBreak', label: 'Long Break', keyHint: '3' },
];

export const TimerView: React.FC<TimerViewProps> = ({
  theme,
  mode,
  isRunning,
  secondsLeft,
  progress,
  cycleCount,
  longBreakInterval,
  justCompletedMode,
  activeTask,
  onToggle,
  onReset,
  onSkip,
  onSwitchMode,
  onGoToTasks,
}) => {
  const kittyMood = mode === 'focus' && !justCompletedMode ? 'sleeping' : 'awake';
  const radius = 122;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-4 py-2">
      {/* Mode Switcher Pills */}
      <div
        className="pixel-box mb-3 flex items-center gap-1.5 rounded-full p-1.5"
        style={{ backgroundColor: theme.panelBg }}
      >
        {MODE_LABELS.map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSwitchMode(item.id)}
              title={`Switch to ${item.label} (Key ${item.keyHint})`}
              className="rounded-full px-3 py-1 font-silkscreen text-[11px] font-bold transition-all"
              style={{
                background: active ? theme.accentGradient : 'transparent',
                color: active ? '#FFFFFF' : theme.lcdText,
                border: active ? `2px solid ${theme.panelBorder}` : '2px solid transparent',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Centerpiece: Sleeping Kitty + Glossy Strawberry/Tomato Timer + Progress Ring */}
      <div className="relative flex flex-col items-center">
        {/* Kitty perched snugly on top of the timer leaves */}
        <div className="-mb-3 z-20">
          <PixelKitty mood={kittyMood} size="normal" />
        </div>

        {/* Progress Ring & Glossy Berry Body */}
        <div className="relative flex items-center justify-center">
          {/* Animated SVG Progress Ring */}
          <svg
            width="276"
            height="252"
            viewBox="0 0 276 252"
            className="pointer-events-none absolute -top-2"
          >
            <circle
              cx="138"
              cy="130"
              r={radius}
              fill="none"
              stroke={theme.panelBg}
              strokeOpacity="0.65"
              strokeWidth="8"
            />
            <circle
              cx="138"
              cy="130"
              r={radius}
              fill="none"
              stroke={theme.lcdHighlight}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 138 130)"
              style={{ transition: 'stroke-dashoffset 250ms linear' }}
            />
          </svg>

          {/* Glossy Pixel Berry / Tomato Timer Body */}
          <div
            className="relative flex h-[230px] w-[262px] flex-col items-center justify-between rounded-[48%_48%_44%_44%] border-[3.5px] px-5 pb-4 pt-5 shadow-[0_10px_22px_rgba(158,25,70,0.28)]"
            style={{
              background: theme.accentGradient,
              borderColor: theme.panelBorder,
            }}
          >
            {/* Green Pixel Leaves Crown */}
            <svg
              width="96"
              height="26"
              viewBox="0 0 32 9"
              shapeRendering="crispEdges"
              className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2"
            >
              <rect x="4" y="4" width="6" height="3" fill="#46A864" />
              <rect x="8" y="2" width="7" height="4" fill="#5CC87B" />
              <rect x="14" y="1" width="4" height="6" fill="#2E7D4F" />
              <rect x="17" y="2" width="7" height="4" fill="#5CC87B" />
              <rect x="22" y="4" width="6" height="3" fill="#46A864" />
              <rect x="15" y="0" width="2" height="2" fill="#7BE098" />
            </svg>

            {/* Glossy Highlight & Cute Strawberry Seeds */}
            <div className="pointer-events-none absolute left-6 top-6 h-5 w-11 -rotate-12 rounded-full bg-white/35" />
            <div className="pointer-events-none absolute right-7 top-10 h-2 w-2 rounded-full bg-[#FFF0F5]/60" />
            <div className="pointer-events-none absolute left-7 bottom-12 h-2 w-2 rounded-full bg-[#FFF0F5]/60" />
            <div className="pointer-events-none absolute right-8 bottom-10 h-2 w-2 rounded-full bg-[#FFF0F5]/60" />

            {/* Cycle Progress Dots */}
            <div className="mt-1 flex items-center gap-1.5">
              {Array.from({ length: Math.max(2, longBreakInterval) }).map((_, idx) => {
                const filled = idx < cycleCount % Math.max(2, longBreakInterval);
                return (
                  <span
                    key={idx}
                    className="h-2 w-2 rounded-full border"
                    style={{
                      backgroundColor: filled ? '#FFF0F5' : 'rgba(89, 28, 54, 0.25)',
                      borderColor: theme.panelBorder,
                    }}
                  />
                );
              })}
            </div>

            {/* Retro LCD Clock Display */}
            <div
              className="flex w-full flex-col items-center rounded-2xl border-[3px] px-4 py-3 shadow-inner"
              style={{
                backgroundColor: theme.lcdBg,
                borderColor: theme.panelBorder,
              }}
            >
              <div className="mb-1 flex w-full items-center justify-between text-[9px] font-bold">
                <span className="font-silkscreen uppercase tracking-wider" style={{ color: theme.lcdText }}>
                  {mode === 'focus' ? 'FOCUS' : mode === 'shortBreak' ? 'SHORT BREAK' : 'LONG BREAK'}
                </span>
                <span
                  className="font-silkscreen"
                  style={{ color: isRunning ? theme.lcdHighlight : theme.lcdText }}
                >
                  {isRunning ? '● LIVE' : '❚❚ READY'}
                </span>
              </div>
              <div
                className="font-pixel text-[30px] leading-none tracking-wider"
                style={{ color: theme.lcdText }}
              >
                {formatTime(secondsLeft)}
              </div>
            </div>

            {/* Tactile Control Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onReset}
                title="Reset Timer (R)"
                aria-label="Reset Timer"
                className="pixel-btn flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: theme.panelBg, color: theme.lcdText }}
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onToggle}
                title="Start / Pause (Space)"
                className="pixel-btn flex h-9 items-center gap-1.5 rounded-xl px-4 font-pixel text-[10px]"
                style={{
                  backgroundColor: isRunning ? '#FFF0F5' : '#FFF7FA',
                  color: isRunning ? theme.lcdHighlight : theme.lcdText,
                }}
              >
                {isRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>PAUSE</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>START</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onSkip}
                title="Skip to Next Phase"
                aria-label="Skip Session"
                className="pixel-btn flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: theme.panelBg, color: theme.lcdText }}
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Task Banner beneath the Timer */}
      <button
        type="button"
        onClick={onGoToTasks}
        className="pixel-box mt-4 flex max-w-md items-center gap-2.5 rounded-2xl px-4 py-2 text-left transition-transform hover:scale-[1.01]"
        style={{ backgroundColor: theme.panelBg }}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2"
          style={{ backgroundColor: theme.pillBg, borderColor: theme.panelBorder }}
        >
          <Target className="h-4 w-4" style={{ color: theme.lcdHighlight }} />
        </span>
        {activeTask ? (
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-silkscreen text-[9px] uppercase opacity-75" style={{ color: theme.lcdText }}>
                Current Focus Goal
              </span>
              <span
                className="rounded-full px-1.5 py-0.5 text-[9px] font-bold"
                style={{ backgroundColor: theme.pillBg, color: theme.lcdText }}
              >
                {activeTask.category}
              </span>
            </div>
            <p className="truncate text-xs font-bold" style={{ color: theme.lcdText }}>
              {activeTask.title}{' '}
              <span className="ml-1 font-silkscreen text-[10px]" style={{ color: theme.lcdHighlight }}>
                ({activeTask.completedPomodoros}/{activeTask.estimatedPomodoros} 🍓)
              </span>
            </p>
          </div>
        ) : (
          <div className="text-xs font-bold" style={{ color: theme.lcdText }}>
            Pick a study goal in the <span className="underline">Tasks</span> tab 🍓
          </div>
        )}
      </button>
    </div>
  );
};
