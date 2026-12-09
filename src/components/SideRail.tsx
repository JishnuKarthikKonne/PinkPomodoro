import React from 'react';
import { TabId } from '../types';
import { ThemeTokens } from '../utils/themes';

interface SideRailProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  theme: ThemeTokens;
  pendingTaskCount: number;
}

const RAIL_ITEMS: { id: TabId; label: string; emoji: string }[] = [
  { id: 'timer', label: 'Timer', emoji: '🍓' },
  { id: 'tasks', label: 'Tasks', emoji: '📖' },
  { id: 'stats', label: 'Stats', emoji: '✨' },
  { id: 'settings', label: 'Settings', emoji: '⚙️' },
];

export const SideRail: React.FC<SideRailProps> = ({
  activeTab,
  onSelectTab,
  theme,
  pendingTaskCount,
}) => {
  return (
    <nav
      aria-label="Main Navigation"
      className="flex w-[74px] shrink-0 flex-col items-center gap-3 border-r-[2.5px] py-4 px-2"
      style={{
        backgroundColor: theme.wallSecondary,
        borderColor: theme.panelBorder,
      }}
    >
      {RAIL_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className="pixel-btn relative flex w-full flex-col items-center justify-center gap-1 rounded-xl py-2.5 px-1 transition-transform"
            style={{
              background: isActive ? theme.accentGradient : theme.panelBg,
              color: isActive ? '#FFFFFF' : theme.lcdText,
            }}
          >
            <span className="text-lg leading-none">{item.emoji}</span>
            <span className="font-silkscreen text-[9px] tracking-tight leading-none">
              {item.label}
            </span>
            {item.id === 'tasks' && pendingTaskCount > 0 && (
              <span
                className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border px-1 font-pixel text-[7px]"
                style={{
                  backgroundColor: isActive ? '#FFF0F5' : theme.accentSolid,
                  borderColor: theme.panelBorder,
                  color: isActive ? theme.lcdText : '#FFFFFF',
                }}
              >
                {pendingTaskCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};
