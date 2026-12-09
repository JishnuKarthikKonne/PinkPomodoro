import React from 'react';
import { Minus, Square, Copy, X, Pin, PinOff, PictureInPicture2 } from 'lucide-react';
import { ThemeTokens } from '../utils/themes';

interface TitleBarProps {
  theme: ThemeTokens;
  alwaysOnTop: boolean;
  isMaximized: boolean;
  onToggleAlwaysOnTop: () => void;
  onEnterMiniMode: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onClose: () => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({
  theme,
  alwaysOnTop,
  isMaximized,
  onToggleAlwaysOnTop,
  onEnterMiniMode,
  onMinimize,
  onMaximize,
  onClose,
}) => {
  return (
    <header
      className="app-drag flex h-10 shrink-0 items-center justify-between border-b-[2.5px] px-3"
      style={{
        backgroundColor: theme.wallSecondary,
        borderColor: theme.panelBorder,
      }}
    >
      {/* Left Pixel Strawberry Logo & App Name */}
      <div className="flex items-center gap-2.5">
        <span
          className="inline-flex h-6 w-6 items-center justify-center rounded-md border-2 text-xs shadow-sm"
          style={{
            backgroundColor: theme.lcdBg,
            borderColor: theme.panelBorder,
          }}
        >
          {theme.badge}
        </span>
        <span
          className="font-pixel text-[11px] tracking-wider"
          style={{ color: theme.lcdText }}
        >
          PIXEL POMODORO
        </span>
        <span
          className="hidden sm:inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold"
          style={{
            backgroundColor: theme.pillBg,
            borderColor: theme.panelBorder,
            color: theme.lcdText,
          }}
        >
          cozy focus studio
        </span>
      </div>

      {/* Right Window Controls */}
      <div className="app-no-drag flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleAlwaysOnTop}
          title={alwaysOnTop ? 'Unpin Always-on-Top' : 'Pin Always-on-Top'}
          aria-label="Toggle Always on Top"
          className="pixel-btn flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-bold transition-colors"
          style={{
            backgroundColor: alwaysOnTop ? theme.accentSolid : theme.panelBg,
            color: alwaysOnTop ? '#FFFFFF' : theme.lcdText,
          }}
        >
          {alwaysOnTop ? <Pin className="h-3.5 w-3.5" /> : <PinOff className="h-3.5 w-3.5" />}
          <span className="hidden md:inline font-silkscreen text-[10px]">
            {alwaysOnTop ? 'PINNED' : 'PIN'}
          </span>
        </button>

        <button
          type="button"
          onClick={onEnterMiniMode}
          title="Mini-Widget Mode (M)"
          aria-label="Enter Mini-Widget Mode"
          className="pixel-btn flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-bold"
          style={{
            backgroundColor: theme.panelBg,
            color: theme.lcdText,
          }}
        >
          <PictureInPicture2 className="h-3.5 w-3.5" />
          <span className="hidden md:inline font-silkscreen text-[10px]">MINI</span>
        </button>

        <div className="mx-0.5 h-4 w-[2px] opacity-25" style={{ backgroundColor: theme.panelBorder }} />

        <button
          type="button"
          onClick={onMinimize}
          title="Minimize"
          aria-label="Minimize Window"
          className="pixel-btn flex h-7 w-7 items-center justify-center rounded-md"
          style={{ backgroundColor: theme.panelBg, color: theme.lcdText }}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onMaximize}
          title={isMaximized ? 'Restore' : 'Maximize'}
          aria-label="Maximize Window"
          className="pixel-btn flex h-7 w-7 items-center justify-center rounded-md"
          style={{ backgroundColor: theme.panelBg, color: theme.lcdText }}
        >
          {isMaximized ? <Copy className="h-3 w-3" /> : <Square className="h-3 w-3" />}
        </button>

        <button
          type="button"
          onClick={onClose}
          title="Close"
          aria-label="Close Window"
          className="pixel-btn flex h-7 w-7 items-center justify-center rounded-md text-white"
          style={{ backgroundColor: theme.accentSolid }}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
};
