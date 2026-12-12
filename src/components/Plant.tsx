// Die Spielfigur: wächst vom Samen zur Blume. Nachgezeichnet nach den Character-Sheets.
// Alles Vektor: scharf in jeder Größe, animierbar, Extras frei kombinierbar.
import { useId, type CSSProperties, type ReactNode } from 'react';
import { bloomById, type Slot } from '../data/shop';

const INK = '#282828';
const SW = 4.5; // Konturstärke im Figuren-Maßstab

export type Stage = 0 | 1 | 2 | 3 | 4; // Samen, Bohne, Keimling, Pflänzchen, Blume
export type Mood = 'happy' | 'laugh' | 'content' | 'sleep' | 'wow' | 'sad' | 'meh';
export type Equipped = Partial<Record<Slot, string>>;

export const STAGES = [
  { name: 'Samen', minLevel: 1 },
  { name: 'Bohne', minLevel: 2 },
  { name: 'Keimling', minLevel: 3 },
  { name: 'Pflänzchen', minLevel: 5 },
  { name: 'Blume', minLevel: 7 },
] as const;

export const stageForLevel = (level: number): Stage => {
  let s: Stage = 0;
  STAGES.forEach((st, i) => {
    if (level >= st.minLevel) s = i as Stage;
  });
  return s;
};

// ---------- Geometrie pro Stufe (ViewBox -25 0 250 225, Boden bei y≈205) ----------
interface Geo {
  body: string;
  face: [number, number, number]; // x, y, Skalierung
  top: [number, number, number]; // Kopf oben: x, y, Breite
  neck: [number, number, number];
  cloth: number; // Kleidung beginnt ab y
  hand: [number, number];
  back: [number, number, number];
}

const SEED = 'M58 197 C44 193 42 171 50 151 C56 133 66 115 84 111 C92 105 108 105 116 111 C134 115 146 133 150 151 C158 171 156 193 142 197 C120 203 80 203 58 197 Z';
const BEAN = 'M100 80 C134 80 152 112 152 146 C152 180 130 198 100 198 C70 198 48 180 48 146 C48 112 66 80 100 80 Z';
const PLANT = 'M100 80 C134 80 148 106 148 136 C148 168 130 186 100 186 C70 186 52 168 52 136 C52 106 66 80 100 80 Z';
const FLOWER = 'M100 134 C122 134 133 148 133 164 C133 180 121 189 100 189 C79 189 67 180 67 164 C67 148 78 134 100 134 Z';

const GEO: Record<Stage, Geo> = {
  0: { body: SEED, face: [100, 160, 0.95], top: [100, 110, 92], neck: [100, 186, 84], cloth: 182, hand: [152, 184], back: [100, 160, 0.8] },
  1: { body: BEAN, face: [100, 138, 1], top: [100, 84, 94], neck: [100, 168, 86], cloth: 166, hand: [156, 154], back: [100, 145, 0.9] },
  2: { body: BEAN, face: [100, 138, 1], top: [100, 84, 94], neck: [100, 168, 86], cloth: 166, hand: [156, 154], back: [100, 145, 0.9] },
  3: { body: PLANT, face: [100, 128, 1], top: [100, 84, 92], neck: [100, 160, 84], cloth: 158, hand: [178, 150], back: [100, 138, 1] },
  4: { body: FLOWER, face: [100, 96, 1.15], top: [100, 32, 96], neck: [100, 142, 60], cloth: 150, hand: [164, 168], back: [100, 150, 0.95] },
};

const st = (w = SW) => ({ stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const });

// ---------- Gesicht ----------
function Face({ x, y, s, mood }: { x: number; y: number; s: number; mood: Mood }) {
  const eyes = (() => {
    switch (mood) {
      case 'laugh':
        return (
          <g fill="none" {...st(3)}>
            <path d="M-17 2 Q-13 -5 -9 2" />
            <path d="M9 2 Q13 -5 17 2" />
          </g>
        );
      case 'content':
      case 'sleep':
        return (
          <g fill="none" {...st(3)}>
            <path d="M-17 0 Q-13 5 -9 0" />
            <path d="M9 0 Q13 5 17 0" />
          </g>
        );
      case 'wow':
        return (
          <g className="eyes-blink">
            <ellipse cx="-13" cy="0" rx="4.6" ry="6.2" fill={INK} />
            <ellipse cx="13" cy="0" rx="4.6" ry="6.2" fill={INK} />
            <circle cx="-11.6" cy="-2.2" r="1.6" fill="#fff" />
            <circle cx="14.4" cy="-2.2" r="1.6" fill="#fff" />
          </g>
        );
      case 'sad':
        return (
          <>
            <g fill="none" {...st(2.6)}>
              <path d="M-20 -5 L-9 -9" />
              <path d="M20 -5 L9 -9" />
            </g>
            <ellipse cx="-13" cy="1" rx="3.2" ry="3.6" fill={INK} />
            <ellipse cx="13" cy="1" rx="3.2" ry="3.6" fill={INK} />
          </>
        );
      default:
        return (
          <g className="eyes-blink">
            <ellipse cx="-13" cy="0" rx="3.8" ry="5" fill={INK} />
            <ellipse cx="13" cy="0" rx="3.8" ry="5" fill={INK} />
          </g>
        );
    }
  })();

  const mouth = (() => {
    switch (mood) {
      case 'laugh':
        return (
          <>
            <path d="M-9 7 Q0 24 9 7 Z" fill="#6B2420" {...st(2.6)} />
            <ellipse cx="0" cy="15.5" rx="4" ry="2.6" fill="#FF7A6E" />
          </>
        );
      case 'content':
        return <path d="M-5 9 Q0 14 5 9" fill="none" {...st(2.6)} />;
      case 'sleep':
        return <ellipse cx="0" cy="11" rx="2.6" ry="2.2" fill={INK} />;
      case 'wow':
        return <ellipse cx="0" cy="12" rx="4.6" ry="5.6" fill="#6B2420" {...st(2.4)} />;
      case 'sad':
        return <path d="M-6 13 Q0 7 6 13" fill="none" {...st(2.6)} />;
      case 'meh':
        return <path d="M-4.5 11.5 Q0 8.5 4.5 11.5" fill="none" {...st(2.6)} />;
      default:
        return (
          <>
            <path d="M-7 8 Q0 19 7 8 Z" fill="#6B2420" {...st(2.4)} />
            <ellipse cx="0" cy="13.6" rx="3" ry="1.9" fill="#FF7A6E" />
          </>
        );
    }
  })();

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {eyes}
      {mouth}
      <ellipse cx="-22" cy="8" rx="5.5" ry="3.2" fill="#FF8A78" opacity=".5" />
      <ellipse cx="22" cy="8" rx="5.5" ry="3.2" fill="#FF8A78" opacity=".5" />
    </g>
  );
}

