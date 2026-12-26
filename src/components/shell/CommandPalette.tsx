'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { SKILLS } from '@/data/about';
import { INFO_PATH } from '@/data/contact';
import { PORTAL_PATH } from '@/data/portal';
import { TABS } from './CommandRail';
import { useRewindToHub } from './RewindToHub';
import { Search, Rewind, Phone, Link2, Mail, Languages, Cpu, CornerDownLeft, X, type LucideIcon } from 'lucide-react';

interface CommandItem {
  id: string;
  group: 'tab' | 'skill' | 'site' | 'language';
  label: string;
  hint: string;
  /** Extra words to match, such as the other language's name for it. */
  keywords?: string;
  icon: LucideIcon;
  run: () => void;
}

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setActiveWorkspace, openSkill } = useWorkspace();
  const { language, setLanguage, copy } = useDirection();
  const router = useRouter();
  const rewind = useRewindToHub();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const t = copy.palette;

  // Fresh state per open comes from the parent remounting this component; only focus is imperative.
  useEffect(() => {
    if (commandPaletteOpen) inputRef.current?.focus();
  }, [commandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  const other = language === 'en' ? 'ar' : 'en';
  const items: CommandItem[] = [
    ...TABS.map(
      ({ id, icon }): CommandItem => ({
        id: `tab-${id}`,
        group: 'tab',
        label: `${copy.nav[id].code}: ${copy.nav[id].label}`,
        hint: t.tabs[id],
        icon,
        run: () => setActiveWorkspace(id),
      }),
    ),
    {
      id: 'site-hub',
      group: 'site',
      label: copy.rewind.action,
      hint: copy.rewind.hint,
      keywords: 'home homepage hub rewind back الصفحة الرئيسية رجوع',
      icon: Rewind,
      run: rewind,
    },
    ...SKILLS.map(
      (skill): CommandItem => ({
        id: `skill-${skill.id}`,
        group: 'skill',
        label: `${skill.title[language]} (${skill.code})`,
        hint: t.skillHint,
        keywords: [skill.title.en, skill.title.ar, ...skill.tools.map((tool) => (typeof tool === 'string' ? tool : `${tool.en} ${tool.ar}`))].join(' '),
        icon: Cpu,
        run: () => openSkill(skill.id),
      }),
    ),
    {
      id: 'site-links',
      group: 'site',
      ...t.links,
      keywords: 'm11f20 social accounts x twitter github linkedin facebook instagram tiktok whatsapp روابط حسابات واتساب',
      icon: Link2,
      run: () => router.push(`/${language}${PORTAL_PATH}`),
    },
    {
      id: 'site-info',
      group: 'site',
      ...t.info,
      keywords: 'info support contact email address بريد إيميل دعم تواصل',
      icon: Mail,
      run: () => router.push(`/${language}${INFO_PATH}`),
    },
    { id: 'site-ask', group: 'site', ...t.ask, icon: Phone, run: () => router.push(`/${language}#ask`) },
    {
      id: 'language',
      group: 'language',
      label: other === 'ar' ? t.arabic : t.english,
      hint: t.languageHint,
      keywords: 'arabic english عربي إنجليزي',
      icon: Languages,
      run: () => setLanguage(other),
    },
  ];

  const q = query.toLowerCase().trim();
  const matches = items.filter((item) => `${item.label} ${item.hint} ${t.groups[item.group]} ${item.keywords ?? ''}`.toLowerCase().includes(q));

  const run = (item: CommandItem | undefined) => {
    if (!item) return;
    setCommandPaletteOpen(false);
    item.run();
  };

  const move = (step: number) => {
    if (!matches.length) return;
    const next = (selectedIndex + step + matches.length) % matches.length;
    setSelectedIndex(next);
    document.getElementById(`command-${matches[next].id}`)?.scrollIntoView({ block: 'nearest' });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      move(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter' && e.target === inputRef.current) {
      e.preventDefault();
      run(matches[selectedIndex]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[max(1rem,env(safe-area-inset-top))] md:pt-20 bg-well/90 px-3"
      onPointerDown={(e) => e.target === e.currentTarget && setCommandPaletteOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        className="w-full max-w-xl bg-panel border-2 border-accent shadow-pixel overflow-hidden text-sm"
        onKeyDown={handleKeyDown}
        data-testid="command-palette"
      >
        <div className="flex items-center gap-2 ps-3 border-b border-edge bg-ground">
          <Search className="w-4 h-4 text-accent shrink-0" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-list"
            aria-activedescendant={matches[selectedIndex] && `command-${matches[selectedIndex].id}`}
            aria-label={t.placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={t.placeholder}
            className="w-full min-w-0 min-h-12 bg-transparent border-none text-base md:text-sm text-ink placeholder:text-muted focus-visible:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            aria-label={t.close}
            className="grid size-11 shrink-0 place-items-center text-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div id="command-list" role="listbox" aria-label={t.title} className="max-h-[50dvh] md:max-h-96 overflow-y-auto divide-y divide-edge">
          {matches.length === 0 && <p className="p-4 text-center text-muted">{t.empty}</p>}
          {matches.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                id={`command-${item.id}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => run(item)}
                // Only a pointer that really moved: the list redraws under a resting one, which would steal the keyboard's choice.
                onPointerMove={(e) => (e.movementX || e.movementY) && setSelectedIndex(idx)}
                className={`relative flex items-center gap-3 px-4 py-2.5 cursor-pointer select-none ${isSelected ? 'bg-panel-high text-ink' : 'text-muted'}`}
              >
                {isSelected && <span className="absolute inset-y-0 start-0 w-1 bg-action" />}
                <Icon className="w-4 h-4 text-accent-soft" />
                <div className="flex flex-1 flex-col min-w-0">
                  <span className="font-medium text-ink truncate">
                    <bdi>{item.label}</bdi>
                  </span>
                  <span className="text-xs leading-5 truncate">{item.hint}</span>
                </div>
                <span className="hidden sm:inline text-[11px] px-1.5 bg-ground border border-edge text-accent-soft shrink-0">{t.groups[item.group]}</span>
                {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-accent-soft" />}
              </div>
            );
          })}
        </div>

        <div className="hidden px-3 py-2 bg-ground border-t border-edge md:flex items-center gap-4 text-[11px] text-muted" aria-hidden="true">
          {t.hints.map((hint) => (
            <span key={hint}>{hint}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
