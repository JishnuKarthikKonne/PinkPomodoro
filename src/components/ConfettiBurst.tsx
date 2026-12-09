import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ConfettiBurstProps {
  triggerKey: number;
}

const PARTICLES = [
  { x: -110, y: -95, color: '#FF4D8D', shape: '🍓', rot: -25 },
  { x: -75, y: -120, color: '#FFB3D1', shape: '✨', rot: 20 },
  { x: -35, y: -135, color: '#FF75A0', shape: '♥', rot: -15 },
  { x: 0, y: -145, color: '#FFD166', shape: '★', rot: 35 },
  { x: 40, y: -130, color: '#FF4D8D', shape: '🌸', rot: -30 },
  { x: 80, y: -115, color: '#C77DFF', shape: '✨', rot: 25 },
  { x: 115, y: -90, color: '#FF75A0', shape: '♥', rot: -20 },
  { x: -95, y: -45, color: '#FF99BE', shape: '★', rot: 45 },
  { x: 95, y: -45, color: '#FF4D8D', shape: '🍓', rot: -40 },
  { x: -50, y: -70, color: '#FFD6E7', shape: '🌸', rot: 15 },
  { x: 55, y: -75, color: '#FF2A7A', shape: '✨', rot: -15 },
];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ triggerKey }) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      <AnimatePresence>
        {triggerKey > 0 && (
          <div key={triggerKey} className="relative">
            {PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 1, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: [1, 1, 0],
                  x: p.x,
                  y: p.y,
                  scale: [0.6, 1.25, 0.9],
                  rotate: p.rot,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.05, ease: 'easeOut' }}
                className="absolute text-lg select-none"
                style={{ color: p.color, willChange: 'transform, opacity' }}
              >
                {p.shape}
              </motion.span>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