// ---------- Keimblätter oben ----------
function Sprout({ x, y, big = false }: { x: number; y: number; big?: boolean }) {
  const k = big ? 1.25 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0 4 C0 -6 1 -14 0 -22" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d="M0 4 C0 -6 1 -14 0 -22" fill="none" stroke="#5EBB3B" strokeWidth={4} strokeLinecap="round" />
      <path d="M0 -20 C-8 -36 -30 -40 -40 -32 C-34 -16 -14 -12 0 -20 Z" fill="#7CC943" {...st(4)} />
      <path d="M0 -20 C8 -36 30 -40 40 -32 C34 -16 14 -12 0 -20 Z" fill="#7CC943" {...st(4)} />
      <path d="M-4 -22 C-14 -28 -24 -30 -32 -30 M4 -22 C14 -28 24 -30 32 -30" fill="none" stroke="#B6E57E" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
}

// ---------- Körper je Stufe ----------
function Body({ stage, bloom, clothId, clip }: { stage: Stage; bloom: string; clothId?: string; clip: string }) {
  const g = GEO[stage];
  const cloth = clothId ? (
    <g clipPath={`url(#${clip})`}>
      <Cloth id={clothId} top={g.cloth} />
    </g>
  ) : null;

  if (stage === 0) {
    return (
      <>
        <path d={SEED} fill="#A86A3E" />
        <g fill="none" stroke="#7A4A2A" strokeWidth={3} strokeLinecap="round">
          <path d="M66 140 C72 135 78 140 84 135" />
          <path d="M118 126 C124 131 130 128 136 135" />
          <path d="M64 178 C72 172 80 178 88 172" />
          <path d="M122 172 C128 176 136 172 142 178" />
          <path d="M96 118 C100 122 104 120 108 124" />
        </g>
        {cloth}
        <path d={SEED} fill="none" {...st()} />
      </>
    );
  }

  if (stage === 1 || stage === 2) {
    return (
      <>
        {/* Füße */}
        <ellipse cx="82" cy="200" rx="12" ry="7" fill="#E8902E" {...st(4)} />
        <ellipse cx="118" cy="200" rx="12" ry="7" fill="#E8902E" {...st(4)} />
        <path d={BEAN} fill="#F7AA45" />
        <path d="M128 92 C150 112 154 160 132 188 C148 176 154 150 150 124 C146 108 138 98 128 92 Z" fill="#E8902E" opacity=".55" />
        <ellipse cx="76" cy="104" rx="13" ry="8" fill="#fff" opacity=".6" transform="rotate(-32 76 104)" />
        {cloth}
        <path d={BEAN} fill="none" {...st()} />
        {/* Ärmchen */}
        <ellipse cx="44" cy="150" rx="11" ry="8.5" fill="#F7AA45" {...st(4)} transform="rotate(-25 44 150)" />
        <ellipse cx="156" cy="150" rx="11" ry="8.5" fill="#F7AA45" {...st(4)} transform="rotate(25 156 150)" />
      </>
    );
  }

  if (stage === 3) {
    return (
      <>
        <rect x="78" y="176" width="18" height="26" rx="7" fill="#8FA86A" {...st(4)} />
        <rect x="104" y="176" width="18" height="26" rx="7" fill="#8FA86A" {...st(4)} />
        <path d={PLANT} fill="#9BD24A" />
        <path d="M128 90 C148 110 150 156 128 180 C144 168 150 146 146 120 C144 104 138 96 128 90 Z" fill="#7DB83A" opacity=".6" />
        <ellipse cx="100" cy="128" rx="35" ry="29" fill="#F7E7C6" />
        {cloth}
        <path d={PLANT} fill="none" {...st()} />
        <path d="M56 140 C42 130 22 134 12 150 C28 162 48 158 58 148 Z" fill="#5EBB3B" {...st(4)} />
        <path d="M144 140 C158 130 178 134 188 150 C172 162 152 158 142 148 Z" fill="#5EBB3B" {...st(4)} />
      </>
    );
  }

  // Blume
  const b = bloomById(bloom);
  const petals = Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 * Math.PI) / 180;
    return [100 + Math.cos(a) * 44, 96 + Math.sin(a) * 44];
  });
  return (
    <>
      <rect x="82" y="178" width="16" height="24" rx="7" fill="#8FA86A" {...st(4)} />
      <rect x="102" y="178" width="16" height="24" rx="7" fill="#8FA86A" {...st(4)} />
      <path d={FLOWER} fill="#5EBB3B" />
      {cloth}
      <path d={FLOWER} fill="none" {...st()} />
      <path d="M72 158 C58 146 38 150 28 166 C44 178 64 174 76 164 Z" fill="#5EBB3B" {...st(4)} />
      <path d="M128 158 C142 146 162 150 172 166 C156 178 136 174 124 164 Z" fill="#5EBB3B" {...st(4)} />
      {/* Blütenkopf */}
      {petals.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="27" fill={b.petal} {...st()} />
      ))}
      {petals.map(([x, y], i) => (
        <circle key={`h${i}`} cx={x} cy={y} r="24.6" fill={b.petal} />
      ))}
      <circle cx="100" cy="96" r="40" fill={b.inner} {...st(3)} />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M100 52 L100 60" stroke={b.spike} strokeWidth={3} strokeLinecap="round" transform={`rotate(${i * 22.5} 100 96)`} />
      ))}
      <circle cx="100" cy="96" r="33" fill="#F7E7C6" {...st(4)} />
    </>
  );
}

