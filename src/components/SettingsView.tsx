import React from 'react';
import { Volume2, VolumeX, Bell } from 'lucide-react';
import { AppSettings, SkyMode, SoundChannelId, ThemeId } from '../types';
import { THEMES, ThemeTokens } from '../utils/themes';
import { cozyAudio } from '../utils/audio';

interface SettingsViewProps {
  theme: ThemeTokens;
  settings: AppSettings;
  onUpdateSettings: (updater: (prev: AppSettings) => AppSettings) => void;
}

const SOUND_META: { id: SoundChannelId; title: string; emoji: string; desc: string }[] = [
  { id: 'rain', title: 'Soft Rain on Window', emoji: '🌧️', desc: 'Filtered pink noise + gentle droplets' },
  { id: 'cafe', title: 'Cozy Café & Page Turns', emoji: '☕', desc: 'Warm room murmur + subtle book pages' },
  { id: 'fireplace', title: 'Warm Fireplace', emoji: '🔥', desc: 'Cozy low rumble + soft hearth crackle' },
  { id: 'musicbox', title: 'Dreamy Music Box', emoji: '🎵', desc: 'Gentle pentatonic lullaby chimes' },
];

const SKY_OPTIONS: { id: SkyMode; label: string }[] = [
  { id: 'auto', label: 'Auto (Clock)' },
  { id: 'day', label: 'Day Blush' },
  { id: 'sunset', label: 'Sunset Rose' },
  { id: 'starry', label: 'Starry Lilac' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  settings,
  onUpdateSettings,
}) => {
  const clampMinutes = (val: number) => Math.max(1, Math.min(120, Number.isFinite(val) ? Math.round(val) : 25));

  return (
    <div className="pastel-scroll relative z-10 flex h-full w-full flex-col gap-3.5 overflow-y-auto p-4 sm:p-5">
      <div
        className="pixel-box rounded-2xl px-4 py-2.5"
        style={{ backgroundColor: theme.panelBg }}
      >
        <h2 className="font-pixel text-xs sm:text-sm" style={{ color: theme.lcdText }}>
          ⚙️ COZY ROOM SETTINGS
        </h2>
        <p className="mt-0.5 text-xs font-semibold opacity-85" style={{ color: theme.lcdText }}>
          Customize your pastel theme, timer intervals, and ambient soundscapes.
        </p>
      </div>

      {/* 3 Switchable Girly Themes */}
      <section className="pixel-box rounded-2xl p-3.5" style={{ backgroundColor: theme.panelBg }}>
        <h3 className="mb-2.5 font-silkscreen text-[11px] font-bold" style={{ color: theme.lcdText }}>
          🎨 GIRLY PIXEL THEME
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(Object.keys(THEMES) as ThemeId[]).map((tid) => {
            const t = THEMES[tid];
            const selected = settings.theme === tid;
            return (
              <button
                key={tid}
                type="button"
                onClick={() => onUpdateSettings((prev) => ({ ...prev, theme: tid }))}
                className="flex items-start gap-2.5 rounded-xl border-2 p-2.5 text-left transition-transform"
                style={{
                  backgroundColor: selected ? t.lcdBg : '#FFFFFF',
                  borderColor: selected ? t.panelBorder : 'rgba(158,25,70,0.25)',
                  transform: selected ? 'scale(1.01)' : 'scale(1)',
                }}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-base"
                  style={{ background: t.accentGradient, borderColor: t.panelBorder }}
                >
                  {t.badge}
                </span>
                <div className="min-w-0">
                  <p className="font-silkscreen text-[10px] font-bold" style={{ color: t.lcdText }}>
                    {t.name}
                  </p>
                  <p className="text-[10px] leading-tight opacity-80" style={{ color: t.lcdText }}>
                    {t.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Window Sky Backdrop */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: 'rgba(158,25,70,0.18)' }}>
          <span className="font-silkscreen text-[10px] font-bold" style={{ color: theme.lcdText }}>
            🪟 WINDOW SKY MOOD
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SKY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings((prev) => ({ ...prev, skyMode: opt.id }))}
                className="rounded-full border-2 px-2.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: settings.skyMode === opt.id ? theme.accentSolid : '#FFFFFF',
                  borderColor: theme.panelBorder,
                  color: settings.skyMode === opt.id ? '#FFFFFF' : theme.lcdText,
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Timer Durations & Automation */}
      <section className="pixel-box rounded-2xl p-3.5" style={{ backgroundColor: theme.panelBg }}>
        <h3 className="mb-2.5 font-silkscreen text-[11px] font-bold" style={{ color: theme.lcdText }}>
          ⏱️ POMODORO DURATIONS (1–120 MIN)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(
            [
              { key: 'focus', label: 'Focus (min)' },
              { key: 'shortBreak', label: 'Short Break' },
              { key: 'longBreak', label: 'Long Break' },
            ] as const
          ).map((field) => (
            <label key={field.key} className="flex flex-col gap-1">
              <span className="text-[11px] font-bold" style={{ color: theme.lcdText }}>
                {field.label}
              </span>
              <input
                type="number"
                min={1}
                max={120}
                value={settings.durations[field.key]}
                onChange={(e) => {
                  const val = clampMinutes(Number(e.target.value));
                  onUpdateSettings((prev) => ({
                    ...prev,
                    durations: { ...prev.durations, [field.key]: val },
                  }));
                }}
                className="rounded-xl border-2 bg-white px-2.5 py-1.5 font-pixel text-xs outline-none"
                style={{ borderColor: theme.panelBorder, color: theme.lcdText }}
              />
            </label>
          ))}

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-bold" style={{ color: theme.lcdText }}>
              Long Break Every
            </span>
            <input
              type="number"
              min={2}
              max={8}
              value={settings.longBreakInterval}
              onChange={(e) => {
                const val = Math.max(2, Math.min(8, Number(e.target.value) || 4));
                onUpdateSettings((prev) => ({ ...prev, longBreakInterval: val }));
              }}
              className="rounded-xl border-2 bg-white px-2.5 py-1.5 font-pixel text-xs outline-none"
              style={{ borderColor: theme.panelBorder, color: theme.lcdText }}
            />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-4 border-t pt-2.5" style={{ borderColor: 'rgba(158,25,70,0.18)' }}>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-bold" style={{ color: theme.lcdText }}>
            <input
              type="checkbox"
              checked={settings.autoStartBreaks}
              onChange={(e) =>
                onUpdateSettings((prev) => ({ ...prev, autoStartBreaks: e.target.checked }))
              }
              className="h-4 w-4 accent-[#FF4D8D]"
            />
            Auto-start breaks
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-bold" style={{ color: theme.lcdText }}>
            <input
              type="checkbox"
              checked={settings.autoStartFocus}
              onChange={(e) =>
                onUpdateSettings((prev) => ({ ...prev, autoStartFocus: e.target.checked }))
              }
              className="h-4 w-4 accent-[#FF4D8D]"
            />
            Auto-start focus after break
          </label>
        </div>
      </section>

      {/* Cozy Web Audio Soundscape Mixer */}
      <section className="pixel-box rounded-2xl p-3.5" style={{ backgroundColor: theme.panelBg }}>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-silkscreen text-[11px] font-bold" style={{ color: theme.lcdText }}>
            🎧 OFFLINE AMBIENT SOUNDSCAPES
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => cozyAudio.playFocusCompleteChime(settings.sounds.masterMuted)}
              className="pixel-btn flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[10px] font-bold"
              style={{ color: theme.lcdText }}
            >
              <Bell className="h-3 w-3" />
              Test Chime
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings((prev) => ({
                  ...prev,
                  sounds: { ...prev.sounds, masterMuted: !prev.sounds.masterMuted },
                }))
              }
              className="pixel-btn flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold"
              style={{
                backgroundColor: settings.sounds.masterMuted ? theme.accentSolid : '#FFFFFF',
                color: settings.sounds.masterMuted ? '#FFFFFF' : theme.lcdText,
              }}
            >
              {settings.sounds.masterMuted ? (
                <>
                  <VolumeX className="h-3 w-3" /> Muted
                </>
              ) : (
                <>
                  <Volume2 className="h-3 w-3" /> Sound On
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SOUND_META.map((ch) => {
            const state = settings.sounds.channels[ch.id];
            return (
              <div
                key={ch.id}
                className="flex flex-col gap-1.5 rounded-xl border-2 bg-white/80 p-2.5"
                style={{ borderColor: theme.panelBorder }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{ch.emoji}</span>
                    <div>
                      <p className="text-xs font-bold leading-tight" style={{ color: theme.lcdText }}>
                        {ch.title}
                      </p>
                      <p className="text-[10px] opacity-75" style={{ color: theme.lcdText }}>
                        {ch.desc}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings((prev) => ({
                        ...prev,
                        sounds: {
                          ...prev.sounds,
                          channels: {
                            ...prev.sounds.channels,
                            [ch.id]: { ...state, enabled: !state.enabled },
                          },
                        },
                      }))
                    }
                    className="rounded-full border-2 px-2.5 py-0.5 font-silkscreen text-[9px] font-bold"
                    style={{
                      backgroundColor: state.enabled ? theme.accentSolid : theme.pillBg,
                      borderColor: theme.panelBorder,
                      color: state.enabled ? '#FFFFFF' : theme.lcdText,
                    }}
                  >
                    {state.enabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(state.volume * 100)}
                    onChange={(e) => {
                      const vol = Number(e.target.value) / 100;
                      onUpdateSettings((prev) => ({
                        ...prev,
                        sounds: {
                          ...prev.sounds,
                          channels: {
                            ...prev.sounds.channels,
                            [ch.id]: {
                              enabled: vol > 0 ? true : state.enabled,
                              volume: vol,
                            },
                          },
                        },
                      }));
                    }}
                    className="h-1.5 flex-1 cursor-pointer accent-[#FF4D8D]"
                  />
                  <span className="w-8 text-right font-silkscreen text-[9px]" style={{ color: theme.lcdText }}>
                    {Math.round(state.volume * 100)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
