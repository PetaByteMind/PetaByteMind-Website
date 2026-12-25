'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Radio } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { useClock } from '@/context/ClockContext';
import { ReticleCorner, CrosshairReticle } from './ReticleCorner';
import { Button } from '@/components/ui/Button';

export function VideoViewportHUD() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isPlayingPreview, setIsPlayingPreview } = useWorkspace();
  const { fps: liveFps, timecode: smpteTimecode } = useClock();
  const { t } = useDirection();
  const [activeChapter, setActiveChapter] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [progressPercent, setProgressPercent] = useState(38);

  const chapters = [
    { id: 'ch-01', index: '01', title: 'GENESIS & THE RESOLVE AESTHETIC', time: '00:00' },
    { id: 'ch-02', index: '02', title: 'ZERO-COPY BUFFER ARCHITECTURE', time: '08:42' },
    { id: 'ch-03', index: '03', title: 'MECHANICAL SYMPATHY & CACHE LINES', time: '17:15' },
    { id: 'ch-04', index: '04', title: 'THE SPECULATIVE AGENTIC LOOP', time: '26:50' },
  ];

  // Draw cyber-physical oscilloscope / vector grid on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const token = (name: string) => `rgb(${styles.getPropertyValue(`--c-${name}`)})`;
    const colors = { ground: token('ground'), grid: token('panel-low'), wave: token('accent'), echo: token('panel-high'), frame: token('panel-high') };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const PIXEL = 4; // one art pixel
    const snap = (n: number) => Math.round(n / PIXEL) * PIXEL;

    let animationFrameId: number;
    let tOffset = 0;

    const render = () => {
      const width = (canvas.width = canvas.parentElement?.clientWidth || 800);
      const height = (canvas.height = canvas.parentElement?.clientHeight || 450);

      ctx.fillStyle = colors.ground;
      ctx.fillRect(0, 0, width, height);

      // Engineering grid
      ctx.fillStyle = colors.grid;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) ctx.fillRect(x, 0, 1, height);
      for (let y = 0; y < height; y += gridSize) ctx.fillRect(0, y, width, 1);

      const centerY = height * 0.52;
      tOffset += isPlayingPreview ? 0.08 : 0.02;

      // Secondary waveform
      ctx.fillStyle = colors.echo;
      for (let x = 0; x < width; x += PIXEL) {
        const norm = (x / width) * Math.PI * 3;
        ctx.fillRect(x, snap(centerY + Math.sin(norm * 2 + tOffset * 0.5) * 35), PIXEL, PIXEL);
      }

      // Primary waveform
      ctx.fillStyle = colors.wave;
      for (let x = 0; x < width; x += PIXEL) {
        const norm = (x / width) * Math.PI * 4;
        const wave1 = Math.sin(norm * 1.5 + tOffset) * 24;
        const wave2 = Math.cos(norm * 3.2 - tOffset * 1.2) * 12;
        ctx.fillRect(x, snap(centerY + wave1 + wave2), PIXEL, PIXEL);
      }

      // Centre frame
      const box = 120;
      ctx.strokeStyle = colors.frame;
      ctx.lineWidth = 2;
      ctx.strokeRect(snap(width / 2 - box / 2), snap(height / 2 - box / 2), box, box);

      if (!reduceMotion || isPlayingPreview) animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlayingPreview]);

  // Timeline progress simulation when playing
  useEffect(() => {
    if (!isPlayingPreview) return;
    const interval = setInterval(() => {
      setProgressPercent((prev) => (prev >= 100 ? 0 : prev + 0.2));
    }, 200);
    return () => clearInterval(interval);
  }, [isPlayingPreview]);

  return (
    <div className="relative w-full border-2 border-edge bg-ground overflow-hidden flex flex-col select-none group">
      {/* Reticle Corner Coordinates */}
      <ReticleCorner position="top-left" label="SYS.01 // VIEWPORT: 4K" />
      <ReticleCorner position="top-right" label="SMPTE // 24.000p" />
      <ReticleCorner position="bottom-left" label="LUT: REC709.EMU" />
      <ReticleCorner position="bottom-right" label="BUS: 0xFD4" />

      {/* Main 16:9 Screen Container */}
      <div className="relative w-full h-[480px] md:h-[440px] lg:h-[460px] bg-ground">
        {/* Underlying Canvas Audio/Waveform Generator */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

        {/* CRT Scanline Overlay */}
        <div className="absolute inset-0 pointer-events-none scanlines" />

        {/* Broadcast Safe Area Overlay Guides */}
        <div className="absolute inset-8 border border-panel-high pointer-events-none">
          <span className="absolute top-3 start-1 font-mono text-[10px] text-muted">
            TITLE SAFE 90%
          </span>
        </div>
        <div className="absolute inset-16 border border-panel-high pointer-events-none hidden sm:block">
          <span className="absolute top-1 start-1 font-mono text-[10px] text-muted">
            ACTION SAFE 80%
          </span>
        </div>

        {/* Center Crosshair */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <CrosshairReticle />
        </div>

        {/* Top HUD Telemetry Bar (SVG / Overlay) */}
        <div className="absolute top-5 inset-x-4 flex items-center justify-between text-xs font-mono pointer-events-none">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 px-2 py-0.5 bg-panel border border-edge text-ink text-xs">
              <span className="w-2 h-2 bg-danger animate-pulse" />
              <span>{t('telemetry.rec')}</span>
              <span className="text-accent-soft ms-1">{smpteTimecode}</span>
            </span>
            <span className="px-2 py-0.5 bg-panel border border-edge text-muted text-[11px] hidden sm:inline-block">
              CODEC: <span className="text-ink">AV1 // 4K // 10-BIT</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 bg-panel border border-edge text-muted text-[11px]">
              FPS: <span className="text-accent-soft font-semibold">{liveFps}</span>
            </span>
            <span className="px-2 py-0.5 bg-panel border border-edge text-muted text-[11px] hidden md:inline-block">
              COLOR: <span className="text-ink">ACEScc // D65</span>
            </span>
          </div>
        </div>

        {/* Central Title & Narrative Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-spark text-ground mb-4">
            <Radio className="w-4 h-4 shrink-0" />
            <span className="type-label">
              {t('hero.badge')}
            </span>
          </div>

          <h1 className="type-hero text-ink max-w-3xl">
            {t('hero.title')}
          </h1>

          <p className="mt-3 px-2 text-sm md:text-base text-ink bg-ground/85 max-w-xl line-clamp-3 md:line-clamp-2">
            {t('hero.subtitle')}
          </p>

          {/* Interactive Trigger Button */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
            <Button
              variant="primary"
              onClick={() => setIsPlayingPreview(!isPlayingPreview)}
            >
              {isPlayingPreview ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>PAUSE MASTER TIMELINE</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current rtl:-scale-x-100" />
                  <span>{t('hero.cta')}</span>
                  <span dir="ltr" className="hidden sm:inline ms-1">[{t('hero.meta_time')}]</span>
                </>
              )}
            </Button>

            <Button
              onClick={() => setIsMuted(!isMuted)}
              className="min-h-10"
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-accent" />}
            </Button>
          </div>
        </div>

        {/* Bottom Playhead / Scrubber Track */}
        <div className="absolute bottom-0 inset-x-0 bg-panel border-t border-edge px-4 pt-2 pb-4">
          {/* Chapter Markers */}
          <div className="flex items-center justify-between text-[11px] font-mono text-muted px-1 mb-1.5 overflow-x-auto gap-2">
            {chapters.map((ch, idx) => (
              <button
                key={ch.id}
                onClick={() => {
                  setActiveChapter(idx);
                  setProgressPercent((idx / chapters.length) * 100);
                }}
                className={`flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  activeChapter === idx ? 'text-spark font-semibold' : 'hover:text-ink'
                }`}
              >
                <span className="text-[10px] text-muted">[{ch.time}]</span>
                <span>{ch.title}</span>
              </button>
            ))}
          </div>

          {/* Interactive Scrub Bar */}
          <div
            dir="ltr"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const newPct = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
              setProgressPercent(newPct);
            }}
            className="relative w-full h-2 bg-ground border border-edge cursor-pointer group/scrub"
          >
            {/* Filled Progress */}
            <div
              className="h-full bg-action"
              style={{ width: `${progressPercent}%` }}
            />
            {/* Playhead Marker */}
            <div
              className="absolute top-1/2 -translate-y-1/2 w-1.5 h-4 bg-ink border border-accent transition-all duration-75 pointer-events-none"
              style={{ left: `calc(${progressPercent}% - 3px)` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