// ---------- Kleidung (auf Körperform zugeschnitten) ----------
function Cloth({ id, top }: { id: string; top: number }) {
  const edge = st(3.5);
  switch (id) {
    case 'latzhose':
      return (
        <>
          <rect x="-20" y={top + 10} width="240" height="80" fill="#1283EB" {...edge} />
          <rect x="78" y={top - 6} width="44" height="30" rx="5" fill="#1283EB" {...edge} />
          <rect x="90" y={top + 2} width="20" height="12" rx="3" fill="#4BA3F2" {...st(2.4)} />
          {[86, 114].map((x) => (
            <g key={x} transform={`translate(${x} ${top})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx="0" cy="-3" r="2.6" fill="#fff" transform={`rotate(${a})`} />
              ))}
              <circle r="1.8" fill="#FFE459" />
            </g>
          ))}
        </>
      );
    case 'regenjacke':
      return (
        <>
          <rect x="-20" y={top} width="240" height="90" fill="#FFE459" {...edge} />
          <path d={`M100 ${top} L100 ${top + 60}`} stroke={INK} strokeWidth={3} />
          <path d={`M86 ${top} L100 ${top + 12} L114 ${top}`} fill="#F5C92A" {...st(3)} />
          {[16, 30].map((d) => (
            <circle key={d} cx="110" cy={top + d} r="3" fill="#fff" {...st(2)} />
          ))}
          <path d={`M70 ${top + 24} L84 ${top + 24} M116 ${top + 24} L130 ${top + 24}`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        </>
      );
    case 'pulli':
      return (
        <>
          <rect x="-20" y={top} width="240" height="90" fill="#7B61FF" {...edge} />
          <path
            d={`M86 ${top + 26} C80 ${top + 26} 80 ${top + 16} 88 ${top + 16} C88 ${top + 8} 100 ${top + 6} 102 ${top + 14} C108 ${top + 10} 116 ${top + 14} 114 ${top + 20} C120 ${top + 20} 120 ${top + 26} 114 ${top + 26} Z`}
            fill="#fff"
            {...st(2.4)}
          />
          <path d={`M60 ${top + 4} L140 ${top + 4}`} stroke="#A993FF" strokeWidth={4} />
        </>
      );
    case 'hoodie':
      return (
        <>
          <rect x="-20" y={top} width="240" height="90" fill="#FFF1E4" {...edge} />
          <path d={`M100 ${top + 26} C90 ${top + 19} 88 ${top + 14} 88 ${top + 11} A5 5 0 0 1 100 ${top + 9} A5 5 0 0 1 112 ${top + 11} C112 ${top + 14} 110 ${top + 19} 100 ${top + 26} Z`} fill="#FF5E54" {...st(2.4)} />
          <path d={`M92 ${top} L92 ${top + 8} M108 ${top} L108 ${top + 8}`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        </>
      );
    default:
      return null;
  }
}

// ---------- Kopf-Extras (Ursprung: Kopfoberkante, Breite 100) ----------
function HeadItem({ id }: { id: string }) {
  const s = st(4);
  switch (id) {
    case 'fischerhut':
      return (
        <>
          <path d="M-38 10 C-36 -26 36 -26 38 10 Z" fill="#1283EB" {...s} />
          <path d="M-60 14 C-40 4 40 4 60 14 C40 26 -40 26 -60 14 Z" fill="#1283EB" {...s} />
          <g transform="translate(18 -6)">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-6" rx="4.5" ry="6" fill="#fff" {...st(2)} transform={`rotate(${a})`} />
            ))}
            <circle r="3.6" fill="#FFE459" {...st(2)} />
          </g>
        </>
      );
    case 'muetze':
      return (
        <>
          <path d="M-42 8 C-44 -34 44 -34 42 8 Z" fill="#FF5E54" {...s} />
          <rect x="-48" y="0" width="96" height="18" rx="9" fill="#FF8A78" {...s} />
          {[-34, -22, -10, 2, 14, 26].map((x) => (
            <path key={x} d={`M${x + 4} 4 L${x + 4} 14`} stroke="#C9362E" strokeWidth={2.4} strokeLinecap="round" />
          ))}
          <circle cx="0" cy="-34" r="12" fill="#FFF1E4" {...s} />
        </>
      );
    case 'froschhut':
      return (
        <>
          <circle cx="-22" cy="-22" r="12" fill="#6CC04A" {...s} />
          <circle cx="22" cy="-22" r="12" fill="#6CC04A" {...s} />
          <path d="M-40 10 C-40 -24 40 -24 40 10 Z" fill="#6CC04A" {...s} />
          <circle cx="-22" cy="-23" r="7" fill="#fff" {...st(2.5)} />
          <circle cx="22" cy="-23" r="7" fill="#fff" {...st(2.5)} />
          <circle cx="-21" cy="-22" r="3.4" fill={INK} />
          <circle cx="23" cy="-22" r="3.4" fill={INK} />
          <path d="M-12 -4 Q0 4 12 -4" fill="none" {...st(3)} />
          <path d="M-56 14 C-40 6 40 6 56 14 C40 24 -40 24 -56 14 Z" fill="#5BAE3A" {...s} />
        </>
      );
    case 'strohhut':
      return (
        <>
          <path d="M-34 8 C-32 -24 32 -24 34 8 Z" fill="#F2C46B" {...s} />
          <rect x="-34" y="-4" width="68" height="9" fill="#FF5E54" {...st(3)} />
          <path d="M-70 12 C-46 0 46 0 70 12 C46 26 -46 26 -70 12 Z" fill="#F2C46B" {...s} />
          <g transform="translate(24 -4)">
            {Array.from({ length: 10 }, (_, i) => (
              <ellipse key={i} cx="0" cy="-8" rx="3.4" ry="6" fill="#FFD93A" {...st(1.8)} transform={`rotate(${i * 36})`} />
            ))}
            <circle r="5" fill="#8A4F23" {...st(2)} />
          </g>
        </>
      );
    case 'zauberhut':
      return (
        <>
          <path d="M-40 10 L-6 -66 C0 -76 12 -70 20 -64 L10 -60 L40 10 Z" fill="#3E58C7" {...s} />
          <path d="M-58 12 C-40 2 40 2 58 12 C40 24 -40 24 -58 12 Z" fill="#3E58C7" {...s} />
          {[
            [-10, -18, 7],
            [12, -36, 5],
            [-2, -50, 4],
            [20, -4, 4],
          ].map(([x, y, r]) => (
            <path
              key={`${x}${y}`}
              transform={`translate(${x} ${y}) scale(${r / 10})`}
              d="M0 -10 L3 -3 L10 -3 L4.5 1.5 L6.5 9 L0 4.5 L-6.5 9 L-4.5 1.5 L-10 -3 L-3 -3 Z"
              fill="#FFE459"
              {...st(1.6 * (10 / r))}
            />
          ))}
        </>
      );
    case 'blumenkranz': {
      const pts = [-46, -30, -14, 2, 18, 34, 48];
      return (
        <>
          {pts.map((x, i) => (
            <ellipse key={`l${x}`} cx={x + 6} cy={10 - Math.cos((x / 50) * 1.2) * 10} rx="8" ry="5" fill="#5EBB3B" {...st(2.5)} transform={`rotate(${i % 2 ? 30 : -30} ${x + 6} ${10 - Math.cos((x / 50) * 1.2) * 10})`} />
          ))}
          {pts.map((x, i) => {
            const y = 6 - Math.cos((x / 50) * 1.2) * 10;
            const col = ['#fff', '#FFB9C6', '#FFE459'][i % 3];
            return (
              <g key={x} transform={`translate(${x} ${y})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cx="0" cy="-5" rx="4" ry="5" fill={col} {...st(1.8)} transform={`rotate(${a})`} />
                ))}
                <circle r="3" fill="#FF9A3C" {...st(1.6)} />
              </g>
            );
          })}
        </>
      );
    }
    case 'heiligenschein':
      return (
        <g className="float">
          <ellipse cx="0" cy="-24" rx="36" ry="10" fill="none" stroke={INK} strokeWidth={11} />
          <ellipse cx="0" cy="-24" rx="36" ry="10" fill="none" stroke="#FFD93A" strokeWidth={5} />
        </g>
      );
    case 'krone':
      return (
        <>
          <path d="M-40 12 L-44 -14 L-28 -2 L-18 -30 L-6 -4 L0 -40 L8 -4 L18 -30 L28 -2 L44 -14 L40 12 Z" fill="#E4C6FF" {...s} />
          <path d="M-18 -30 L-12 -6 M0 -40 L2 -6 M18 -30 L12 -6" stroke="#B48CF0" strokeWidth={2.4} />
          <rect x="-42" y="4" width="84" height="12" rx="4" fill="#FFE459" {...s} />
          <circle cx="0" cy="10" r="3.5" fill="#FF5E54" />
        </>
      );
    case 'geweih':
      return (
        <g fill="none" strokeLinecap="round">
          {[-1, 1].map((d) => (
            <g key={d} transform={`scale(${d} 1)`}>
              <path d="M20 8 C26 -10 30 -26 42 -40 M30 -16 C40 -18 48 -26 52 -34 M34 -30 C30 -38 28 -44 30 -52" stroke={INK} strokeWidth={11} />
              <path d="M20 8 C26 -10 30 -26 42 -40 M30 -16 C40 -18 48 -26 52 -34 M34 -30 C30 -38 28 -44 30 -52" stroke="#A86A3E" strokeWidth={5} />
              <circle cx="22" cy="2" r="5" fill="#FF5E54" stroke={INK} strokeWidth={2.4} />
            </g>
          ))}
        </g>
      );
    default:
      return null;
  }
}

