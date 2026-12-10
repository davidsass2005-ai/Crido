import { useStore } from '../store';
import { Plant, STAGES, type Stage } from './Plant';
import { Sym } from './icons';
import { Sparkle } from './ui';

const ART: Record<string, string> = { Samen: 'Dein Samen', Bohne: 'Deine Bohne', Keimling: 'Dein Keimling', Pflänzchen: 'Dein Pflänzchen', Blume: 'Deine Blume' };

/** Feier-Overlay, wenn die Pflanze eine neue Stufe erreicht. */
export function Evolve({ from, to }: { from: Stage; to: Stage }) {
  const s = useStore();
  return (
    <div className="overlay" style={{ alignItems: 'center', padding: 16 }} role="dialog" aria-modal="true" aria-label="Neue Wachstumsstufe">
      <div className="card col burst" style={{ alignItems: 'center', gap: 14, width: '100%', maxWidth: 400, textAlign: 'center', padding: 22 }}>
        <p className="eyebrow">Neue Stufe!</p>
        <div className="row center" style={{ gap: 4, position: 'relative' }}>
          <Sparkle size={26} className="twinkle" style={{ position: 'absolute', left: 6, top: 0 }} />
          <Sparkle size={18} className="twinkle" style={{ position: 'absolute', right: 10, top: 10, animationDelay: '.6s' }} />
          <Plant stage={from} mood="content" bloom={s.bloom} size={96} animate={false} style={{ opacity: 0.55 }} />
          <Sym name="right" size={30} />
          <Plant stage={to} mood="laugh" bloom={s.bloom} equipped={s.equipped} size={150} jump />
        </div>
        <h2 className="h1">
          {ART[STAGES[from].name]} ist {to === 4 ? 'zur Blume erblüht' : `jetzt ${to === 1 ? 'eine Bohne' : `ein ${STAGES[to].name}`}`}!
        </h2>
        <p className="sub">Weil du dich um den Planeten und deine Crew kümmerst, wächst du mit.</p>
        <button className="btn block dark shadow" onClick={() => s.markStageSeen(to)}>
          Juhu!
        </button>
      </div>
    </div>
  );
}
