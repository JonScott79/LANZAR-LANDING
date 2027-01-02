/*
    InteriorInformationPanel.tsx

    Floating Atomic Age info panel displaying active interior station details.

    Responsibilities

    - Show station title, subtitle, dialogue/concept-status card, highlights, and CTAs
    - Trigger HQ in-world readers (Story Archive, Field Notes, Contact, Privacy/Terms)
    - Avoid substituting portrait cards for characters awaiting approved 3D concept renders
*/

import type {
  BuildingConfig,
  InteriorActionKey,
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
  onTriggerAction?: (action: InteriorActionKey) => void;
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
  onTriggerAction,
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

  const isConceptPending =
    activeObject.category === 'character' && activeObject.characterConceptReady === false;

  const renderActionCTA = () => {
    if (!activeObject.cta) return null;

    if ('href' in activeObject.cta) {
      return (
        <a
          className="telemetry-cta is-primary"
          href={activeObject.cta.href}
          target={activeObject.cta.external ? '_blank' : undefined}
          rel={activeObject.cta.external ? 'noopener noreferrer' : undefined}
        >
          {activeObject.cta.label} {activeObject.cta.external ? '↗' : '→'}
        </a>
      );
    }

    const { action, label } = activeObject.cta;

    if (action === 'next-dialogue') {
      return (
        <>
          <button
            type="button"
            className="telemetry-cta is-primary"
            onClick={onNextDialogue}
          >
            {label} →
          </button>
          {building.primaryAction.external && (
            <a
              className="telemetry-cta is-secondary"
              href={building.primaryAction.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {building.primaryAction.label} ↗
            </a>
          )}
        </>
      );
    }

    if (action === 'exit-interior') {
      return (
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
      );
    }

    return (
      <>
        <button
          type="button"
          className="telemetry-cta is-primary"
          onClick={() => onTriggerAction?.(action)}
        >
          {label} →
        </button>
        {action === 'open-hq-privacy' && (
          <button
            type="button"
            className="telemetry-cta is-secondary"
            onClick={() => onTriggerAction?.('open-hq-terms')}
          >
            Open Terms of Service →
          </button>
        )}
        {(action === 'open-pythos-terminal' ||
          action === 'open-pythos-equations' ||
          action === 'open-pythos-physics') && (
          <a
            className="telemetry-cta is-secondary"
            href="https://pythos.lanzar.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            Launch Pythos App ↗
          </a>
        )}
        {action === 'open-pythos-research' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://pythos.lanzar.me/education/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Pythos for Education ↗
          </a>
        )}
        {(action === 'open-web-brief' || action === 'open-web-meet-jon') && (
          <button
            type="button"
            className="telemetry-cta is-secondary"
            onClick={() => onTriggerAction?.('open-web-consultation')}
          >
            Schedule Free Briefing →
          </button>
        )}
        {action === 'open-web-capabilities' && (
          <button
            type="button"
            className="telemetry-cta is-secondary"
            onClick={() => onTriggerAction?.('open-web-pricing')}
          >
            View Official Pricing →
          </button>
        )}
        {action === 'open-id-auth-server' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://auth.lanzar.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open auth.lanzar.me ↗
          </a>
        )}
        {action === 'open-id-developers' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://auth-api.lanzar.me/.well-known/openid-configuration"
            target="_blank"
            rel="noopener noreferrer"
          >
            OIDC Discovery Metadata ↗
          </a>
        )}
        {(action === 'open-threadline-engine' || action === 'open-threadline-launch') && (
          <a
            className="telemetry-cta is-secondary"
            href="https://threadline.lanzar.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            Launch Threadline ↗
          </a>
        )}
        {action === 'open-clients-portal' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://portal.lanzar.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Client Portal ↗
          </a>
        )}
        {action === 'open-clients-support' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://tickets.lanzar.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Support Tickets ↗
          </a>
        )}
        {action === 'open-clients-it-plans' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://it.lanzar.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit Local IT (it.lanzar.me) ↗
          </a>
        )}
        {action === 'open-labs-ai' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://ai.lanzar.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            Launch LANZAR AI ↗
          </a>
        )}
        {action === 'open-labs-thermopredict' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://predict.wpi.edu"
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit ThermoPredict ↗
          </a>
        )}
        {action === 'open-coffee-patrol-map' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://stirmycoffee.com/map.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Live Patrol Map ↗
          </a>
        )}
        {action === 'open-coffee-coffeenomics' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://stirmycoffee.com/coffeenomics.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Live Coffeenomics ↗
          </a>
        )}
        {action === 'open-coffee-rankings' && (
          <a
            className="telemetry-cta is-secondary"
            href="https://stirmycoffee.com/rankings.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            View Patrol Rankings ↗
          </a>
        )}
      </>
    );
  };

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
        isConceptPending ? (
          <div className="facility-brief-notice" role="status" style={{ marginBottom: '10px' }}>
            {activeObject.comingSoonLabel ? (
              <>
                <strong>{activeObject.comingSoonLabel}</strong> — {currentDialogue}
              </>
            ) : (
              <>
                <strong>Coming Soon:</strong> {currentDialogue}
              </>
            )}
          </div>
        ) : (
          <div className="telemetry-character-card">
            <img
              className="telemetry-character-avatar"
              src={building.character.portraitUrl}
              alt={building.character.name}
              width={44}
              height={44}
              decoding="async"
            />
            <div>
              <div className="telemetry-character-name">
                {building.character.name}
              </div>
              <p className="telemetry-character-quote">“{currentDialogue}”</p>
            </div>
          </div>
        )
      )}

      <p className="telemetry-desc">{activeObject.description}</p>

      <ul className="telemetry-highlights">
        {activeObject.highlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div className="telemetry-actions">{renderActionCTA()}</div>

      <div className="telemetry-footer">
        <span>{building.buildingName.toUpperCase()}</span>
        <span>{building.interior?.roomTitle}</span>
      </div>
    </aside>
  );
}
