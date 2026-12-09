import React from 'react';
import { Flame, Clock, Sparkles, Lock } from 'lucide-react';
import { StatsData } from '../types';
import { getLast7DaysData, STICKER_CATALOG } from '../utils/storage';
import { ThemeTokens } from '../utils/themes';

interface StatsViewProps {
  theme: ThemeTokens;
  stats: StatsData;
}

export const StatsView: React.FC<StatsViewProps> = ({ theme, stats }) => {
  const days = getLast7DaysData(stats);
  const maxPomodoros = Math.max(4, ...days.map((d) => d.pomodoros));
  const totalHours = (stats.totalFocusMinutes / 60).toFixed(1);

  return (
    <div className="pastel-scroll relative z-10 flex h-full w-full flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
      {/* Header */}
      <div
        className="pixel-box rounded-2xl px-4 py-2.5"
        style={{ backgroundColor: theme.panelBg }}
      >
        <h2 className="font-pixel text-xs sm:text-sm" style={{ color: theme.lcdText }}>
          ✨ STATS & STICKER ALBUM
        </h2>
        <p className="mt-0.5 text-xs font-semibold opacity-85" style={{ color: theme.lcdText }}>
          Track your daily focus strawberries, streaks, and kawaii achievements!
        </p>
      </div>

      {/* 3 Summary Stat Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div
          className="pixel-box flex flex-col items-center rounded-2xl p-3 text-center"
          style={{ backgroundColor: theme.panelBg }}
        >
          <span className="text-xl mb-1">🍓</span>
          <span className="font-pixel text-lg" style={{ color: theme.lcdHighlight }}>
            {stats.todayCount}
          </span>
          <span className="font-silkscreen text-[9px] font-bold mt-1" style={{ color: theme.lcdText }}>
            TODAY&apos;S BERRIES
          </span>
        </div>

        <div
          className="pixel-box flex flex-col items-center rounded-2xl p-3 text-center"
          style={{ backgroundColor: theme.panelBg }}
        >
          <Clock className="h-5 w-5 mb-1.5" style={{ color: theme.accentSolid }} />
          <span className="font-pixel text-lg" style={{ color: theme.lcdText }}>
            {totalHours}h
          </span>
          <span className="font-silkscreen text-[9px] font-bold mt-1" style={{ color: theme.lcdText }}>
            TOTAL FOCUS HOURS
          </span>
        </div>

        <div
          className="pixel-box flex flex-col items-center rounded-2xl p-3 text-center"
          style={{ backgroundColor: theme.panelBg }}
        >
          <Flame className="h-5 w-5 mb-1.5" style={{ color: '#FF6B35' }} />
          <span className="font-pixel text-lg" style={{ color: theme.lcdText }}>
            {stats.currentStreak}d
          </span>
          <span className="font-silkscreen text-[9px] font-bold mt-1" style={{ color: theme.lcdText }}>
            CURRENT STREAK
          </span>
        </div>
      </div>

      {/* 7-Day Pastel Bar Chart */}
      <div
        className="pixel-box rounded-2xl p-3.5"
        style={{ backgroundColor: theme.panelBg }}
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="font-silkscreen text-[11px] font-bold" style={{ color: theme.lcdText }}>
            📊 LAST 7 DAYS FOCUS
          </span>
          <span className="text-[11px] font-bold opacity-75" style={{ color: theme.lcdText }}>
            Total: {stats.totalPomodoros} 🍓
          </span>
        </div>

        <div className="flex h-28 items-end justify-between gap-2 px-1">
          {days.map((day) => {
            const pct = Math.round((day.pomodoros / maxPomodoros) * 100);
            const isToday = day.label === 'Today';
            return (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-1">
                <span className="font-silkscreen text-[9px] font-bold" style={{ color: theme.lcdText }}>
                  {day.pomodoros > 0 ? day.pomodoros : ''}
                </span>
                <div
                  className="flex h-16 w-full max-w-[34px] items-end rounded-lg border-2 p-0.5"
                  style={{
                    backgroundColor: theme.wallSecondary,
                    borderColor: theme.panelBorder,
                  }}
                  title={`${day.date}: ${day.pomodoros} pomodoros (${day.minutes} min)`}
                >
                  <div
                    className="w-full rounded-sm transition-all duration-300"
                    style={{
                      height: `${day.pomodoros > 0 ? Math.max(14, pct) : 0}%`,
                      background: isToday ? theme.accentGradient : theme.curtainColor,
                    }}
                  />
                </div>
                <span
                  className={`font-silkscreen text-[9px] ${isToday ? 'font-bold' : 'opacity-75'}`}
                  style={{ color: isToday ? theme.lcdHighlight : theme.lcdText }}
                >
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6 Unlockable Kawaii Achievement Stickers */}
      <div
        className="pixel-box rounded-2xl p-3.5"
        style={{ backgroundColor: theme.panelBg }}
      >
        <div className="mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-silkscreen text-[11px] font-bold" style={{ color: theme.lcdText }}>
            <Sparkles className="h-3.5 w-3.5" style={{ color: theme.lcdHighlight }} />
            KAWAII STICKER COLLECTION
          </span>
          <span className="font-silkscreen text-[10px] font-bold" style={{ color: theme.lcdHighlight }}>
            {stats.unlockedStickers.length}/{STICKER_CATALOG.length} UNLOCKED
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {STICKER_CATALOG.map((sticker) => {
            const unlocked = stats.unlockedStickers.includes(sticker.id);
            return (
              <div
                key={sticker.id}
                className="flex items-center gap-2 rounded-xl border-2 p-2 transition-all"
                style={{
                  backgroundColor: unlocked ? sticker.badgeColor : 'rgba(255,255,255,0.45)',
                  borderColor: theme.panelBorder,
                  opacity: unlocked ? 1 : 0.65,
                }}
              >
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 bg-white/80 text-lg"
                  style={{ borderColor: theme.panelBorder }}
                >
                  {unlocked ? sticker.emoji : <Lock className="h-4 w-4 opacity-50" />}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-silkscreen text-[10px] font-bold" style={{ color: theme.lcdText }}>
                    {sticker.title}
                  </p>
                  <p className="line-clamp-2 text-[10px] leading-tight opacity-85" style={{ color: theme.lcdText }}>
                    {sticker.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
