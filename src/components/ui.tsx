import { useEffect, useId, type CSSProperties, type ReactNode } from 'react';
import { useStore, type Tab } from '../store';

const INK = '#282828';
const SKIN = '#FFF1E4';

// ---------- Doodle-Avatar ----------
// hair: 0 kurz, 1 Mütze, 2 Locken, 3 lang
export function Avatar({ color, hair = 0, size = 44, ring = true }: { color: string; hair?: number; size?: number; ring?: boolean }) {
  const clip = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ flex: '0 0 auto', display: 'block' }}>
      <defs>
        <clipPath id={clip}>
          <circle cx="32" cy="32" r="29" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="29" fill={color} />
      <g clipPath={`url(#${clip})`} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        {hair === 3 && <path d="M15 44 C10 14 54 14 49 44 L49 66 L15 66 Z" fill={INK} />}
        <path d="M20 66 C20 56 26 52 32 52 C38 52 44 56 44 66" fill={SKIN} />
        <ellipse cx="32" cy="37" rx="14" ry="15" fill={SKIN} />
        {hair === 0 && <path d="M17.5 35 C16 19 47 17 46.5 35 C42 27 34 30 29 25 C26 29 21 30 17.5 35 Z" fill={INK} />}
        {hair === 1 && (
          <>
            <path d="M16 31 C16 13 48 13 48 31 Z" fill="#FFE459" />
            <rect x="15" y="27" width="34" height="7" rx="3.5" fill="#FF5E54" />
            <circle cx="32" cy="12" r="4" fill="#FF5E54" />
          </>
        )}
        {hair === 2 &&
          [
            [19, 30], [23, 23], [30, 20], [37, 20], [43, 24], [46, 31],
          ].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" fill={INK} />)}
        {hair === 3 && <path d="M18 34 C18 22 46 22 46 34 C40 28 26 28 18 34 Z" fill={INK} />}
      </g>
      <circle cx="26.5" cy="38" r="2" fill={INK} />
      <circle cx="37.5" cy="38" r="2" fill={INK} />
      <circle cx="23" cy="43" r="2.6" fill="#FF5E54" opacity=".35" />
      <circle cx="41" cy="43" r="2.6" fill="#FF5E54" opacity=".35" />
      <path d="M28 44.5 Q32 48 36 44.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      {ring && <circle cx="32" cy="32" r="29" fill="none" stroke={INK} strokeWidth="2.5" />}
    </svg>
  );
}

// ---------- Maskottchen "Erdi" (gezeichnete Weltkugel) ----------
export function Erdi({ size = 120, mood = 'happy', style }: { size?: number; mood?: 'happy' | 'talk' | 'wow'; style?: CSSProperties }) {
  const clip = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" style={style}>
      <defs>
        <clipPath id={clip}>
          <circle cx="60" cy="62" r="46" />
        </clipPath>
      </defs>
      {/* Ärmchen */}
      <path d="M16 70 C6 66 6 54 12 50" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M104 70 C114 64 112 50 106 46" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="60" cy="62" r="46" fill="#1283EB" />
      <g clipPath={`url(#${clip})`} fill="#2BBF5D" stroke={INK} strokeWidth="3" strokeLinejoin="round">
        <path d="M8 40 C22 30 34 34 36 44 C38 54 26 56 28 68 C30 80 16 84 8 80 Z" />
        <path d="M70 14 C84 12 98 20 104 30 C96 34 86 30 80 36 C74 42 64 34 70 14 Z" />
        <path d="M78 86 C88 78 104 82 110 92 L110 120 L70 120 C66 106 70 92 78 86 Z" />
      </g>
      {/* Punkte-Muster (Globus aus Münzen) */}
      <g clipPath={`url(#${clip})`} fill="#fff" opacity=".35">
        {Array.from({ length: 36 }, (_, i) => (
          <circle key={i} cx={20 + (i % 6) * 16} cy={26 + Math.floor(i / 6) * 14} r="1.6" />
        ))}
      </g>
      <circle cx="60" cy="62" r="46" fill="none" stroke={INK} strokeWidth="3.5" />
      {/* Gesicht */}
      <ellipse cx="46" cy="56" rx="11" ry="12.5" fill="#fff" stroke={INK} strokeWidth="3" />
      <ellipse cx="74" cy="56" rx="11" ry="12.5" fill="#fff" stroke={INK} strokeWidth="3" />
      <circle cx={mood === 'wow' ? 46 : 48} cy="58" r="4.8" fill={INK} />
      <circle cx={mood === 'wow' ? 74 : 76} cy="58" r="4.8" fill={INK} />
      <circle cx="49.5" cy="56" r="1.5" fill="#fff" />
      <circle cx="77.5" cy="56" r="1.5" fill="#fff" />
      <path d="M36 40 Q44 35 52 39" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M68 39 Q76 35 84 40" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      {mood === 'talk' || mood === 'wow' ? (
        <path d="M52 76 Q60 74 68 76 Q66 88 60 88 Q54 88 52 76 Z" fill="#FF5E54" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      ) : (
        <path d="M50 77 Q60 87 70 77" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
      )}
      <circle cx="35" cy="72" r="4.5" fill="#FF5E54" opacity=".45" />
      <circle cx="85" cy="72" r="4.5" fill="#FF5E54" opacity=".45" />
    </svg>
  );
}

