export type WorkspaceId = 'cmd' | 'vault' | 'dossier' | 'network';

export type Language = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

/** Text that is either the same in both languages, such as a product name, or translated. */
export type Localized = string | Record<Language, string>;

export type SkillId = 'frontend' | 'backend' | 'systems' | 'ai' | 'media';
export type ProjectId = 'platform' | 'private-5g' | 'dog-retrieval' | 'control-research';

export interface SkillNode {
  id: SkillId;
  index: string;
  /** Latin code name, the same in both languages. */
  code: string;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  tools: readonly Localized[];
  /** Neighbours on the map. List each pair on both nodes. */
  linkedTo: readonly SkillId[];
  /** Projects that use this skill. */
  projects: readonly ProjectId[];
  /** Centre of the node on the wide map, in percent from the reading start and the top. */
  position: { x: number; y: number };
}

export type ProjectStatus = 'live' | 'progress' | 'code' | 'research';

export interface Project {
  id: ProjectId;
  index: string;
  status: ProjectStatus;
  kind: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  points: Record<Language, readonly string[]>;
  stack: readonly Localized[];
  /** Hardware and software shares, in percent. */
  split?: { hardware: number; software: number };
  repoUrl?: string;
}
