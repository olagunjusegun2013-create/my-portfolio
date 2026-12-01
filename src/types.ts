export type ThemePreference = 'light' | 'dark' | null;

export type AccentKey = 'c1' | 'c2' | 'c3' | 'c4' | 'c5';

export type ProjectCategory =
  | 'Web Development'
  | 'Technology'
  | 'Education'
  | 'Business'
  | 'Other';

export interface SkillCard {
  id: string;
  accent: AccentKey;
  icon: string;
  title: string;
  focusLabel: string;
  focusValue: string;
  secondLabel: string;
  secondValue: string;
  backSummary: string;
  fullText: string;
  tags: string[];
  level?: number;
  progressLabel?: string;
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory | string;
  completedAt: string;
  summary: string;
  notes: string;
  tools: string[];
  liveUrl: string;
  repoUrl: string;
  coverImage: string;
  accent: AccentKey;
  createdAt: string;
  updatedAt?: string;
}

export interface HeroSlide {
  src: string;
  alt: string;
}

export interface TopicButtonItem {
  index: number;
  label: string;
  icon: string;
}
