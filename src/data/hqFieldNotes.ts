/*
    hqFieldNotes.ts

    Typed loader for all 7 LANZAR Field Notes essays (Transmissions 001-007).
*/

import notesData from './hqFieldNotes.json';

// =====================================
// Types
// =====================================

export interface FieldNoteInlinePart {
  text: string;
  href?: string;
  strong?: boolean;
  em?: boolean;
}

export interface FieldNoteBlock {
  type: 'p' | 'h2' | 'closing';
  text?: string;
  lines?: string[];
  strong?: boolean;
  em?: boolean;
  parts?: FieldNoteInlinePart[];
}

export interface FieldNoteEssay {
  number: number;
  transmissionLabel: string;
  slug: string;
  route: string;
  canonicalUrl: string;
  title: string;
  seoTitle: string;
  description: string;
  blocks: FieldNoteBlock[];
}

// =====================================
// Data & Helpers
// =====================================

export const HQ_FIELD_NOTES: FieldNoteEssay[] = notesData as FieldNoteEssay[];

export function getFieldNoteBySlug(slug?: string | null): FieldNoteEssay | null {
  if (!slug) return null;
  const clean = slug.replace(/\.html$/i, '').toLowerCase();
  return HQ_FIELD_NOTES.find((n) => n.slug === clean) ?? null;
}
