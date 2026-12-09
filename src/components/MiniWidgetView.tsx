import React from 'react';
import { Play, Pause, Maximize2 } from 'lucide-react';
import { Task, TimerMode } from '../types';
import { ThemeTokens } from '../utils/themes';
import { formatTime } from '../hooks/usePomodoro';
import { PixelKitty } from './PixelKitty';

interface MiniWidgetViewProps {
  theme: ThemeTokens;
  mode: TimerMode;
  isRunning: boolean;
  secondsLeft: number;
  progress: number;
  activeTask: Task | null;
  onToggle: () => void;
  onExpand: () => void;
}

export const MiniWidgetView: React.FC<MiniWidgetViewProps> = ({
  theme,
  mode,
  isRunning,
  secondsLeft,
  progress,
  activeTask,
  onToggle,
  onExpand,
}) => {
  const kittyMood = mode === 'focus' ? 'sleeping' : 'awake';

  return (
    <div
      className="app-drag relative flex h-full w-full flex-col justify-between overflow-hidden border-[3px] px-3 py-2"
      style={{
        backgroundColor: theme.wallPrimary,
        borderColor: theme.panelBorder,
      }}
    >
      {/* Top Row: Kitty + Task Label + Expand */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="app-no-drag shrink-0">
            <PixelKitty mood={kittyMood} size="mini" />
          </div>
          <div className="min-w-0">
            <span
              className="block font-silkscreen text-[8px] uppercase tracking-wider"
              style={{ color: theme.lcdHighlight }}
            >
              {mode === 'focus' ? 'Focus' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
            </span>
            <p
              className="truncate text-[11px] font-bold leading-tight"
              style={{ color: theme.lcdText }}
              title={activeTask?.title || 'Pixel Pomodoro'}
            >
              {activeTask ? activeTask.title : 'Cozy Focus Session'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExpand}
          title="Expand to Full Studio (M)"
          aria-label="Expand Window"
          className="app-no-drag pixel-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: theme.panelBg, color: theme.lcdText }}
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Bottom Row: LCD Countdown + Play/Pause */}
      <div className="flex items-center justify-between gap-2">
        <div
          className="flex flex-1 items-center justify-center rounded-xl border-2 py-1"
          style={{
            backgroundColor: theme.lcdBg,
            borderColor: theme.panelBorder,
          }}
        >
          <span
            className="font-pixel text-[18px] leading-none tracking-wider"
            style={{ color: theme.lcdText }}
          >
            {formatTime(secondsLeft)}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggle}
          title={isRunning ? 'Pause (Space)' : 'Start (Space)'}
          aria-label={isRunning ? 'Pause Timer' : 'Start Timer'}
          className="app-no-drag pixel-btn flex h-9 w-11 shrink-0 items-center justify-center rounded-xl text-white"
          style={{ background: theme.accentGradient }}
        >
          {isRunning ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="h-4 w-4 fill-current" />
          )}
        </button>
      </div>

      {/* Bottom Edge Progress Strip */}
      <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/50">
        <div
          className="h-full transition-all duration-200"
          style={{
            width: `${Math.round(progress * 100)}%`,
            backgroundColor: theme.lcdHighlight,
          }}
        />
      </div>
    </div>
  );
};
