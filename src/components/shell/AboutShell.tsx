'use client';

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import type { WorkspaceId } from '@/types';
import { AboutNavbar } from '@/components/nav/AboutNavbar';
import { CommandRail } from './CommandRail';
import { BottomStatusBar } from './BottomStatusBar';
import { CommandPalette } from './CommandPalette';
import { CommandCenterWorkspace } from '@/components/workspaces/CommandCenterWorkspace';
import { VaultWorkspace } from '@/components/workspaces/VaultWorkspace';
import { DossierWorkspace } from '@/components/workspaces/DossierWorkspace';
import { NetworkWorkspace } from '@/components/workspaces/NetworkWorkspace';

const WORKSPACES: Record<WorkspaceId, React.ComponentType> = {
  cmd: CommandCenterWorkspace,
  vault: VaultWorkspace,
  dossier: DossierWorkspace,
  network: NetworkWorkspace,
};

export function AboutShell() {
  const { activeWorkspace, commandPaletteOpen } = useWorkspace();
  const { direction, language } = useDirection();
  const Workspace = WORKSPACES[activeWorkspace];

  return (
    // dvh, not vh: on iPhone 100vh reaches behind Safari's toolbar and hides the bottom bar.
    <div
      dir={direction}
      lang={language}
      className="app-shell w-full h-dvh flex flex-col bg-ground text-ink overflow-hidden font-sans antialiased pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
    >
      <AboutNavbar />

      <div className="flex-1 min-h-0 flex flex-row overflow-hidden relative border-t-2 border-edge">
        <CommandRail />
        <main className="flex-1 min-w-0 h-full overflow-hidden bg-ground flex flex-col relative">
          <Workspace />
        </main>
      </div>

      <BottomStatusBar />

      <CommandPalette key={commandPaletteOpen ? 'open' : 'closed'} />
    </div>
  );
}
