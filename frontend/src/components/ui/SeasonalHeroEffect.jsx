import React from 'react';

const PARTICLE_CONFIG = {
  sakura: {
    colorClass: 'bg-pink-200/85',
    shapeClass: 'w-2.5 h-1.5 rounded-full',
  },
  momiji: {
    colorClass: 'bg-amber-500/65',
    shapeClass: 'w-2.5 h-2 rounded-[2px_10px_2px_10px]',
  },
  snow: {
    colorClass: 'bg-white/90',
    shapeClass: 'w-1.5 h-1.5 rounded-full',
  },
  breeze: {
    colorClass: 'bg-sky-200/65',
    shapeClass: 'w-3 h-1 rounded-full',
  },
};

const PARTICLE_SLOTS = [
  { left: '42%', duration: '11s', delay: '-1s' },
  { left: '54%', duration: '13s', delay: '-5s' },
  { left: '63%', duration: '10.5s', delay: '-3s' },
  { left: '72%', duration: '14s', delay: '-8s' },
  { left: '81%', duration: '12s', delay: '-2s' },
  { left: '89%', duration: '15s', delay: '-6s' },
  { left: '95%', duration: '11.5s', delay: '-9s' },
];

/**
 * Sparse CSS-only ambient seasonal motif restricted to the Courses Hero Banner.
 * Automatically disabled when `prefers-reduced-motion: reduce` is active.
 */
export default function SeasonalHeroEffect({ effectType = 'none' }) {
  const cfg = PARTICLE_CONFIG[effectType];
  if (!cfg) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[5]"
    >
      {PARTICLE_SLOTS.map((slot, idx) => (
        <span
          key={idx}
          className={`seasonal-particle ${cfg.shapeClass} ${cfg.colorClass}`}
          style={{
            left: slot.left,
            animationDuration: slot.duration,
            animationDelay: slot.delay,
          }}
        />
      ))}
    </div>
  );
}
