export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface LanguageBreakdown {
  language: string;
  bytes: number;
  percentage: number;
  color: string;
}

export interface ProductivityHour {
  hour: number; // 0-23
  count: number;
}

export interface CommitVibes {
  fix: number;
  feat: number;
  refactor: number;
  wip: number;
  docs: number;
  other: number;
  topWord: string;
  totalCommits: number;
}

export type ArchetypeName =
  | "The Midnight Refactorer"
  | "The One-Commit Wonder"
  | "The Streak Machine"
  | "The Polyglot"
  | "The Weekend Warrior"
  | "The Early Bird"
  | "The Fix-It Felix"
  | "The Feature Factory";

export interface Archetype {
  name: ArchetypeName;
  description: string;
  emoji: string;
}

export interface GitWrappedData {
  username: string;
  avatarUrl: string;
  year: number;
  totalCommits: number;
  totalRepos: number;
  longestStreak: number;
  heatmap: HeatmapDay[];
  languages: LanguageBreakdown[];
  productivityClock: ProductivityHour[];
  commitVibes: CommitVibes;
  archetype: Archetype;
}

export interface AnalyzeProgress {
  stage: string;
  current: number;
  total: number;
}
