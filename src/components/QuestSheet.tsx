import { useState } from 'react';
import { QUESTS, type Quest } from '../data/content';
import { isDoneThisWeek, useStore } from '../store';
import { Sheet, Sparkle } from './ui';
import { Sym } from './icons';

const CAT_LABEL = { umwelt: 'UMWELT', sozial: 'SOZIAL', team: 'TEAM' } as const;

/** Kartenfarbe je Quest: Team = Amethyst, sonst Enviro = Malachite, Social = Watermelon. */
export function questColors(q: Quest) {
  if (q.category === 'team') return { bg: 'var(--violet)', fg: 'var(--white)' };
  return q.score === 'enviro' ? { bg: 'var(--green)', fg: 'var(--ink)' } : { bg: 'var(--red)', fg: 'var(--ink)' };
}
export const catLabel = (q: Quest) => CAT_LABEL[q.category];

/** Punkte-Plakette (runder Sticker) */
export function PointsBadge({ q, size = 64 }: { q: Quest; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        flex: '0 0 auto',
        borderRadius: '50%',
        border: 'var(--line)',
        background: 'var(--yellow)',
        color: 'var(--ink)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transform: 'rotate(8deg)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <span className="display" style={{ fontSize: size * 0.3, lineHeight: 1 }}>
        +{q.points}
      </span>
      <span style={{ fontSize: 10, fontWeight: 700 }}>{q.score === 'enviro' ? 'Enviro' : 'Social'}</span>
    </div>
  );
}

/** Quest-Details: annehmen, Foto-Beleg hochladen, als erledigt melden. */
export function QuestSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const quest = QUESTS.find((q) => q.id === id)!;
  const active = useStore((s) => s.activeQuests.includes(id));
  const done = useStore((s) => isDoneThisWeek(s.completedWeek, id));
  const accept = useStore((s) => s.acceptQuest);
  const drop = useStore((s) => s.dropQuest);
  const complete = useStore((s) => s.completeQuest);
  const [photo, setPhoto] = useState<string | null>(null);
  const c = questColors(quest);

  return (
    <Sheet title="Quest" onClose={onClose}>
      <article className="card row" style={{ background: c.bg, color: c.fg, alignItems: 'flex-start' }}>
        <div className="col grow" style={{ gap: 8 }}>
          <span className="tag-dark">{catLabel(quest)}</span>
          <h2 className="h1" style={{ fontSize: 24 }}>
            {quest.title}
          </h2>
          <p className="small">{quest.meta}</p>
          {quest.sponsor && (
            <span className="pill" style={{ alignSelf: 'flex-start' }}>
              Sponsored · {quest.sponsor}
            </span>
          )}
        </div>
        <PointsBadge q={quest} />
      </article>

      <p style={{ fontSize: 15, lineHeight: 1.5 }}>{quest.description}</p>

      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <span className="pill">
          <Sym name="leaf" size={16} /> +{quest.points} Blätter
        </span>
        <span className="pill">
          <Sym name={quest.score === 'enviro' ? 'drop' : 'sun'} size={16} /> {quest.score === 'enviro' ? 'Wasser' : 'Sonne'} für deine Pflanze
        </span>
        <span className="pill">
          <Sym name="sparkle" size={16} /> +{quest.points * 2} XP
        </span>
      </div>

      <div className="card sm col flat" style={{ gap: 4, borderStyle: 'dashed' }}>
        <p className="eyebrow">Beleg</p>
        <p className="small">{quest.proof}. Ein Freund bestätigt. Wochenlimit: 1× pro Woche.</p>
      </div>

      {done ? (
        <p className="btn block green">
          <Sym name="check" size={18} /> Diese Woche geschafft
        </p>
      ) : !active ? (
        <button className="btn block dark shadow" onClick={() => accept(id)}>
          <Sparkle size={14} color="var(--milk)" /> Quest annehmen <Sparkle size={14} color="var(--milk)" />
        </button>
      ) : (
        <>
          <label
            className="card sm row"
            style={{ cursor: 'pointer', justifyContent: 'center', minHeight: photo ? 0 : 84, padding: photo ? 0 : 14, overflow: 'hidden', borderStyle: photo ? 'solid' : 'dashed' }}
          >
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => e.target.files?.[0] && setPhoto(URL.createObjectURL(e.target.files[0]))} />
            {photo ? (
              <img src={photo} alt="Dein Beleg" style={{ width: '100%', maxHeight: 220, objectFit: 'cover', display: 'block' }} />
            ) : (
              <>
                <Sym name="camera" size={26} />
                <span className="hand" style={{ fontSize: 22 }}>
                  Foto-Beleg aufnehmen
                </span>
              </>
            )}
          </label>
          <button
            className="btn block green shadow"
            disabled={!photo}
            onClick={() => {
              complete(id);
              onClose();
            }}
          >
            Erledigt melden
          </button>
          <button className="btn ghost" onClick={() => drop(id)}>
            Quest abbrechen
          </button>
        </>
      )}
    </Sheet>
  );
}
