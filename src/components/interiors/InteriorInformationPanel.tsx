/*
    InteriorInformationPanel.tsx

    Floating Atomic Age info panel displaying active interior station details.

    Responsibilities

    - Show station title, subtitle, Pythos character portrait & rotating dialogue
    - Provide direct CTA to launch https://pythos.lanzar.me or exit back to exterior
*/

import type {
  BuildingConfig,
  InteriorObjectConfig
} from '../../config/buildings';

// =====================================
// Props
// =====================================

interface InteriorInformationPanelProps {
  building: BuildingConfig;
  activeObject: InteriorObjectConfig;
  dialogueIndex: number;
  onNextDialogue: () => void;
  onExitInterior: () => void;
  onReturnToWorld: () => void;
}

// =====================================
// Component
// =====================================

export function InteriorInformationPanel({
  building,
  activeObject,
  dialogueIndex,
  onNextDialogue,
  onExitInterior,
  onReturnToWorld
}: InteriorInformationPanelProps) {
  const accentStyle = {
    '--panel-accent': activeObject.accentColor
  } as React.CSSProperties;

  const currentDialogue =
    activeObject.dialogues && activeObject.dialogues.length > 0
      ? activeObject.dialogues[dialogueIndex % activeObject.dialogues.length]
      : null;

  return (
    <aside
      className="telemetry-panel interior-info-panel"
      style={accentStyle}
      aria-live="polite"
      aria-label={`${activeObject.name} Details`}
    >
      <div className="telemetry-strip">
        <span className="telemetry-kicker">{activeObject.subtitle}</span>
        <span className="telemetry-status">{activeObject.category.toUpperCase()}</span>
      </div>

      <h2 className="telemetry-title">{activeObject.name}</h2>

      {activeObject.category === 'character' && building.character && currentDialogue && (
        <div className="telemetry-character-card">
          <img
            className="telemetry-character-avatar"
            src={building.character.portraitUrl}
            alt={building.character.name}
          />
          <div>
            <div className="telemetry-character-name">
              {building.character.name}
            </div>
            <p className="telemetry-character-quote">“{currentDialogue}”</p>
          </div>
        </div>
      )}

      <p className="telemetry-desc">{activeObject.description}</p>

      <ul className="telemetry-highlights">
        {activeObject.highlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div className="telemetry-actions">
        {activeObject.cta && 'href' in activeObject.cta && (
          <a
            className="telemetry-cta is-primary"
            href={activeObject.cta.href}
            target={activeObject.cta.external ? '_blank' : undefined}
            rel={activeObject.cta.external ? 'noopener noreferrer' : undefined}
          >
            {activeObject.cta.label} {activeObject.cta.external ? '↗' : '→'}
          </a>
        )}

        {activeObject.cta && 'action' in activeObject.cta && activeObject.cta.action === 'next-dialogue' && (
          <>
            <button
              type="button"
              className="telemetry-cta is-primary"
              onClick={onNextDialogue}
            >
              {activeObject.cta.label} →
            </button>
            <a
              className="telemetry-cta is-secondary"
              href={building.primaryAction.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              Launch Pythos App ↗
            </a>
          </>
        )}

        {activeObject.cta && 'action' in activeObject.cta && activeObject.cta.action === 'exit-interior' && (
          <>
            <button
              type="button"
              className="telemetry-cta is-primary"
              onClick={onExitInterior}
            >
              ← Exit to Exterior
            </button>
            <button
              type="button"
              className="telemetry-cta is-secondary"
              onClick={onReturnToWorld}
            >
              Return to World
            </button>
          </>
        )}
      </div>

      <div className="telemetry-footer">
        <span>{building.buildingName.toUpperCase()}</span>
        <span>{building.interior?.roomTitle}</span>
      </div>
    </aside>
  );
}