// ---------- Gesicht-Extras (Ursprung: Augenmitte) ----------
function FaceItem({ id }: { id: string }) {
  if (id === 'brille')
    return (
      <g fill="rgba(255,255,255,.25)" {...st(2.8)}>
        <circle cx="-13" cy="0" r="10.5" />
        <circle cx="13" cy="0" r="10.5" />
        <path d="M-3 -1 Q0 -4 3 -1" fill="none" />
        <path d="M-23.5 -2 L-30 -6 M23.5 -2 L30 -6" fill="none" />
      </g>
    );
  if (id === 'sonnenbrille')
    return (
      <g {...st(2.8)}>
        <circle cx="-13" cy="0" r="10.5" fill="#FF5E54" />
        <circle cx="13" cy="0" r="10.5" fill="#FF5E54" />
        <path d="M-18 -2 L-12 -7 M-16 4 L-7 -4 M8 -2 L14 -7 M10 4 L19 -4" stroke="#fff" strokeWidth={2} />
        <path d="M-3 -1 Q0 -4 3 -1 M-23.5 -2 L-30 -6 M23.5 -2 L30 -6" fill="none" />
      </g>
    );
  return null;
}

// ---------- Hals-Extras (Ursprung: Halsmitte, Breite 100) ----------
function NeckItem({ id }: { id: string }) {
  const s = st(4);
  if (id === 'schleife')
    return (
      <>
        <path d="M0 0 C-12 -14 -32 -14 -32 0 C-32 14 -12 14 0 0 Z" fill="#FF5E54" {...s} />
        <path d="M0 0 C12 -14 32 -14 32 0 C32 14 12 14 0 0 Z" fill="#FF5E54" {...s} />
        <circle r="7" fill="#FF8A78" {...s} />
      </>
    );
  if (id === 'schal')
    return (
      <>
        <path d="M14 4 L32 4 L36 40 L18 40 Z" fill="#7B61FF" {...s} />
        <path d="M20 40 L20 48 M26 40 L26 48 M32 40 L32 48" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <path d="M-50 -10 C-20 4 20 4 50 -10 L50 6 C20 20 -20 20 -50 6 Z" fill="#7B61FF" {...s} />
        <path d="M-30 -2 L-30 12 M-10 2 L-10 16 M10 2 L10 16 M30 -2 L30 12" stroke="#A993FF" strokeWidth={4} />
      </>
    );
  if (id === 'kette') {
    const xs = [-40, -30, -20, -10, 0, 10, 20, 30, 40];
    return (
      <>
        {xs.map((x) => (
          <circle key={x} cx={x} cy={-6 + (1 - (x / 44) ** 2) * 12} r="5" fill="#FFF8F0" {...st(2.4)} />
        ))}
        <path d="M0 26 C-8 20 -9 14 -6 11 C-3 9 0 11 0 13 C0 11 3 9 6 11 C9 14 8 20 0 26 Z" fill="#FFE459" {...st(2.4)} />
      </>
    );
  }
  return null;
}

