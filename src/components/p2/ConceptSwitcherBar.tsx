/*
    ConceptSwitcherBar.tsx

    Lightweight local-only preview switcher for comparing P2 Item 10
    homepage concepts (A: World + Utility, B: Split Deck, C: Skyline Stage).
*/

// =====================================
// Types
// =====================================

export type HomepageConceptId = 'a' | 'b' | 'c';

interface ConceptOption {
  id: HomepageConceptId;
  short: string;
  label: string;
}

const CONCEPT_OPTIONS: ConceptOption[] = [
  { id: 'a', short: 'A', label: 'World + Utility' },
  { id: 'b', short: 'B', label: 'Split Deck' },
  { id: 'c', short: 'C', label: 'Skyline Stage' }
];

// =====================================
// Props
// =====================================

interface ConceptSwitcherBarProps {
  concept: HomepageConceptId;
  onSelect: (concept: HomepageConceptId) => void;
}

// =====================================
// Component
// =====================================

export function ConceptSwitcherBar({ concept, onSelect }: ConceptSwitcherBarProps) {
  return (
    <div
      className="p2-switcher-bar"
      role="group"
      aria-label="Local Homepage Concept Preview Switcher"
    >
      <span className="p2-switcher-badge">LOCAL P2</span>
      {CONCEPT_OPTIONS.map((opt) => {
        const active = concept === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            className={`p2-switcher-pill ${active ? 'is-active' : ''}`}
            aria-pressed={active}
            onClick={() => onSelect(opt.id)}
          >
            <span className="p2-switcher-key">{opt.short}</span>
            <span className="p2-switcher-text">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
