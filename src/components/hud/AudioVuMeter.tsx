'use client';

import React, { useState, useEffect } from 'react';

export function AudioVuMeter() {
  const [levels, setLevels] = useState<{ left: number; right: number }>({ left: 68, right: 62 });

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const interval = setInterval(() => {
      // Natural audio level jitter
      const l = 50 + Math.random() * 38;
      const r = 48 + Math.random() * 40;
      setLevels({ left: Math.round(l), right: Math.round(r) });
    }, 120);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2 font-mono text-[11px] text-muted select-none">
      <span className="text-[10px] tracking-wider text-muted">VU:</span>
      <div className="flex flex-col gap-[2px]">
        {/* Left Channel */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] leading-[10px] w-2 text-muted">L</span>
          <div className="w-16 h-1.5 bg-well flex overflow-hidden">
            <div
              className="h-full bg-accent"
              style={{ width: `${levels.left}%` }}
            />
          </div>
        </div>
        {/* Right Channel */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] leading-[10px] w-2 text-muted">R</span>
          <div className="w-16 h-1.5 bg-well flex overflow-hidden">
            <div
              className="h-full bg-accent"
              style={{ width: `${levels.right}%` }}
            />
          </div>
        </div>
      </div>
      <span className="text-[10px] text-ink tabular-nums">
        -{Math.max(1, 24 - Math.round(levels.left / 4))}dB
      </span>
    </div>
  );
}