// ---------- Hand-Extras (Ursprung: rechte Hand) ----------
function HandItem({ id }: { id: string }) {
  const s = st(4);
  switch (id) {
    case 'giesskanne':
      return (
        <g transform="translate(6 -14)">
          <path d="M-16 -10 C-30 -10 -30 12 -14 12" fill="none" {...st(5)} />
          <path d="M-14 -14 L18 -14 L14 22 L-10 22 Z" fill="#1283EB" {...s} />
          <path d="M16 0 L36 -18 L40 -13 L20 10 Z" fill="#1283EB" {...s} />
          <circle cx="2" cy="4" r="5" fill="#fff" {...st(2)} />
        </g>
      );
    case 'klee':
      return (
        <g transform="translate(4 0)">
          <path d="M0 6 C2 -10 0 -24 4 -36" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M0 6 C2 -10 0 -24 4 -36" fill="none" stroke="#5EBB3B" strokeWidth={3.5} strokeLinecap="round" />
          {[0, 120, 240].map((a) => (
            <path key={a} transform={`translate(4 -40) rotate(${a})`} d="M0 0 C-10 -6 -14 -16 -8 -20 C-4 -22 0 -18 0 -14 C0 -18 4 -22 8 -20 C14 -16 10 -6 0 0 Z" fill="#5EBB3B" {...st(3)} />
          ))}
        </g>
      );
    case 'kirschzweig':
      return (
        <g transform="translate(0 0)">
          <path d="M0 8 C8 -10 18 -24 34 -36 M14 -16 C8 -26 6 -32 8 -40" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <path d="M0 8 C8 -10 18 -24 34 -36 M14 -16 C8 -26 6 -32 8 -40" fill="none" stroke="#8A5A36" strokeWidth={4} strokeLinecap="round" />
          {[
            [34, -38],
            [8, -42],
            [24, -22],
          ].map(([x, y]) => (
            <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-5.5" rx="4.6" ry="5.6" fill="#FFB9C6" {...st(2)} transform={`rotate(${a})`} />
              ))}
              <circle r="2.6" fill="#FF5E54" />
            </g>
          ))}
        </g>
      );
    case 'monstera':
      return (
        <g transform="translate(0 0) rotate(20)">
          <path d="M0 10 L0 -14" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M0 10 L0 -14" stroke="#3F9A2C" strokeWidth={3.5} strokeLinecap="round" />
          <path d="M0 -12 C-30 -14 -34 -50 -6 -62 C2 -64 12 -64 18 -60 C40 -46 30 -14 0 -12 Z" fill="#3F9A2C" {...s} />
          <path d="M-22 -30 L-10 -32 M-24 -44 L-8 -42 M22 -32 L10 -32 M20 -46 L8 -44" stroke="#F8F3EC" strokeWidth={4} strokeLinecap="round" />
          <path d="M2 -14 L4 -58" stroke="#7BC95A" strokeWidth={2.4} />
        </g>
      );
    default:
      return null;
  }
}

