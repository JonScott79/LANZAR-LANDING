/*
    hqStoryChapters.ts

    Typed loader for all 10 chapters of "The Future They Imagined".
*/

import chaptersData from './hqStoryChapters.json';

// =====================================
// Types
// =====================================

export interface StoryInlinePart {
  text: string;
  strong?: boolean;
  em?: boolean;
}

export interface StoryBlock {
  type: 'p' | 'h2';
  text?: string;
  strong?: boolean;
  em?: boolean;
  parts?: StoryInlinePart[];
}

export interface StoryChapter {
  number: number;
  numberLabel: string;
  arcLabel: string;
  slug: string;
  route: string;
  canonicalUrl: string;
  title: string;
  shortTitle: string;
  artworkUrl: string;
  artworkAlt: string;
  summary: string;
  blocks: StoryBlock[];
}

// =====================================
// Data & Helpers
// =====================================

export const HQ_STORY_CHAPTERS: StoryChapter[] = chaptersData as StoryChapter[];

export function getStoryChapterBySlug(slug?: string | null): StoryChapter | null {
  if (!slug) return null;
  const clean = slug.replace(/\.html$/i, '').toLowerCase();
  return HQ_STORY_CHAPTERS.find((c) => c.slug === clean) ?? null;
}
