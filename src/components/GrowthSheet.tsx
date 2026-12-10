import { levelOf, stageOf, useStore, XP_PER_LEVEL } from '../store';
import { Plant, STAGES, type Stage } from './Plant';
import { Sym } from './icons';
import { Sheet } from './ui';

/** Wachstumsweg: Samen → Bohne → Keimling → Pflänzchen → Blume */
export function GrowthSheet({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const stage = stageOf(s.xp);
  const lvl = levelOf(s.xp);
  const next = STAGES[stage + 1];
  const fromXp = (STAGES[stage].minLevel - 1) * XP_PER_LEVEL;
  const toXp = next ? (next.minLevel - 1) * XP_PER_LEVEL : fromXp;
  const pct = next ? ((s.xp - fromXp) / (toXp - fromXp)) * 100 : 100;

  return (
    <Sheet title="Wachstum" onClose={onClose}>
      <div className="card col" style={{ gap: 8 }}>
        <p className="display" style={{ fontSize: 18 }}>
          {next ? `Auf dem Weg ${['Bohne', 'Blume'].includes(next.name) ? 'zur' : 'zum'} ${next.name}` : 'Voll erblüht!'}
        </p>
        <div className="bar" style={{ height: 20 }}>
          <span style={{ width: `${pct}%`, background: 'var(--green)' }} />
        </div>
        <p className="small">
          {next ? `Noch ${toXp - s.xp} XP · du bist Level ${lvl}, ${next.name} ab Level ${next.minLevel}` : `Level ${lvl}. Mehr geht nicht, außer Extras!`}
        </p>
        <p className="small" style={{ color: 'var(--muted)', fontWeight: 500 }}>
          XP gibt es für Quests (Punkte × 2). Umwelt-Quests geben Wasser, Social-Quests Sonne.
        </p>
      </div>

      <ol className="col" style={{ gap: 10, listStyle: 'none', margin: 0, padding: 0 }}>
        {STAGES.map((st, i) => {
          const done = i < stage;
          const now = i === stage;
          return (
            <li key={st.name} className="card sm row" style={{ padding: '8px 12px', background: now ? 'var(--yellow)' : 'var(--card)' }}>
              <div style={{ width: 84, display: 'flex', justifyContent: 'center' }}>
                <Plant stage={i as Stage} mood={i === 0 ? 'sad' : 'happy'} bloom={s.bloom} size={84} animate={now} silhouette={i > stage} shadow={false} />
              </div>
              <div className="grow">
                <p className="display" style={{ fontSize: 17 }}>
                  {i > stage ? '???' : st.name}
                </p>
                <p className="small" style={{ color: 'var(--muted)' }}>
                  ab Level {st.minLevel}
                </p>
              </div>
              {done && (
                <span className="pill" style={{ background: 'var(--green)' }}>
                  <Sym name="check" size={14} /> Geschafft
                </span>
              )}
              {now && <span className="pill">Jetzt</span>}
              {i > stage && (
                <span className="pill">
                  <Sym name="lock" size={14} /> Lv {st.minLevel}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </Sheet>
  );
}
