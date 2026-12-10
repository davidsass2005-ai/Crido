import { useState } from 'react';
import { isDoneThisWeek, useStore } from '../store';
import { QUESTS, type QuestCategory } from '../data/content';
import { PointsBadge, QuestSheet, catLabel, questColors } from '../components/QuestSheet';
import { Sym, type SymName } from '../components/icons';

const FILTERS: { id: 'alle' | QuestCategory; label: string; icon?: SymName }[] = [
  { id: 'alle', label: 'Alle' },
  { id: 'umwelt', label: 'Umwelt', icon: 'sprout' },
  { id: 'sozial', label: 'Sozial', icon: 'people' },
  { id: 'team', label: 'Team', icon: 'flag' },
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
        <p className="eyebrow">Quests</p>
        <h1 className="h1">Quest-Markt</h1>
        <p className="sub">Jede Quest gibt Blätter und versorgt deine Pflanze: Umwelt mit Wasser, Sozial mit Sonne.</p>
      </header>

      <section className="card sm col" style={{ gap: 8, padding: '12px 10px' }} aria-label="Deine Woche">
        <div className="week">
          {WEEK.map((w) => (
            <div key={w.d}>
              <p className="d">{w.d}</p>
              <p className={'n' + (w.free ? ' free' : '')} style={{ fontSize: 11, background: w.free ? 'var(--white)' : 'rgba(40,40,40,.08)' }}>
                {w.free ? 'frei' : '–'}
              </p>
            </div>
          ))}
        </div>
        <p className="small" style={{ color: 'var(--muted)', fontWeight: 500, textAlign: 'center' }}>
          Nur „frei“ oder „belegt“, keine Termindetails.
        </p>
      </section>

      <div className="chips" role="group" aria-label="Filter">
        {FILTERS.map((f) => (
          <button key={f.id} className="chip" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.icon && <Sym name={f.icon} size={18} />} {f.label}
          </button>
        ))}
      </div>

      <section className="col" style={{ gap: 14 }} aria-label="Quests">
        {list.map((q) => {
          const done = isDoneThisWeek(completedWeek, q.id);
          const isActive = active.includes(q.id);
          const c = questColors(q);
          return (
            <article key={q.id} className="card row" style={{ background: c.bg, color: c.fg, padding: 14, opacity: done ? 0.65 : 1, alignItems: 'stretch' }}>
              <div className="col grow" style={{ gap: 6 }}>
                <div className="row" style={{ gap: 6 }}>
                  <span className="tag-dark">{catLabel(q)}</span>
                  {q.sponsor && (
                    <span className="pill" style={{ fontSize: 11, padding: '1px 8px' }}>
                      Sponsored
                    </span>
                  )}
                </div>
                <h2 className="h2" style={{ fontSize: 19 }}>
                  {q.title}
                </h2>
                <p className="small">{q.meta}</p>
                <button
                  className={'btn shadow' + (done ? ' green' : isActive ? ' yellow' : ' dark')}
                  style={{ alignSelf: 'flex-start', height: 38, marginTop: 4, fontSize: 11 }}
                  onClick={() => setOpen(q.id)}
                >
                  {done ? (
                    <>
                      <Sym name="check" size={16} /> Fertig
                    </>
                  ) : isActive ? (
                    <>
                      Aktiv <Sym name="right" size={16} />
                    </>
                  ) : (
                    'Start'
                  )}
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <PointsBadge q={q} size={66} />
              </div>
            </article>
          );
        })}
      </section>

      {open && <QuestSheet id={open} onClose={() => setOpen(null)} />}
    </main>
  );
}
