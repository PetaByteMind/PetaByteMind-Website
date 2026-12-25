'use client';

import React, { useState } from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { SYSTEM_PILLARS } from '@/data/content';
import type { SystemPillarId } from '@/types';
import { ReticleCorner } from './ReticleCorner';
import { PixelSprite } from '@/components/ui/PixelSprite';

export function SystemNodeGraph() {
  const { activePillarNode, setActivePillarNode } = useWorkspace();
  const { language } = useDirection();
  const [hoveredNode, setHoveredNode] = useState<SystemPillarId | null>(null);

  const activeOrHovered = hoveredNode || activePillarNode;
  const currentPillar = SYSTEM_PILLARS.find((p) => p.id === activeOrHovered) || SYSTEM_PILLARS[0];

  // Pre-calculated node coordinates for SVG viewBox 0 0 1000 600
  const nodeCoords: Record<SystemPillarId, { x: number; y: number }> = {
    systems_philosophy: { x: 260, y: 160 },
    fullstack_architecture: { x: 740, y: 160 },
    vibe_coding: { x: 740, y: 440 },
    hardware_mechanics: { x: 260, y: 440 },
  };

  // Define edge links between nodes
  const edges: Array<[SystemPillarId, SystemPillarId]> = [
    ['systems_philosophy', 'fullstack_architecture'],
    ['fullstack_architecture', 'vibe_coding'],
    ['vibe_coding', 'hardware_mechanics'],
    ['hardware_mechanics', 'systems_philosophy'],
    ['systems_philosophy', 'hardware_mechanics'],
    ['fullstack_architecture', 'hardware_mechanics'],
  ];

  const isEdgeActive = (source: SystemPillarId, target: SystemPillarId) => {
    return (
      (activeOrHovered === source && currentPillar.connectedTo.includes(target)) ||
      (activeOrHovered === target && currentPillar.connectedTo.includes(source))
    );
  };

  return (
    <div className="relative w-full h-full min-h-[420px] bg-ground border border-edge p-4 flex flex-col justify-between overflow-hidden select-none">
      <ReticleCorner position="top-left" label="TOPOLOGY // GRAPH-01" />
      <ReticleCorner position="top-right" label="CLK: 4.80GHz" />
      <ReticleCorner position="bottom-left" label="NODES: 04 ACTIVE" />
      <ReticleCorner position="bottom-right" label="BUS: RING-SYNC" />

      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-edge pb-2.5 mb-2 z-10">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-accent" />
          <span className="type-label text-ink">
            {language === 'ar' ? 'طبولوجيا النظم التفاعلية' : 'INTERACTIVE SYSTEM TOPOLOGY'}
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted">
          SELECT NODE TO INSPECT BUS
        </span>
      </div>

      {/* SVG Canvas for Topological Graph */}
      <div className="relative flex-1 w-full flex items-center justify-center">
        <svg
          viewBox="0 0 1000 600"
          className="w-full h-full max-h-[380px]"
          shapeRendering="crispEdges"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Subtle Background Grid Mesh */}
          <defs>
            <pattern id="node-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" strokeWidth="1" className="stroke-panel-low" />
            </pattern>
          </defs>
          <rect width="1000" height="600" fill="url(#node-grid)" />

          {/* Central Bus Circle */}
          <rect x="380" y="180" width="240" height="240" fill="none" strokeWidth="2" strokeDasharray="8 8" className="stroke-edge" />
          <svg x="476" y="276" width="48" height="48">
            <PixelSprite name="microchip" size={48} />
          </svg>
          <text
            x="500"
            y="346"
            textAnchor="middle"
            className="font-mono text-[14px] fill-muted"
          >
            SYS.CENTRAL.BUS
          </text>

          {/* Edges / Connections */}
          {edges.map(([src, tgt], idx) => {
            const p1 = nodeCoords[src];
            const p2 = nodeCoords[tgt];
            const active = isEdgeActive(src, tgt);

            return (
              <g key={`edge-${idx}`}>
                {/* Base Edge */}
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  strokeWidth={active ? 4 : 2}
                  className={active ? 'stroke-accent' : 'stroke-edge'}
                />
                {/* Pulse along active edge */}
                {active && (
                  <line
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    strokeWidth={4}
                    strokeDasharray="8 48"
                    className="animate-pulse stroke-spark"
                  />
                )}
              </g>
            );
          })}

          {/* Interactive Pillar Nodes */}
          {SYSTEM_PILLARS.map((node) => {
            const pos = nodeCoords[node.id];
            const isSelected = activePillarNode === node.id;
            const isHovered = hoveredNode === node.id;
            const isActive = isSelected || isHovered;

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={() => setActivePillarNode(node.id)}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer group"
              >
                {/* Stepped node tile */}
                <rect x="-36" y="-36" width="72" height="72" strokeWidth="4" className={isActive ? 'fill-accent stroke-spark' : 'fill-panel stroke-edge'} />

                {/* Index Monogram Text */}
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  className={`font-brand text-[16px] ${isActive ? 'fill-ground' : 'fill-ink'}`}
                >
                  {node.index}
                </text>
                <text
                  x="0"
                  y="24"
                  textAnchor="middle"
                  className={`font-mono text-[12px] ${isActive ? 'fill-ground' : 'fill-muted'}`}
                >
                  PILLAR
                </text>

                {/* Node Title Label Box */}
                <g transform="translate(0, 62)">
                  <rect
                    x="-190"
                    y="-16"
                    width="380"
                    height="32"
                    strokeWidth="2"
                    className={isActive ? 'fill-ground stroke-spark' : 'fill-panel stroke-edge'}
                  />
                  <text
                    x="0"
                    y="6"
                    textAnchor="middle"
                    className={`font-label text-[16px] uppercase ${isActive ? 'fill-spark' : 'fill-ink'}`}
                  >
                    {language === 'ar' ? node.labelAr : node.label}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Footer Navigation Bar */}
      <div className="flex items-center justify-between border-t border-edge pt-2 text-[11px] font-mono text-muted z-10">
        <div className="flex items-center gap-3">
          <span>ACTIVE: <span className="text-accent-soft">{currentPillar.index}{' // '}{currentPillar.label}</span></span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-accent inline-block" />
          <span>CONNECTED BUS: {currentPillar.connectedTo.length} NODES</span>
        </div>
      </div>
    </div>
  );
}
