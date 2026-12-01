import { useState } from 'react';
import { isDoneThisWeek, useStore } from '../store';
import { QUESTS, type QuestCategory } from '../data/content';
import { QuestSheet, catColor } from '../components/QuestSheet';

const FILTERS: { id: 'alle' | QuestCategory; label: string }[] = [
  { id: 'alle', label: 'Alle' },
  { id: 'umwelt', label: 'Umwelt' },
  { id: 'sozial', label: 'Sozial' },
  { id: 'team', label: 'Team' },
];

// Kalender nur als "frei" / "belegt", ohne Termindetails (Beispieldaten)
const WEEK = [
  { d: 'Mo', free: false },
  { d: 'Di', free: false },
  { d: 'Mi', free: true },
  { d: 'Do', free: true },
  { d: 'Fr', free: false },
  { d: 'Sa', free: true },
  { d: 'So', free: false },
];

export function Quests() {
  const [filter, setFilter] = useState<'alle' | QuestCategory>('alle');
  const [open, setOpen] = useState<string | null>(null);
  const active = useStore((s) => s.activeQuests);
  const completedWeek = useStore((s) => s.completedWeek);

  const list = QUESTS.filter((q) => filter === 'alle' || q.category === filter);

  return (
    <main className="screen">
      <header className="col" style={{ gap: 2 }}>
        <p className="eyebrow">QUESTS</p>
        <h1 className="h1">Quest-Markt</h1>
        <p className="sub">Wähle deine nächste Mission. Passend zu deinem Kalender.</p>
      </header>

      <section className="card sm col" style={{ gap: 8, padding: '10px 12px' }} aria-label="Deine Woche">
        <p className="eyebrow">DEINE WOCHE</p>
        <div className="row" style={{ gap: 4 }}>
          {WEEK.map((w) => (
            <div
              key={w.d}
              className="grow"
              style={{
                border: '2px solid var(--ink)',
                background: w.free ? 'var(--green)' : 'var(--white)',
                textAlign: 'center',
                padding: '4px 0',
              }}
            >
              <p style={{ fontWeight: 700, fontSize: 13 }}>{w.d}</p>
              <p style={{ fontSize: 10, fontWeight: 600 }}>{w.free ? 'frei' : 'belegt'}</p>
            </div>
          ))}
        </div>
        <p className="small" style={{ color: 'var(--muted)', fontWeight: 500 }}>
          Nur „frei“ oder „belegt“, keine Termindetails.
        </p>
      </section>

      <div className="chips" role="group" aria-label="Filter">
        {FILTERS.map((f) => (
          <button key={f.id} className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      <section className="col" style={{ gap: 12 }} aria-label="Quests">
        {list.map((q) => {
          const done = isDoneThisWeek(completedWeek, q.id);
          const isActive = active.includes(q.id);
          return (
            <article key={q.id} className="card row" style={{ background: catColor(q.score), padding: '12px 14px', opacity: done ? 0.7 : 1 }}>
              <div className="col grow">
                <div className="row" style={{ gap: 6 }}>
                  <p className="label-dark" style={{ padding: '3px 6px' }}>
                    {q.category.toUpperCase()}
                  </p>
                  {q.sponsor && <p className="tag bg-white" style={{ fontSize: 11 }}>Sponsored</p>}
                </div>
                <h2 className="h2">{q.title}</h2>
                <p className="small">{q.meta}</p>
              </div>
              <div className="col" style={{ width: 68, alignItems: 'center', gap: 4, flex: '0 0 auto' }}>
                <p className="pixel" style={{ fontSize: 16, lineHeight: 1.3 }}>
                  +{q.points}
                </p>
                <p style={{ fontSize: 12, fontWeight: 600 }}>{q.score === 'enviro' ? 'Enviro' : 'Social'}</p>
                <button
                  className={'btn' + (done ? ' green' : isActive ? ' orange' : ' dark')}
                  style={{ width: 68, padding: 0, border: done || isActive ? 'var(--border)' : 0 }}
                  onClick={() => setOpen(q.id)}
                >
                  {done ? 'FERTIG' : isActive ? 'AKTIV' : 'START'}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {open && <QuestSheet id={open} onClose={() => setOpen(null)} />}
    </main>
  );
}