// ---------- Rücken-Extras (hinter dem Körper) ----------
function BackItem({ id }: { id: string }) {
  const s = st(4);
  if (id === 'fluegel')
    return (
      <>
        {[-1, 1].map((d) => (
          <g key={d} transform={`scale(${d} 1)`}><g className="wing">
            <path d="M30 -6 C56 -50 104 -44 100 -18 C112 -10 104 8 90 6 C96 20 80 28 70 20 C62 30 40 22 30 10 Z" fill="#fff" {...s} />
            <path d="M48 -10 C62 -20 78 -22 88 -18 M50 2 C62 -2 74 -2 82 2" fill="none" stroke="#D9D4CC" strokeWidth={3} strokeLinecap="round" />
          </g></g>
        ))}
      </>
    );
  if (id === 'fledermaus')
    return (
      <>
        {[-1, 1].map((d) => (
          <g key={d} transform={`scale(${d} 1)`}><g className="wing">
            <path d="M28 -4 L60 -40 L104 -30 C94 -20 98 -10 104 -2 C92 -2 86 4 86 14 C76 8 68 10 62 18 C56 8 44 6 28 12 Z" fill="#7B61FF" {...s} />
            <path d="M60 -40 L62 16 M60 -40 L86 14" fill="none" stroke="#5137C9" strokeWidth={2.6} />
          </g></g>
        ))}
      </>
    );
  if (id === 'umhang')
    return (
      <>
        <path d="M-46 -34 C-60 8 -66 38 -70 58 L70 58 C66 38 60 8 46 -34 Z" fill="#FF5E54" {...s} />
        <path d="M-70 58 C-50 68 -30 56 -12 64 C6 70 24 58 42 66 C54 70 64 64 70 58" fill="#FFF8F0" {...s} />
      </>
    );
  return null;
}

// ---------- Begleiter (am Boden links / fliegend) ----------
function Pet({ id }: { id: string }) {
  const s = st(3.5);
  switch (id) {
    case 'frosch':
      return (
        <g transform="translate(4 206)"><g className="hop">
          <ellipse cx="0" cy="-2" rx="22" ry="5" fill={INK} opacity=".12" />
          <ellipse cx="-14" cy="-4" rx="8" ry="4.5" fill="#5BAE3A" {...s} />
          <ellipse cx="14" cy="-4" rx="8" ry="4.5" fill="#5BAE3A" {...s} />
          <circle cx="-10" cy="-32" r="9" fill="#6CC04A" {...s} />
          <circle cx="10" cy="-32" r="9" fill="#6CC04A" {...s} />
          <ellipse cx="0" cy="-17" rx="21" ry="15" fill="#6CC04A" {...s} />
          <ellipse cx="0" cy="-10" rx="11" ry="7" fill="#CDEB9B" />
          <circle cx="-10" cy="-33" r="5" fill="#fff" {...st(2)} />
          <circle cx="10" cy="-33" r="5" fill="#fff" {...st(2)} />
          <circle cx="-9" cy="-32" r="2.4" fill={INK} />
          <circle cx="11" cy="-32" r="2.4" fill={INK} />
          <path d="M-7 -21 Q0 -16 7 -21" fill="none" {...st(2.4)} />
        </g></g>
      );
    case 'vogel':
      return (
        <g transform="translate(2 206)"><g className="hop">
          <ellipse cx="0" cy="-2" rx="18" ry="4.5" fill={INK} opacity=".12" />
          <path d="M-4 -6 L-6 0 M4 -6 L6 0" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M-14 -24 C-24 -26 -30 -20 -28 -16 C-24 -18 -20 -18 -16 -16 Z" fill="#FF5E54" {...st(2.6)} />
          <circle cx="0" cy="-22" r="16" fill="#FF8A78" {...s} />
          <path d="M-8 -22 C-2 -16 6 -18 8 -24 C2 -22 -4 -24 -8 -22 Z" fill="#FF5E54" {...st(2.4)} />
          <path d="M14 -26 L24 -24 L14 -20 Z" fill="#FFB347" {...st(2.4)} />
          <circle cx="7" cy="-28" r="2.4" fill={INK} />
          <path d="M-2 -38 C0 -44 4 -44 6 -40" fill="none" {...st(2.6)} />
        </g></g>
      );
    case 'pilz':
      return (
        <g transform="translate(4 206)"><g className="hop">
          <ellipse cx="0" cy="-2" rx="18" ry="4.5" fill={INK} opacity=".12" />
          <rect x="-11" y="-24" width="22" height="22" rx="8" fill="#FFF1E4" {...s} />
          <circle cx="-4.5" cy="-14" r="1.8" fill={INK} />
          <circle cx="4.5" cy="-14" r="1.8" fill={INK} />
          <path d="M-3 -9 Q0 -6 3 -9" fill="none" {...st(2)} />
          <path d="M-26 -22 C-26 -50 26 -50 26 -22 C10 -18 -10 -18 -26 -22 Z" fill="#FF5E54" {...s} />
          <circle cx="-10" cy="-36" r="4.5" fill="#fff" />
          <circle cx="8" cy="-40" r="3.5" fill="#fff" />
          <circle cx="14" cy="-28" r="3" fill="#fff" />
        </g></g>
      );
    case 'schmetterling':
      return (
        <g transform="translate(184 56)">
          <g className="flutter">
            <g className="flap">
              <ellipse cx="-9" cy="-6" rx="10" ry="8" fill="#A993FF" {...st(2.6)} />
              <ellipse cx="9" cy="-6" rx="10" ry="8" fill="#A993FF" {...st(2.6)} />
              <ellipse cx="-7" cy="6" rx="7" ry="6" fill="#7B61FF" {...st(2.6)} />
              <ellipse cx="7" cy="6" rx="7" ry="6" fill="#7B61FF" {...st(2.6)} />
            </g>
            <rect x="-2.5" y="-10" width="5" height="22" rx="2.5" fill={INK} />
            <path d="M-1 -10 L-5 -17 M1 -10 L5 -17" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />
          </g>
        </g>
      );
    default:
      return null;
  }
}

