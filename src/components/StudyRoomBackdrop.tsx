import React from 'react';
import { SkyMode } from '../types';
import { resolveSkyMode, SKY_PALETTES, ThemeTokens } from '../utils/themes';

interface StudyRoomBackdropProps {
  theme: ThemeTokens;
  skyMode: SkyMode;
}

const PETAL_POSITIONS = [
  { left: '12%', delay: '0s', duration: '7.5s' },
  { left: '28%', delay: '1.8s', duration: '6.8s' },
  { left: '46%', delay: '3.1s', duration: '8.2s' },
  { left: '66%', delay: '0.9s', duration: '7.2s' },
  { left: '84%', delay: '2.5s', duration: '6.9s' },
];

const STAR_POSITIONS = [
  { left: '10%', top: '12%', delay: '0s' },
  { left: '24%', top: '8%', delay: '0.9s' },
  { left: '54%', top: '14%', delay: '1.5s' },
  { left: '72%', top: '10%', delay: '0.4s' },
  { left: '88%', top: '18%', delay: '1.9s' },
];

export const StudyRoomBackdrop: React.FC<StudyRoomBackdropProps> = ({ theme, skyMode }) => {
  const resolvedSky = resolveSkyMode(skyMode);
  const sky = SKY_PALETTES[resolvedSky];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${theme.wallPrimary} 0%, ${theme.wallSecondary} 72%)`,
      }}
    >
      {/* Subtle wallpaper dot motif */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: `radial-gradient(${theme.panelBorder} 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Pastel Pink Window overlooking Soft Pink City Skyline */}
      <div className="absolute left-6 top-5 h-52 w-56 sm:left-10 sm:w-64">
        {/* Soft window glow */}
        <div
          className="absolute -inset-3 rounded-2xl blur-md transition-colors duration-700"
          style={{ backgroundColor: sky.windowGlow }}
        />

        {/* Window outer frame */}
        <div
          className="relative h-full w-full overflow-hidden rounded-xl border-[3px] shadow-md transition-all duration-700"
          style={{
            borderColor: theme.panelBorder,
            background: sky.skyGradient,
          }}
        >
          {/* Celestial Body (Sun / Sunset / Crescent Moon + Stars) */}
          {sky.celestial === 'moon' ? (
            <>
              <div className="absolute right-6 top-5 h-7 w-7 rounded-full bg-[#FFF4C2] shadow-[0_0_10px_#FFF4C2]">
                <div
                  className="absolute -right-1 -top-0.5 h-6 w-6 rounded-full"
                  style={{ backgroundColor: '#5B357A' }}
                />
              </div>
              <span className="animate-twinkle absolute left-8 top-6 text-[10px] text-[#FFF4C2]">✦</span>
              <span
                className="animate-twinkle absolute left-24 top-4 text-[8px] text-[#FFE3EE]"
                style={{ animationDelay: '1.1s' }}
              >
                ✦
              </span>
              <span
                className="animate-twinkle absolute right-16 top-10 text-[9px] text-[#FFF4C2]"
                style={{ animationDelay: '0.6s' }}
              >
                ✧
              </span>
            </>
          ) : (
            <div
              className="absolute right-7 top-5 h-8 w-8 rounded-full transition-colors duration-700"
              style={{
                backgroundColor: sky.celestial === 'sunset' ? '#FFD166' : '#FFF7C2',
                boxShadow:
                  sky.celestial === 'sunset'
                    ? '0 0 14px rgba(255, 209, 102, 0.7)'
                    : '0 0 12px rgba(255, 247, 194, 0.8)',
              }}
            />
          )}

          {/* Drifting Clouds */}
          <div className="animate-cloud-slow absolute top-7 left-0 flex items-end opacity-90">
            <div className="h-3.5 w-10 rounded-full" style={{ backgroundColor: sky.cloudColor }} />
            <div className="-ml-7 mb-1.5 h-4 w-5 rounded-full" style={{ backgroundColor: sky.cloudColor }} />
          </div>
          <div
            className="animate-cloud-fast absolute top-14 left-0 flex items-end opacity-75"
            style={{ animationDelay: '-9s' }}
          >
            <div className="h-3 w-8 rounded-full" style={{ backgroundColor: sky.cloudColor }} />
            <div className="-ml-5 mb-1 h-3.5 w-4 rounded-full" style={{ backgroundColor: sky.cloudColor }} />
          </div>

          {/* Pixel City Skyline Silhouette */}
          <svg
            viewBox="0 0 240 80"
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
            className="absolute bottom-0 left-0 h-20 w-full"
          >
            {/* Back buildings */}
            <rect x="4" y="34" width="22" height="46" fill={sky.skylineBack} />
            <rect x="28" y="22" width="26" height="58" fill={sky.skylineBack} />
            <rect x="64" y="30" width="22" height="50" fill={sky.skylineBack} />
            <rect x="96" y="18" width="28" height="62" fill={sky.skylineBack} />
            <rect x="136" y="28" width="24" height="52" fill={sky.skylineBack} />
            <rect x="172" y="20" width="28" height="60" fill={sky.skylineBack} />
            <rect x="206" y="32" width="30" height="48" fill={sky.skylineBack} />

            {/* Front buildings */}
            <rect x="0" y="46" width="20" height="34" fill={sky.skylineFront} />
            <rect x="20" y="38" width="22" height="42" fill={sky.skylineFront} />
            <rect x="46" y="44" width="26" height="36" fill={sky.skylineFront} />
            <rect x="78" y="34" width="24" height="46" fill={sky.skylineFront} />
            <rect x="114" y="42" width="26" height="38" fill={sky.skylineFront} />
            <rect x="148" y="36" width="24" height="44" fill={sky.skylineFront} />
            <rect x="184" y="44" width="26" height="36" fill={sky.skylineFront} />
            <rect x="214" y="40" width="26" height="40" fill={sky.skylineFront} />

            {/* Cute lit pixel windows */}
            {resolvedSky !== 'day' && (
              <>
                <rect x="25" y="44" width="4" height="4" fill="#FFE6A7" />
                <rect x="33" y="52" width="4" height="4" fill="#FFE6A7" />
                <rect x="84" y="40" width="4" height="4" fill="#FFE6A7" />
                <rect x="92" y="48" width="4" height="4" fill="#FFD6E7" />
                <rect x="154" y="44" width="4" height="4" fill="#FFE6A7" />
                <rect x="162" y="54" width="4" height="4" fill="#FFE6A7" />
                <rect x="190" y="52" width="4" height="4" fill="#FFD6E7" />
              </>
            )}
          </svg>

          {/* Window Crossbars */}
          <div
            className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2"
            style={{ backgroundColor: theme.panelBorder }}
          />
          <div
            className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2"
            style={{ backgroundColor: theme.panelBorder }}
          />
        </div>

        {/* Curtain Rod */}
        <div
          className="absolute -left-3 -right-3 -top-2 h-2.5 rounded-full border-2"
          style={{ backgroundColor: theme.panelBg, borderColor: theme.panelBorder }}
        />

        {/* Gently Swaying Left & Right Pink Curtains */}
        <div
          className="animate-curtain absolute -left-2 top-0 h-52 w-9 rounded-b-2xl border-2"
          style={{
            background: `linear-gradient(90deg, ${theme.curtainShadow} 0%, ${theme.curtainColor} 65%)`,
            borderColor: theme.panelBorder,
          }}
        />
        <div
          className="animate-curtain absolute -right-2 top-0 h-52 w-9 rounded-b-2xl border-2"
          style={{
            background: `linear-gradient(270deg, ${theme.curtainShadow} 0%, ${theme.curtainColor} 65%)`,
            borderColor: theme.panelBorder,
            animationDelay: '-2.2s',
          }}
        />

        {/* Window Sill + Potted Plant */}
        <div
          className="absolute -bottom-2 -left-3 -right-3 h-3.5 rounded-md border-2"
          style={{ backgroundColor: theme.panelBg, borderColor: theme.panelBorder }}
        />
        <svg
          width="36"
          height="42"
          viewBox="0 0 18 21"
          shapeRendering="crispEdges"
          className="absolute bottom-1 right-3"
        >
          {/* Leaves */}
          <rect x="7" y="4" width="4" height="5" fill="#5CC87B" />
          <rect x="4" y="6" width="3" height="4" fill="#7BE098" />
          <rect x="11" y="6" width="3" height="4" fill="#46A864" />
          <rect x="8" y="2" width="2" height="2" fill="#FF75A0" />
          {/* Cute Pink Pot */}
          <rect x="5" y="10" width="8" height="2" fill="#FF8FB8" />
          <rect x="6" y="12" width="6" height="7" fill="#FF6B9D" />
          <rect x="5" y="10" width="8" height="1" fill="#9E1946" />
          <rect x="6" y="18" width="6" height="1" fill="#9E1946" />
        </svg>
      </div>

      {/* Wooden Bookshelf on the Right Wall */}
      <div className="hidden sm:block absolute right-8 top-6 w-40">
        <div
          className="rounded-lg border-[2.5px] p-2 shadow-sm"
          style={{
            backgroundColor: '#F6C6B8',
            borderColor: theme.panelBorder,
          }}
        >
          {/* Top Shelf */}
          <div
            className="flex items-end justify-between border-b-[3px] px-1.5 pb-1 pt-2"
            style={{ borderColor: theme.panelBorder, backgroundColor: '#FCE4DC' }}
          >
            {/* Pastel Books */}
            <div className="flex items-end gap-0.5">
              <div className="h-9 w-3 rounded-t-sm border border-[#9E1946] bg-[#FF8FB8]" />
              <div className="h-11 w-3.5 rounded-t-sm border border-[#9E1946] bg-[#B8E0D2]" />
              <div className="h-8 w-3 rounded-t-sm border border-[#9E1946] bg-[#FFD166]" />
              <div className="h-10 w-3 rounded-t-sm border border-[#9E1946] bg-[#D4B2FF]" />
            </div>
            {/* Little Plushie / Trophy */}
            <span className="text-sm leading-none">🧸</span>
          </div>
          {/* Bottom Shelf */}
          <div
            className="mt-1.5 flex items-end justify-between px-1.5 pb-0.5 pt-2"
            style={{ backgroundColor: '#FCE4DC' }}
          >
            <span className="text-sm leading-none">🪴</span>
            <div className="flex items-end gap-0.5">
              <div className="h-8 w-3 rounded-t-sm border border-[#9E1946] bg-[#FFB3D1]" />
              <div className="h-10 w-3 rounded-t-sm border border-[#9E1946] bg-[#A0C4FF]" />
              <div className="h-7 w-4 rounded-t-sm border border-[#9E1946] bg-[#FF75A0]" />
            </div>
          </div>
        </div>
      </div>

      {/* Theme-Specific Ambient Particles */}
      {theme.particleType === 'sakura' &&
        PETAL_POSITIONS.map((p, i) => (
          <span
            key={i}
            className="animate-petal absolute top-4 text-sm select-none"
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          >
            🌸
          </span>
        ))}

      {theme.particleType === 'stars' &&
        STAR_POSITIONS.map((s, i) => (
          <span
            key={i}
            className="animate-twinkle absolute text-xs text-[#C77DFF] select-none"
            style={{
              left: s.left,
              top: s.top,
              animationDelay: s.delay,
            }}
          >
            ✦
          </span>
        ))}

      {theme.particleType === 'hearts' &&
        STAR_POSITIONS.slice(0, 3).map((s, i) => (
          <span
            key={i}
            className="animate-twinkle absolute text-[11px] text-[#FF75A0] select-none"
            style={{
              left: s.left,
              top: s.top,
              animationDelay: s.delay,
            }}
          >
            ♥
          </span>
        ))}

      {/* Gingham Tablecloth Desk at the Bottom */}
      <div
        className="absolute inset-x-0 bottom-0 h-[155px] border-t-[3px]"
        style={{ borderColor: theme.panelBorder }}
      >
        <div className="gingham-pattern h-full w-full" />

        {/* Open Study Notebook & Pink Pencil on Desk (left side) */}
        <svg
          width="112"
          height="68"
          viewBox="0 0 56 34"
          shapeRendering="crispEdges"
          className="hidden sm:block absolute bottom-4 left-6 drop-shadow-sm"
        >
          {/* Notebook Cover */}
          <rect x="2" y="4" width="44" height="26" fill="#FF8FB8" />
          <rect x="2" y="4" width="44" height="1" fill="#9E1946" />
          <rect x="2" y="29" width="44" height="1" fill="#9E1946" />
          <rect x="2" y="4" width="1" height="26" fill="#9E1946" />
          <rect x="45" y="4" width="1" height="26" fill="#9E1946" />
          {/* Left & Right Open Pages */}
          <rect x="4" y="6" width="19" height="22" fill="#FFFDF9" />
          <rect x="25" y="6" width="19" height="22" fill="#FFFDF9" />
          <rect x="23" y="6" width="2" height="22" fill="#E8B4C8" />
          {/* Ruled lines + cute doodle */}
          <rect x="6" y="10" width="14" height="1" fill="#FFD6E7" />
          <rect x="6" y="14" width="12" height="1" fill="#FFD6E7" />
          <rect x="6" y="18" width="15" height="1" fill="#FFD6E7" />
          <rect x="27" y="10" width="14" height="1" fill="#FFD6E7" />
          <rect x="27" y="14" width="11" height="1" fill="#FFD6E7" />
          <rect x="29" y="19" width="3" height="3" fill="#FF4D8D" />
          {/* Pink Pencil */}
          <rect x="48" y="9" width="3" height="17" fill="#FF75A0" />
          <rect x="48" y="7" width="3" height="2" fill="#FFD6E7" />
          <rect x="49" y="26" width="1" height="3" fill="#591C36" />
        </svg>

        {/* Warm Strawberry Milk Mug on Desk (right side) */}
        <svg
          width="54"
          height="54"
          viewBox="0 0 24 24"
          shapeRendering="crispEdges"
          className="hidden sm:block absolute bottom-5 right-8 drop-shadow-sm"
        >
          {/* Steam */}
          <rect x="9" y="2" width="1" height="3" fill="#FFFFFF" opacity="0.85" />
          <rect x="13" y="1" width="1" height="3" fill="#FFFFFF" opacity="0.85" />
          {/* Mug Handle */}
          <rect x="16" y="10" width="4" height="1" fill="#9E1946" />
          <rect x="19" y="10" width="1" height="6" fill="#9E1946" />
          <rect x="16" y="16" width="4" height="1" fill="#9E1946" />
          {/* Mug Body */}
          <rect x="6" y="8" width="10" height="11" fill="#FFF5F9" />
          <rect x="5" y="8" width="1" height="11" fill="#9E1946" />
          <rect x="16" y="8" width="1" height="11" fill="#9E1946" />
          <rect x="6" y="7" width="10" height="1" fill="#9E1946" />
          <rect x="6" y="19" width="10" height="1" fill="#9E1946" />
          {/* Strawberry Milk inside + Pixel Heart */}
          <rect x="6" y="8" width="10" height="2" fill="#FF99BE" />
          <rect x="9" y="12" width="4" height="3" fill="#FF4D8D" />
        </svg>
      </div>
    </div>
  );
};
