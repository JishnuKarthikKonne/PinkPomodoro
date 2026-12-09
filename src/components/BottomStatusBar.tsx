import React from 'react';
import { CloudRain, Coffee, Flame, Music, Volume2, VolumeX, SkipForward } from 'lucide-react';
import { SoundChannelId, SoundConfig } from '../types';
import { ThemeTokens } from '../utils/themes';

interface BottomStatusBarProps {
  theme: ThemeTokens;
  todayCount: number;
  sounds: SoundConfig;
  onToggleSoundChannel: (id: SoundChannelId) => void;
  onToggleMasterMute: () => void;
  onSkip: () => void;
}

const SOUND_BUTTONS: { id: SoundChannelId; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'rain', label: 'Rain', Icon: CloudRain },
  { id: 'cafe', label: 'Café', Icon: Coffee },
  { id: 'fireplace', label: 'Fire', Icon: Flame },
  { id: 'musicbox', label: 'Lullaby', Icon: Music },
];

export const BottomStatusBar: React.FC<BottomStatusBarProps> = ({
  theme,
  todayCount,
  sounds,
  onToggleSoundChannel,
  onToggleMasterMute,
  onSkip,
}) => {
  return (
    <footer
      className="z-20 flex h-11 shrink-0 items-center justify-between border-t-[2.5px] px-3"
      style={{
        backgroundColor: theme.wallSecondary,
        borderColor: theme.panelBorder,
      }}
    >
      {/* Today's Strawberry Count Pill */}
      <div
        className="flex items-center gap-1.5 rounded-full border-2 px-3 py-1 shadow-sm"
        style={{
          backgroundColor: theme.pillBg,
          borderColor: theme.panelBorder,
        }}
      >
        <span className="text-sm leading-none">🍓</span>
        <span className="font-silkscreen text-[10px] font-bold" style={{ color: theme.lcdText }}>
          today&apos;s count: {todayCount}
        </span>
      </div>

      {/* Quick Ambient Sound Toggles + Skip */}
      <div className="flex items-center gap-1.5">
        <div className="hidden sm:flex items-center gap-1">
          {SOUND_BUTTONS.map(({ id, label, Icon }) => {
            const active = !sounds.masterMuted && sounds.channels[id].enabled;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onToggleSoundChannel(id)}
                title={`Toggle ${label} ambience`}
                className="flex h-7 items-center gap-1 rounded-full border-[2px] px-2 text-[10px] font-bold transition-colors"
                style={{
                  backgroundColor: active ? theme.accentSolid : theme.panelBg,
                  borderColor: theme.panelBorder,
                  color: active ? '#FFFFFF' : theme.lcdText,
                }}
              >
                <Icon className="h-3 w-3" />
                <span className="font-silkscreen text-[9px]">{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleMasterMute}
          title={sounds.masterMuted ? 'Unmute Audio' : 'Mute Audio'}
          aria-label="Toggle Mute"
          className="pixel-btn flex h-7 w-7 items-center justify-center rounded-full"
          style={{
            backgroundColor: sounds.masterMuted ? theme.accentSolid : theme.panelBg,
            color: sounds.masterMuted ? '#FFFFFF' : theme.lcdText,
          }}
        >
          {sounds.masterMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={onSkip}
          title="Skip Current Phase"
          className="pixel-btn flex h-7 items-center gap-1 rounded-full px-2.5 font-silkscreen text-[9px] font-bold"
          style={{
            backgroundColor: theme.panelBg,
            color: theme.lcdText,
          }}
        >
          <SkipForward className="h-3 w-3" />
          <span>SKIP</span>
        </button>
      </div>
    </footer>
  );
};