// ---------- Stimmungs-Deko ----------
function MoodDeco({ mood, stage }: { mood: Mood; stage: Stage }) {
  const topY = GEO[stage].top[1];
  if (mood === 'sleep')
    return (
      <g className="zzz" fontFamily="'Archivo Black', sans-serif" fill={INK}>
        <text x="146" y={topY + 4} fontSize="18">
          Z
        </text>
        <text x="162" y={topY - 14} fontSize="14">
          z
        </text>
        <text x="174" y={topY - 28} fontSize="11">
          z
        </text>
      </g>
    );
  if (mood === 'wow')
    return (
      <g stroke={INK} strokeWidth={4} strokeLinecap="round">
        <path d={`M86 ${topY - 10} L82 ${topY - 24}`} />
        <path d={`M100 ${topY - 14} L100 ${topY - 30}`} />
        <path d={`M114 ${topY - 10} L118 ${topY - 24}`} />
      </g>
    );
  if (mood === 'sad' && stage === 0)
    return (
      <g fill="#C9A27E" {...st(2.4)}>
        <circle cx="56" cy="112" r="6" />
        <circle cx="66" cy="102" r="4.5" />
        <circle cx="48" cy="100" r="3.5" />
      </g>
    );
  if (mood === 'laugh' || mood === 'happy')
    return (
      <g fill="#FFE459" {...st(2)}>
        <path className="twinkle" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} d={`M158 ${topY + 6} C159 ${topY + 12} 161 ${topY + 14} 167 ${topY + 15} C161 ${topY + 16} 159 ${topY + 18} 158 ${topY + 24} C157 ${topY + 18} 155 ${topY + 16} 149 ${topY + 15} C155 ${topY + 14} 157 ${topY + 12} 158 ${topY + 6} Z`} />
      </g>
    );
  return null;
}

// ---------- Schmutz (wird mit dem Schwamm entfernt) ----------
const SPOTS: [number, number, number][] = [
  [72, 150, 13], [128, 170, 15], [96, 186, 11], [140, 128, 10], [62, 118, 9], [112, 96, 9], [84, 72, 8], [150, 160, 8], [56, 176, 10], [120, 140, 7],
];
function Dirt({ clip, level }: { clip: string; level: number }) {
  const n = Math.ceil((level / 100) * SPOTS.length);
  return (
    <g clipPath={`url(#${clip})`} aria-hidden="true">
      <g opacity={0.35 + (level / 100) * 0.45}>
        {SPOTS.slice(0, n).map(([x, y, r], i) => (
          <path
            key={i}
            d={`M${x - r} ${y} C${x - r} ${y - r * 0.9} ${x + r * 0.6} ${y - r} ${x + r} ${y - r * 0.2} C${x + r * 1.2} ${y + r * 0.6} ${x + r * 0.2} ${y + r} ${x - r * 0.3} ${y + r * 0.8} C${x - r * 0.9} ${y + r * 0.7} ${x - r} ${y + r * 0.4} ${x - r} ${y} Z`}
            fill="#7A5230"
          />
        ))}
        {SPOTS.slice(0, n).map(([x, y, r], i) => (
          <circle key={'s' + i} cx={x + r * 1.5} cy={y - r * 0.8} r={2} fill="#7A5230" />
        ))}
      </g>
    </g>
  );
}
function Stink() {
  return (
    <g fill="none" stroke="#8A9A3A" strokeWidth={3} strokeLinecap="round" opacity=".8" aria-hidden="true">
      <path className="stink" d="M30 90 C24 80 36 74 30 64 C24 54 36 48 30 38" />
      <path className="stink" style={{ animationDelay: '.7s' }} d="M172 96 C166 86 178 80 172 70 C166 60 178 54 172 44" />
    </g>
  );
}

