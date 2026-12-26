'use client';

import { Search } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { RewindButton } from '@/components/shell/RewindToHub';
import { Button } from '@/components/ui/Button';
import { SiteBar } from './SiteBar';
import s from './nav.module.css';

export function AboutNavbar() {
  const { toggleCommandPalette } = useWorkspace();
  const { language, setLanguage, copy } = useDirection();
  const t = copy.shell;

  return (
    <header className={s.dock} data-testid="navbar">
      <SiteBar lang={language} path="/about" onSwitch={setLanguage}>
        <RewindButton />
        <Button onClick={toggleCommandPalette} className="ms-auto shrink-0" title={t.openPalette} aria-label={t.openPalette} data-testid="open-palette">
          <Search className="w-4 h-4 text-accent" />
          <span className="hidden sm:inline">{t.commands}</span>
          <kbd className="hidden bg-panel px-1.5 font-mono text-xs font-semibold text-ink md:inline">⌘K</kbd>
        </Button>
      </SiteBar>
    </header>
  );
}
