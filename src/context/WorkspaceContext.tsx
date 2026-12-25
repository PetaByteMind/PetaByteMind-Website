'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { InquiryType } from '@/lib/contracts';
import type { ProjectId, SkillId, WorkspaceId } from '@/types';

interface WorkspaceContextValue {
  activeWorkspace: WorkspaceId;
  setActiveWorkspace: (id: WorkspaceId) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  activeSkill: SkillId;
  setActiveSkill: (id: SkillId) => void;
  /** Shows a skill on the map, from any tab. */
  openSkill: (id: SkillId) => void;
  /** The project card the vault scrolls to when it opens. */
  focusedProject: ProjectId | null;
  openProject: (id: ProjectId) => void;
  /** What the request form is about. */
  inquiry: InquiryType;
  setInquiry: (type: InquiryType) => void;
  openRequest: (type: InquiryType) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [activeWorkspace, setWorkspace] = useState<WorkspaceId>('cmd');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [activeSkill, setActiveSkill] = useState<SkillId>('frontend');
  const [focusedProject, setFocusedProject] = useState<ProjectId | null>(null);
  const [inquiry, setInquiry] = useState<InquiryType>('collaboration');

  const setActiveWorkspace = (id: WorkspaceId) => {
    setFocusedProject(null);
    setWorkspace(id);
  };

  // Keyboard shortcut listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <WorkspaceContext.Provider
      value={{
        activeWorkspace,
        setActiveWorkspace,
        commandPaletteOpen,
        setCommandPaletteOpen,
        toggleCommandPalette: () => setCommandPaletteOpen((prev) => !prev),
        activeSkill,
        setActiveSkill,
        openSkill: (id) => {
          setActiveSkill(id);
          setActiveWorkspace('cmd');
        },
        focusedProject,
        openProject: (id) => {
          setWorkspace('vault');
          setFocusedProject(id);
        },
        inquiry,
        setInquiry,
        openRequest: (type) => {
          setInquiry(type);
          setActiveWorkspace('network');
        },
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