// ---------- Funkel-Stern (4 Zacken) ----------
export function Sparkle({ size = 18, color = INK, style, className }: { size?: number; color?: string; style?: CSSProperties; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={style} className={className}>
      <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z" fill={color} />
    </svg>
  );
}

// ---------- Sprechblase ----------
export function Bubble({ children, dots = false, tail, left = false, style }: { children: ReactNode; dots?: boolean; tail?: number; left?: boolean; style?: CSSProperties }) {
  return (
    <div className={'bubble' + (left ? ' tail-left' : '')} style={{ ...(tail !== undefined ? ({ '--tail': `${tail}px` } as CSSProperties) : {}), ...style }}>
      {children}
      {dots && <span className="dots">•••</span>}
    </div>
  );
}

// ---------- Icons ----------
const iconProps = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const Icon = {
  home: () => (
    <svg {...iconProps}>
      <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" />
    </svg>
  ),
  social: () => (
    <svg {...iconProps}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14c3 0 5 2 5 5" />
    </svg>
  ),
  quests: () => (
    <svg {...iconProps}>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="m8 12 3 3 5-6" />
    </svg>
  ),
  profil: () => (
    <svg {...iconProps}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  ),
  camera: () => (
    <svg {...iconProps}>
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  ),
  close: () => (
    <svg {...iconProps}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  plus: () => (
    <svg {...iconProps} strokeWidth={3}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
};

// ---------- Bottom-Navigation ----------
const TABS: { id: Tab; label: string; icon: () => ReactNode }[] = [
  { id: 'home', label: 'Home', icon: Icon.home },
  { id: 'social', label: 'Crew', icon: Icon.social },
  { id: 'quests', label: 'Quests', icon: Icon.quests },
  { id: 'profil', label: 'Profil', icon: Icon.profil },
];

export function Nav() {
  const tab = useStore((s) => s.tab);
  const setTab = useStore((s) => s.setTab);
  return (
    <nav className="nav" aria-label="Hauptnavigation">
      {TABS.map((t) => (
        <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
          {t.icon()}
          {t.label}
        </button>
      ))}
    </nav>
  );
}

// ---------- Toast ----------
export function Toast() {
  const toast = useStore((s) => s.toast);
  const clear = useStore((s) => s.clearToast);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clear, 1800);
    return () => clearTimeout(t);
  }, [toast, clear]);
  if (!toast) return null;
  return (
    <div className={'toast' + (toast.minus ? ' minus' : '')} role="status">
      <Sparkle size={12} style={{ marginRight: 8, verticalAlign: -1 }} />
      {toast.text}
      <Sparkle size={12} style={{ marginLeft: 8, verticalAlign: -1 }} />
    </div>
  );
}

// ---------- Bottom-Sheet ----------
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <span className="grip" />
        <div className="row between">
          <p className="eyebrow">{title}</p>
          <button className="btn" style={{ width: 44, padding: 0 }} onClick={onClose} aria-label="Schließen">
            <Icon.close />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ---------- Score-Balken ----------
export function ScoreRow({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="col" style={{ gap: 4 }}>
      <div className="row between">
        <p className="eyebrow">{label}</p>
        <p className="display" style={{ fontSize: 18 }}>
          {value}
          <span className="sub" style={{ fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: 700 }}> / 1000</span>
        </p>
      </div>
      <div className="bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={1000} aria-valuenow={value}>
        <span style={{ width: `${value / 10}%`, background: color }} />
      </div>
    </div>
  );
}

export function SectionLabel({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="row between" style={{ marginTop: 4 }}>
      <h2 className="display" style={{ fontSize: 18 }}>
        {children}
      </h2>
      {action}
    </div>
  );
}
