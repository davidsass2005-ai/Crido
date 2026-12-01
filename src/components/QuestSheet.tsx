import { useState } from 'react';
import { QUESTS } from '../data/content';
import { isDoneThisWeek, useStore } from '../store';
import { Icon, Sheet } from './ui';

const CAT_LABEL = { umwelt: 'UMWELT', sozial: 'SOZIAL', team: 'TEAM' } as const;
export const catColor = (score: 'enviro' | 'social') => (score === 'enviro' ? 'var(--green)' : 'var(--red)');

/** Quest-Details: annehmen, Foto-Beleg hochladen, als erledigt melden. */
export function QuestSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const quest = QUESTS.find((q) => q.id === id)!;
  const active = useStore((s) => s.activeQuests.includes(id));
  const done = useStore((s) => isDoneThisWeek(s.completedWeek, id));
  const accept = useStore((s) => s.acceptQuest);
  const drop = useStore((s) => s.dropQuest);
  const complete = useStore((s) => s.completeQuest);
  const [photo, setPhoto] = useState<string | null>(null);

  const onFile = (file?: File) => {
    if (!file) return;
    setPhoto(URL.createObjectURL(file));
  };

  return (
    <Sheet title="QUEST" onClose={onClose}>
      <article className="card col" style={{ background: catColor(quest.score), gap: 8 }}>
        <div className="row between">
          <p className="label-dark" style={{ padding: '3px 6px' }}>
            {CAT_LABEL[quest.category]}
          </p>
          <p className="pixel" style={{ fontSize: 16 }}>
            +{quest.points} <span style={{ fontSize: 10 }}>{quest.score === 'enviro' ? 'ENVIRO' : 'SOCIAL'}</span>
          </p>
        </div>
        <h2 className="h1">{quest.title}</h2>
        <p className="small">{quest.meta}</p>
        {quest.sponsor && <p className="tag bg-white" style={{ alignSelf: 'flex-start' }}>Sponsored · {quest.sponsor}</p>}
      </article>

      <p style={{ fontSize: 15, lineHeight: 1.5 }}>{quest.description}</p>

      <div className="card sm col" style={{ gap: 4 }}>
        <p className="eyebrow">BELEG</p>
        <p className="small">{quest.proof}. Ein Freund bestätigt. Wochenlimit: 1× pro Woche.</p>
      </div>

      {done ? (
        <p className="btn block green" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          DIESE WOCHE GESCHAFFT ★
        </p>
      ) : !active ? (
        <button className="btn block dark shadow" onClick={() => accept(id)}>
          QUEST ANNEHMEN
        </button>
      ) : (
        <>
          <label
            className="card sm row"
            style={{ cursor: 'pointer', justifyContent: 'center', minHeight: photo ? 0 : 72, padding: photo ? 0 : 14 }}
          >
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
            {photo ? (
              <img src={photo} alt="Dein Beleg" style={{ width: '100%', maxHeight: 220, objectFit: 'cover', display: 'block' }} />
            ) : (
              <>
                <Icon.camera />
                <span style={{ fontWeight: 700 }}>Foto-Beleg aufnehmen</span>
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
            ERLEDIGT MELDEN
          </button>
          <button className="btn text" style={{ border: 0, background: 'none' }} onClick={() => drop(id)}>
            Quest abbrechen
          </button>
        </>
      )}
    </Sheet>
  );
}
