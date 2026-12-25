'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import {
  Search,
  Terminal,
  Database,
  FileText,
  Globe,
  Languages,
  Sliders,
  Cpu,
  CornerDownLeft,
  X,
} from 'lucide-react';

export function CommandPalette() {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    setActiveWorkspace,
    setComplexityFilter,
  } = useWorkspace();

  const { setLanguage } = useDirection();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Fresh state per open comes from the parent remounting this component; only focus is imperative.
  useEffect(() => {
    if (commandPaletteOpen) inputRef.current?.focus();
  }, [commandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  interface CommandItem {
    id: string;
    category: 'WORKSPACE' | 'COMPLEXITY' | 'SYSTEM';
    label: string;
    sublabel: string;
    icon: React.ReactNode;
    action: () => void;
  }

  const items: CommandItem[] = [
    // Workspaces
    {
      id: 'ws-cmd',
      category: 'WORKSPACE',
      label: 'Switch to 01. The Command Center',
      sublabel: 'Hero 16:9 Viewport & Interactive System Topology',
      icon: <Terminal className="w-4 h-4 text-accent-soft" />,
      action: () => {
        setActiveWorkspace('cmd');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'ws-vault',
      category: 'WORKSPACE',
      label: 'Switch to 02. The Knowledge Vault',
      sublabel: 'Companion essays, kernel snapshots & architecture schematics',
      icon: <Database className="w-4 h-4 text-accent-soft" />,
      action: () => {
        setActiveWorkspace('vault');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'ws-dossier',
      category: 'WORKSPACE',
      label: 'Switch to 03. Systems Blueprints',
      sublabel: 'Architecture studies, design targets & 5G network slicing roadmap',
      icon: <FileText className="w-4 h-4 text-accent-soft" />,
      action: () => {
        setActiveWorkspace('dossier');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'ws-network',
      category: 'WORKSPACE',
      label: 'Switch to 04. The Global Network',
      sublabel: 'Slack intake, live edge presence & MENA <-> North America bridge',
      icon: <Globe className="w-4 h-4 text-accent-soft" />,
      action: () => {
        setActiveWorkspace('network');
        setCommandPaletteOpen(false);
      },
    },

    // Complexity Jumps
    {
      id: 'cx-vibe',
      category: 'COMPLEXITY',
      label: 'Complexity: 01 // Vibe-Coding Primer',
      sublabel: 'Speculative multi-turn AST synthesis with Tree-sitter',
      icon: <Sliders className="w-4 h-4 text-muted" />,
      action: () => {
        setActiveWorkspace('vault');
        setComplexityFilter('vibe_primer');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'cx-fullstack',
      category: 'COMPLEXITY',
      label: 'Complexity: 02 // Full-Stack Architecture',
      sublabel: 'QUIC multiplexing & flow-controlled telemetry streams',
      icon: <Sliders className="w-4 h-4 text-muted" />,
      action: () => {
        setActiveWorkspace('vault');
        setComplexityFilter('fullstack_arch');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'cx-systems',
      category: 'COMPLEXITY',
      label: 'Complexity: 03 // Systems Design',
      sublabel: 'Lock-free raft ring buffers and memory-mapped logs',
      icon: <Cpu className="w-4 h-4 text-muted" />,
      action: () => {
        setActiveWorkspace('vault');
        setComplexityFilter('systems_design');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'cx-silicon',
      category: 'COMPLEXITY',
      label: 'Complexity: 04 // Silicon Limits',
      sublabel: 'io_uring fixed buffers and direct bare-metal hardware hooks',
      icon: <Cpu className="w-4 h-4 text-muted" />,
      action: () => {
        setActiveWorkspace('vault');
        setComplexityFilter('silicon_limits');
        setCommandPaletteOpen(false);
      },
    },

    // System Language switches
    {
      id: 'sys-lang-en',
      category: 'SYSTEM',
      label: 'Set Direction: English (LTR // Left-to-Right)',
      sublabel: 'Mirror layout to standard Western IDE orientation',
      icon: <Languages className="w-4 h-4 text-ink" />,
      action: () => {
        setLanguage('en');
        setCommandPaletteOpen(false);
      },
    },
    {
      id: 'sys-lang-ar',
      category: 'SYSTEM',
      label: 'Set Direction: Arabic (RTL // اليمين إلى اليسار)',
      sublabel: 'عكس تخطيط الواجهة مع الإبقاء على المصطلحات الهندسية',
      icon: <Languages className="w-4 h-4 text-accent-soft" />,
      action: () => {
        setLanguage('ar');
        setCommandPaletteOpen(false);
      },
    },
  ];

  const filteredItems = items.filter((item) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.sublabel.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      setCommandPaletteOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-well/90 px-3">
      <div
        className="w-full max-w-xl bg-panel border-2 border-accent shadow-pixel overflow-hidden text-sm select-none"
        onKeyDown={handleKeyDown}
      >
        {/* Top Input Header */}
        <div className="flex items-center gap-2 px-3 py-3 border-b border-edge bg-ground">
          <Search className="w-4 h-4 text-accent shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command or filter (e.g. 'vault', 'systems', 'arabic')..."
            className="w-full bg-transparent border-none text-ink placeholder:text-muted text-sm"
          />
          <button
            onClick={() => setCommandPaletteOpen(false)}
            aria-label="Close command palette"
            className="text-muted hover:text-ink p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto divide-y divide-edge">
          {filteredItems.length === 0 ? (
            <div className="p-4 text-center text-muted text-xs">
              NO MATCHING COMMANDS IN DISPATCH BUS
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => item.action()}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`relative flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors ${
                    isSelected ? 'bg-panel-high text-ink' : 'text-muted'
                  }`}
                >
                  {isSelected && <span className="absolute inset-y-0 start-0 w-1 bg-action" />}
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="shrink-0">{item.icon}</span>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink truncate">
                          {item.label}
                        </span>
                        <span className="font-mono text-[10px] px-1 bg-ground border border-edge text-accent-soft shrink-0">
                          {item.category}
                        </span>
                      </div>
                      <span className="text-xs text-muted truncate">
                        {item.sublabel}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <CornerDownLeft className="w-3.5 h-3.5 text-accent-soft shrink-0 ms-2" />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Status Help */}
        <div className="px-3 py-2 bg-ground border-t border-edge flex items-center justify-between gap-3 font-mono text-[11px] text-muted">
          <div className="flex items-center gap-3">
            <span>↑↓ NAVIGATE</span>
            <span>ENTER SELECT</span>
            <span>ESC CLOSE</span>
          </div>
          <span className="text-accent-soft">PETABYTE COMMAND DISPATCH</span>
        </div>
      </div>
    </div>
  );
}
