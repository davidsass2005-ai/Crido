// Der Garten auf der Startseite: Pflanze pflegen wie in einem Haustier-Spiel.
// Werkzeuge werden per Finger auf die Pflanze gezogen: Gießkanne (Wasser fließt erst
// über der Pflanze), Schwamm (Schmutz wegrubbeln), Handschuh (Unkraut zupfen).
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { currentDirt, currentNeeds, MAX_WEEDS, stageOf, useStore, type Weed } from '../store';
import { Bubble } from './ui';
import { Sym, type SymName } from './icons';
import { Plant, STAGES, type Mood } from './Plant';
import { Scene } from './Scene';

const INK = '#282828';
const PET_LINES = ['Hihi, das kitzelt!', 'Gemeinsam wachsen wir!', 'Du bist meine Lieblingsperson.', 'Noch mal!'];
type Tool = 'can' | 'sponge' | 'glove';
type Reaction = null | 'pet' | 'water' | 'scrub' | 'pluck';

const GHOST = 76; // Größe des gezogenen Werkzeugs in px
const LIFT = 58; // Werkzeug schwebt über dem Finger, damit man es sieht

const HINTS: Record<Tool, string> = {
  can: 'Halt die Gießkanne gedrückt und zieh sie über mich.',
  sponge: 'Zieh den Schwamm über mich und rubbel hin und her.',
  glove: 'Zieh den Handschuh über das Unkraut.',
};

function useNow(ms = 30000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** Löwenzahn-artiges Unkraut, gezeichnet im App-Stil */
function WeedArt({ size, seed }: { size: number; seed: boolean }) {
  return (
    <svg width={44 * size} height={60 * size} viewBox="0 0 44 60" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <path d="M22 58 L22 22" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      <path
        d="M22 58 C14 56 6 50 3 40 L8 41 L5 34 L11 37 L10 30 C16 36 20 46 22 58 Z"
        fill="#6BA82F"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d="M22 58 C30 56 38 50 41 40 L36 41 L39 34 L33 37 L34 30 C28 36 24 46 22 58 Z"
        fill="#6BA82F"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {seed ? (
        <g>
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d="M0 0 L0 -9" stroke={INK} strokeWidth={1.5} strokeLinecap="round" transform={`translate(22 16) rotate(${i * 36})`} />
          ))}
          <circle cx="22" cy="16" r="9" fill="#fff" stroke={INK} strokeWidth={2} opacity=".9" />
          <circle cx="22" cy="16" r="2.5" fill="#C9A227" stroke={INK} strokeWidth={1.5} />
        </g>
      ) : (
        <g transform="translate(22 16)">
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cx="0" cy="-6" rx="2.6" ry="6" fill="#FFD21F" stroke={INK} strokeWidth={1.6} transform={`rotate(${i * 30})`} />
          ))}
          <circle r="3.5" fill="#F2A31B" stroke={INK} strokeWidth={1.6} />
        </g>
      )}
    </svg>
  );
}

/** Rasen vorne: wächst mit der Zeit höher (mit dem Unkraut) */
function TallGrass({ level }: { level: number }) {
  const blades = Array.from({ length: 46 }, (_, i) => {
    const x = i * 9 + ((i * 7) % 5);
    const h = 8 + level * 30 + ((i * 13) % 7);
    const lean = ((i * 5) % 7) - 3;
    return `M${x} 64 L${x + 3 + lean} ${64 - h} L${x + 7} 64`;
  });
  return (
    <svg
      viewBox="0 0 410 64"
      preserveAspectRatio="xMidYMax slice"
      width="100%"
      height={64}
      aria-hidden="true"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, pointerEvents: 'none', transition: 'opacity 400ms' }}
    >
      <path d={blades.join(' ') + ' L410 64 L0 64 Z'} fill="#2BBF5D" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
    </svg>
  );
}

