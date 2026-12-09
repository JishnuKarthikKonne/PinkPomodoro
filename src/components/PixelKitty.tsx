import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PixelKittyProps {
  mood: 'sleeping' | 'awake';
  size?: 'normal' | 'mini';
}

export const PixelKitty: React.FC<PixelKittyProps> = ({ mood, size = 'normal' }) => {
  const [hearts, setHearts] = useState<number[]>([]);
  const [earTwitch, setEarTwitch] = useState(false);

  const triggerReaction = () => {
    setEarTwitch(true);
    const id = Date.now() + Math.random();
    setHearts((prev) => [...prev.slice(-3), id]);
    window.setTimeout(() => setEarTwitch(false), 380);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((item) => item !== id));
    }, 950);
  };

  const width = size === 'mini' ? 46 : 84;
  const height = size === 'mini' ? 36 : 64;

  return (
    <div
      className="relative inline-flex items-end justify-center cursor-pointer select-none"
      onMouseEnter={triggerReaction}
      onClick={triggerReaction}
      title={mood === 'sleeping' ? 'Shh... kitty is napping! Click to pet' : 'Kitty is cheering for you!'}
    >
      {/* Floating Zzz while sleeping */}
      {mood === 'sleeping' && size === 'normal' && (
        <div className="pointer-events-none absolute -top-3 right-0 flex flex-col items-end">
          <span className="animate-zzz-1 font-pixel text-[9px] text-[#9E1946]">Z</span>
          <span className="animate-zzz-2 -mt-1 mr-2 font-pixel text-[7px] text-[#FF2A7A]">z</span>
        </div>
      )}

      {/* Sparkles when awake/celebrating */}
      {mood === 'awake' && size === 'normal' && (
        <div className="pointer-events-none absolute -top-3 inset-x-0 flex justify-between px-1">
          <motion.span
            animate={{ scale: [0.8, 1.25, 0.8], opacity: [0.6, 1, 0.6] }}
            transition={{ repeat: Infinity, duration: 1.4 }}
            className="text-xs text-[#FF2A7A]"
          >
            ✦
          </motion.span>
          <motion.span
            animate={{ scale: [1.1, 0.8, 1.1], opacity: [0.7, 1, 0.7] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className="text-xs text-[#FFB703]"
          >
            ✦
          </motion.span>
        </div>
      )}

      {/* Floating hearts on hover / pet */}
      <AnimatePresence>
        {hearts.map((id, idx) => (
          <motion.span
            key={id}
            initial={{ opacity: 0, y: 4, x: idx % 2 === 0 ? -8 : 8, scale: 0.6 }}
            animate={{ opacity: 1, y: -22, x: idx % 2 === 0 ? -12 : 12, scale: 1.1 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="pointer-events-none absolute -top-2 font-pixel text-[10px] text-[#FF2A7A]"
          >
            ♥
          </motion.span>
        ))}
      </AnimatePresence>

      {/* Pixel-art White & Pink Kitty SVG */}
      <motion.svg
        width={width}
        height={height}
        viewBox="0 0 28 22"
        shapeRendering="crispEdges"
        className={mood === 'sleeping' ? 'animate-kitty-breathe' : ''}
        animate={
          mood === 'awake'
            ? { y: [0, -3, 0], scaleY: [1, 1.06, 1] }
            : { y: 0, scaleY: 1 }
        }
        transition={
          mood === 'awake'
            ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' }
            : { duration: 0.2 }
        }
      >
        {/* Left Ear */}
        <g
          style={{
            transformOrigin: '8px 6px',
            transform: earTwitch ? 'rotate(-10deg)' : 'rotate(0deg)',
            transition: 'transform 140ms ease',
          }}
        >
          <rect x="6" y="2" width="1" height="4" fill="#9E1946" />
          <rect x="7" y="1" width="2" height="1" fill="#9E1946" />
          <rect x="9" y="2" width="1" height="3" fill="#9E1946" />
          <rect x="7" y="2" width="2" height="4" fill="#FFF9FB" />
          <rect x="8" y="3" width="1" height="2" fill="#FF8FB8" />
        </g>

        {/* Right Ear */}
        <g
          style={{
            transformOrigin: '20px 6px',
            transform: earTwitch ? 'rotate(10deg)' : 'rotate(0deg)',
            transition: 'transform 140ms ease',
          }}
        >
          <rect x="18" y="2" width="1" height="3" fill="#9E1946" />
          <rect x="19" y="1" width="2" height="1" fill="#9E1946" />
          <rect x="21" y="2" width="1" height="4" fill="#9E1946" />
          <rect x="19" y="2" width="2" height="4" fill="#FFF9FB" />
          <rect x="19" y="3" width="1" height="2" fill="#FF8FB8" />
        </g>

        {/* Head Outline */}
        <rect x="10" y="4" width="8" height="1" fill="#9E1946" />
        <rect x="5" y="6" width="1" height="6" fill="#9E1946" />
        <rect x="22" y="6" width="1" height="6" fill="#9E1946" />
        <rect x="6" y="12" width="16" height="1" fill="#9E1946" />

        {/* Head Fill */}
        <rect x="6" y="5" width="16" height="7" fill="#FFF9FB" />
        {/* Pink Bow on Right Ear */}
        <rect x="17" y="4" width="3" height="2" fill="#FF4D8D" />
        <rect x="18" y="4" width="1" height="2" fill="#FFD6E7" />

        {/* Rosy Cheeks */}
        <rect x="7" y="9" width="2" height="1" fill="#FF99BE" />
        <rect x="19" y="9" width="2" height="1" fill="#FF99BE" />

        {/* Eyes & Mouth */}
        {mood === 'sleeping' ? (
          <>
            {/* Closed peaceful eyes */}
            <rect x="9" y="8" width="2" height="1" fill="#591C36" />
            <rect x="17" y="8" width="2" height="1" fill="#591C36" />
            {/* Tiny pink nose */}
            <rect x="13" y="9" width="2" height="1" fill="#FF4D8D" />
          </>
        ) : (
          <>
            {/* Happy open sparkling eyes */}
            <rect x="9" y="7" width="2" height="2" fill="#591C36" />
            <rect x="9" y="7" width="1" height="1" fill="#FFFFFF" />
            <rect x="17" y="7" width="2" height="2" fill="#591C36" />
            <rect x="17" y="7" width="1" height="1" fill="#FFFFFF" />
            {/* Nose + happy 'w' smile */}
            <rect x="13" y="9" width="2" height="1" fill="#FF4D8D" />
            <rect x="12" y="10" width="1" height="1" fill="#591C36" />
            <rect x="15" y="10" width="1" height="1" fill="#591C36" />
          </>
        )}

        {/* Chubby Body */}
        <rect x="5" y="13" width="1" height="6" fill="#9E1946" />
        <rect x="22" y="13" width="1" height="6" fill="#9E1946" />
        <rect x="6" y="19" width="16" height="1" fill="#9E1946" />
        <rect x="6" y="13" width="16" height="6" fill="#FFF9FB" />

        {/* Little Pink Collar & Bell */}
        <rect x="8" y="13" width="12" height="1" fill="#FF4D8D" />
        <rect x="13" y="14" width="2" height="2" fill="#FFD166" />

        {/* Paws */}
        <rect x="8" y="17" width="3" height="2" fill="#FFE3EE" />
        <rect x="17" y="17" width="3" height="2" fill="#FFE3EE" />

        {/* Curled Tail */}
        <rect x="23" y="15" width="3" height="2" fill="#FFF9FB" />
        <rect x="23" y="14" width="3" height="1" fill="#9E1946" />
        <rect x="26" y="15" width="1" height="2" fill="#9E1946" />
        <rect x="23" y="17" width="3" height="1" fill="#9E1946" />
      </motion.svg>
    </div>
  );
};