// ---------- Die Figur ----------
export interface PlantProps {
  stage: Stage;
  mood?: Mood;
  bloom?: string;
  equipped?: Equipped;
  size?: number;
  animate?: boolean;
  jump?: boolean;
  silhouette?: boolean;
  shadow?: boolean;
  /** 0–100: wie schmutzig die Figur ist */
  dirt?: number;
  style?: CSSProperties;
  title?: string;
}

export function Plant({ stage, mood = 'happy', bloom = 'sonne', equipped = {}, size = 200, animate = true, jump = false, silhouette = false, shadow = true, dirt = 0, style, title }: PlantProps) {
  const clip = useId().replace(/:/g, '');
  const g = GEO[stage];
  const [fx, fy, fs] = g.face;
  const [tx, ty, tw] = g.top;
  const [nx, ny, nw] = g.neck;
  const [hx, hy] = g.hand;
  const [bx, by, bs] = g.back;
  const hasHat = !!equipped.head;

  return (
    <svg
      width={size}
      height={(size * 225) / 250}
      viewBox="-25 0 250 225"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ display: 'block', overflow: 'visible', ...(silhouette ? { filter: 'brightness(0)', opacity: 0.16 } : {}), ...style }}
    >
      <defs>
        <clipPath id={clip}>
          <path d={g.body} />
        </clipPath>
      </defs>
      {shadow && <ellipse cx="100" cy="206" rx={stage === 0 ? 54 : 50} ry="8" fill={INK} opacity=".13" />}
      <g className={jump ? 'plant-jump' : animate ? 'plant-bob' : undefined}>
        {equipped.back && (
          <g transform={`translate(${bx} ${by}) scale(${bs})`}>
            <BackItem id={equipped.back} />
          </g>
        )}
        <Body stage={stage} bloom={bloom} clothId={equipped.body} clip={clip} />
        {dirt > 4 && <Dirt clip={clip} level={dirt} />}
        <Face x={fx} y={fy} s={fs} mood={mood} />
        {equipped.neck && (
          <g transform={`translate(${nx} ${ny}) scale(${nw / 100})`}>
            <NeckItem id={equipped.neck} />
          </g>
        )}
        {equipped.face && (
          <g transform={`translate(${fx} ${fy}) scale(${fs})`}>
            <FaceItem id={equipped.face} />
          </g>
        )}
        {equipped.head && (
          <g transform={`translate(${tx} ${ty}) scale(${tw / 100})`}>
            <HeadItem id={equipped.head} />
          </g>
        )}
        {(stage === 2 || stage === 3) && <Sprout x={100} y={hasHat ? ty - 22 : ty + 2} big={stage === 3} />}
        {equipped.hand && (
          <g transform={`translate(${hx} ${hy})`}>
            <HandItem id={equipped.hand} />
          </g>
        )}
        <MoodDeco mood={mood} stage={stage} />
      </g>
      {dirt >= 70 && <Stink />}
      {equipped.pet && <Pet id={equipped.pet} />}
    </svg>
  );
}

// ---------- Vorschaubild eines Extras (für den Laden) ----------
export function ItemThumb({ id, slot, size = 72 }: { id: string; slot: Slot; size?: number }) {
  let content: ReactNode = null;
  switch (slot) {
    case 'head':
      content = (
        <g transform="translate(50 66) scale(.7)">
          <HeadItem id={id} />
        </g>
      );
      break;
    case 'face':
      content = (
        <g transform="translate(50 52) scale(1.45)">
          <FaceItem id={id} />
        </g>
      );
      break;
    case 'neck':
      content = (
        <g transform="translate(50 44) scale(.75)">
          <NeckItem id={id} />
        </g>
      );
      break;
    case 'body': {
      const fill = { latzhose: '#1283EB', regenjacke: '#FFE459', pulli: '#7B61FF', hoodie: '#FFF1E4' }[id] ?? '#fff';
      content = (
        <>
          <defs>
            <clipPath id={`t-${id}`}>
              <path d="M30 22 L42 16 Q50 24 58 16 L70 22 L84 38 L74 46 L70 42 L70 86 L30 86 L30 42 L26 46 L16 38 Z" />
            </clipPath>
          </defs>
          <path d="M30 22 L42 16 Q50 24 58 16 L70 22 L84 38 L74 46 L70 42 L70 86 L30 86 L30 42 L26 46 L16 38 Z" fill={fill} />
          <g clipPath={`url(#t-${id})`}>
            <g transform="translate(-50 -116)">
              <Cloth id={id} top={150} />
            </g>
          </g>
          <path d="M30 22 L42 16 Q50 24 58 16 L70 22 L84 38 L74 46 L70 42 L70 86 L30 86 L30 42 L26 46 L16 38 Z" fill="none" {...st(3.5)} />
        </>
      );
      break;
    }
    case 'back':
      content = (
        <g transform="translate(50 56) scale(.42)">
          <BackItem id={id} />
        </g>
      );
      break;
    case 'hand':
      content = (
        <g transform="translate(46 78) scale(1)">
          <HandItem id={id} />
        </g>
      );
      break;
    case 'pet':
      content =
        id === 'schmetterling' ? (
          <g transform="translate(50 50) scale(2.2) translate(-184 -56)">
            <Pet id={id} />
          </g>
        ) : (
          <g transform="translate(46 -122) scale(1)">
            <Pet id={id} />
          </g>
        );
      break;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      {content}
    </svg>
  );
}