export function Garden({ message, height = 410 }: { message: string; height?: number }) {
  const s = useStore();
  const now = useNow();
  const [react, setReact] = useState<Reaction>(null);
  const [line, setLine] = useState<string | null>(null);
  const [hearts, setHearts] = useState<number[]>([]);
  const [drag, setDrag] = useState<{ tool: Tool; x: number; y: number; over: boolean } | null>(null);
  const [plucking, setPlucking] = useState<string[]>([]);
  const [bubbles, setBubbles] = useState<{ id: number; x: number; y: number; r: number }[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const plantRef = useRef<HTMLButtonElement>(null);
  const weedRefs = useRef(new Map<string, HTMLDivElement>());
  const start = useRef<{ x: number; y: number } | null>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const scrubbed = useRef(0);

  const stage = stageOf(s.xp);
  const needs = currentNeeds(s.needs, now);
  const dirt = currentDirt(s.dirt, Math.max(now, s.dirt.ts));
  const weeds = s.weeds;

  // Unkraut wächst mit der Zeit nach
  useEffect(() => {
    s.tickGarden();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  const flash = (kind: Reaction, text?: string, ms = 1600) => {
    window.clearTimeout(timer.current);
    setReact(kind);
    if (text !== undefined) setLine(text);
    timer.current = window.setTimeout(() => {
      setReact(null);
      setLine(null);
    }, ms);
  };

  // Gießen: solange die Kanne über der Pflanze ist, läuft Wasser
  const pouring = drag?.tool === 'can' && drag.over;
  useEffect(() => {
    if (!pouring) return;
    const id = setInterval(() => {
      const w = currentNeeds(useStore.getState().needs).water;
      if (w >= 99.5) flash('water', 'Genug, ich bin pappsatt!');
      else {
        useStore.getState().addWater(1.6);
        flash('water', 'Aaah, das tut gut!');
      }
    }, 110);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pouring]);

  const lowest = Math.min(needs.water, needs.sun, needs.mood);
  const mood: Mood = s.sleeping
    ? 'sleep'
    : react === 'pet' || react === 'scrub'
      ? 'laugh'
      : react === 'water'
        ? 'content'
        : react === 'pluck'
          ? 'happy'
          : dirt >= 70 || lowest < 30
            ? 'sad'
            : dirt >= 45 || lowest < 50
              ? 'meh'
              : 'happy';

  const text = (() => {
    if (line) return line;
    if (s.sleeping) return 'Zzz … Tippe oben auf die Sonne, um mich zu wecken.';
    if (dirt >= 60) return 'Ich bin ganz schmutzig! Zieh den Schwamm über mich.';
    if (weeds.length >= 3) return 'Das Unkraut wuchert! Zupf es mit dem Handschuh.';
    return message;
  })();

  const onPet = () => {
    if (s.sleeping || drag) return;
    s.pet();
    setHearts((h) => [...h.slice(-4), Date.now()]);
    flash('pet', PET_LINES[Math.floor(Math.random() * PET_LINES.length)]);
  };

  // ---------- Ziehen ----------
  const hotPoint = (tool: Tool, x: number, y: number, over: boolean) => {
    const cy = y - LIFT;
    if (tool === 'can') return over ? { x: x + 31, y: cy + 8 } : { x: x + 29, y: cy - 13 };
    if (tool === 'glove') return { x, y: cy - 20 };
    return { x, y: cy };
  };

  const overPlant = (tool: Tool, px: number, py: number) => {
    const r = plantRef.current?.getBoundingClientRect();
    if (!r) return false;
    const inX = px > r.left + r.width * 0.2 && px < r.right - r.width * 0.2;
    if (tool === 'can') return inX && py > r.top - 170 && py < r.top + r.height * 0.5;
    return inX && py > r.top + r.height * 0.12 && py < r.bottom - r.height * 0.06;
  };

  const down = (tool: Tool) => (e: RPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
    last.current = null;
    moved.current = false;
    scrubbed.current = 0;
    setDrag({ tool, x: e.clientX, y: e.clientY, over: false });
  };

  const move = (e: RPointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const x = e.clientX;
    const y = e.clientY;
    if (start.current && Math.hypot(x - start.current.x, y - start.current.y) > 8) moved.current = true;
    const tool = drag.tool;
    let over = false;

    if (tool === 'can') {
      const p = hotPoint(tool, x, y, drag.over);
      over = overPlant(tool, p.x, p.y);
    }

    if (tool === 'sponge') {
      const p = hotPoint(tool, x, y, false);
      over = overPlant(tool, p.x, p.y);
      if (over && last.current) {
        const d = Math.hypot(x - last.current.x, y - last.current.y);
        const before = currentDirt(useStore.getState().dirt);
        if (before >= 0.5) {
          s.scrub(d * 0.11);
          scrubbed.current += d;
          if (scrubbed.current > 26) {
            scrubbed.current = 0;
            const id = Date.now() + Math.random();
            setBubbles((b) => [...b.slice(-10), { id, x: p.x + (Math.random() * 40 - 20), y: p.y + (Math.random() * 30 - 15), r: 8 + Math.random() * 12 }]);
            window.setTimeout(() => setBubbles((b) => b.filter((q) => q.id !== id)), 800);
          }
          const after = currentDirt(useStore.getState().dirt);
          if (after === 0) flash('scrub', 'Blitzblank! Danke dir.', 2200);
          else flash('scrub', 'Hihi, das schäumt!');
        }
      }
    }

    if (tool === 'glove') {
      const p = hotPoint(tool, x, y, false);
      for (const w of useStore.getState().weeds) {
        const el = weedRefs.current.get(w.id);
        if (!el || plucking.includes(w.id)) continue;
        const r = el.getBoundingClientRect();
        if (p.x > r.left - 10 && p.x < r.right + 10 && p.y > r.top - 10 && p.y < r.bottom + 10) {
          over = true;
          setPlucking((pl) => [...pl, w.id]);
          window.setTimeout(() => {
            useStore.getState().pluck(w.id);
            setPlucking((pl) => pl.filter((id) => id !== w.id));
          }, 420);
          flash('pluck', 'Weg damit! Endlich Platz.');
        }
      }
    }

    last.current = { x, y };
    setDrag({ tool, x, y, over });
  };

  const up = () => {
    if (drag && !moved.current) flash(null, HINTS[drag.tool], 2600);
    setDrag(null);
    start.current = null;
  };

  const tools: { tool: Tool; icon: SymName; label: string; dim: boolean }[] = [
    { tool: 'can', icon: 'can', label: needs.water >= 99 ? 'Voll' : 'Gießen', dim: needs.water >= 99 },
    { tool: 'sponge', icon: 'sponge', label: dirt < 1 ? 'Sauber' : 'Putzen', dim: dirt < 1 },
    { tool: 'glove', icon: 'glove', label: weeds.length ? `Zupfen (${weeds.length})` : 'Zupfen', dim: weeds.length === 0 },
  ];

  const grass = weeds.length / MAX_WEEDS;

  return (
    <>
      <Scene height={height} night={s.sleeping}>
        <div style={{ position: 'absolute', left: 14, right: 14, top: 14, zIndex: 2 }}>
          <Bubble tail={150} style={{ fontSize: 20, padding: '10px 14px 12px' }}>
            {text}
          </Bubble>
        </div>
        <button
          ref={plantRef}
          onClick={onPet}
          aria-label="Pflanze streicheln"
          style={{ position: 'absolute', left: '50%', bottom: 44, transform: 'translateX(-50%)', border: 0, background: 'none', padding: 0, cursor: 'pointer' }}
        >
          <Plant
            stage={stage}
            mood={mood}
            bloom={s.bloom}
            equipped={s.equipped}
            size={250}
            dirt={dirt}
            jump={react === 'pet'}
            key={react === 'pet' ? hearts[hearts.length - 1] : 'idle'}
          />
        </button>
        {hearts.map((h, i) => (
          <span key={h} className="float-up" style={{ position: 'absolute', left: `${44 + ((i * 13) % 14)}%`, bottom: 230 }}>
            <Sym name="heart" size={26} />
          </span>
        ))}

        <TallGrass level={grass} />

        {/* Unkraut */}
        {weeds.map((w: Weed, i) => (
          <div
            key={w.id}
            ref={(el) => {
              if (el) weedRefs.current.set(w.id, el);
              else weedRefs.current.delete(w.id);
            }}
            aria-label="Unkraut"
            style={{ position: 'absolute', left: `${w.x}%`, bottom: 10 + (i % 2) * 8, transform: 'translateX(-50%)' }}
          >
            <div className={'weed' + (plucking.includes(w.id) ? ' plucked' : '')} style={{ animationDelay: `${i * 0.4}s` }}>
              <WeedArt size={w.size} seed={i % 3 === 2} />
            </div>
          </div>
        ))}

        {/* Werkzeuge: zum Ziehen auf die Pflanze */}
        <div className="col" style={{ position: 'absolute', left: 4, top: 112, width: 78, alignItems: 'center', gap: 6, zIndex: 3 }} role="toolbar" aria-label="Werkzeuge">
          {tools.map((t) => (
            <div key={t.tool} className="col" style={{ alignItems: 'center', gap: 2 }}>
              <button
                className="circle-btn tool-btn"
                aria-label={t.label}
                onPointerDown={down(t.tool)}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                style={{
                  width: 54,
                  height: 54,
                  background: t.dim ? 'var(--white)' : 'var(--yellow)',
                  opacity: drag?.tool === t.tool ? 0.35 : t.dim ? 0.7 : 1,
                }}
              >
                <Sym name={t.icon} size={30} />
              </button>
              <span className="pill" style={{ fontSize: 11, padding: '0 7px', background: 'var(--card)', whiteSpace: 'nowrap' }}>
                {t.label}
              </span>
            </div>
          ))}
        </div>

        <span className="pill" style={{ position: 'absolute', left: '50%', bottom: 10, transform: 'translateX(-50%)', background: 'var(--card)', fontSize: 14, whiteSpace: 'nowrap' }}>
          {s.name || 'Player'} · {STAGES[stage].name}
        </span>
      </Scene>

      {/* Werkzeug unter dem Finger */}
      {drag && (
        <div className="tool-ghost" style={{ left: drag.x, top: drag.y - LIFT, rotate: drag.tool === 'can' && drag.over ? '40deg' : drag.tool === 'sponge' && drag.over ? '-10deg' : '0deg' }}>
          <Sym name={drag.tool === 'can' ? 'can' : drag.tool} size={GHOST} />
        </div>
      )}
      {pouring && drag && (
        <div style={{ position: 'fixed', left: hotPoint('can', drag.x, drag.y, true).x - 4, top: hotPoint('can', drag.x, drag.y, true).y, zIndex: 59, pointerEvents: 'none' }}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="pour-drop" style={{ left: (i % 2) * 8 - 4, top: 0, animationDelay: `${i * 0.14}s` }} />
          ))}
        </div>
      )}
      {bubbles.map((b) => (
        <span key={b.id} className="bubble-pop" style={{ position: 'fixed', left: b.x - b.r / 2, top: b.y - b.r / 2, width: b.r, height: b.r, zIndex: 59 }} />
      ))}
    </>
  );
}
