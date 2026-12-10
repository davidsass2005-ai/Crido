import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { Sym } from './icons';
import { useStore, type Tab } from '../store';

// ---------- Funkel-Stern (4 Zacken) ----------
export function Sparkle({ size = 18, color = '#282828', style, className }: { size?: number; color?: string; style?: CSSProperties; className?: string }) {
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
            <Sym name="close" size={20} />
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

/** Blätter-Guthaben (Währung) */
export function Leaves({ n, size = 15 }: { n: number; size?: number }) {
  return (
    <span className="pill" style={{ background: 'var(--white)', fontSize: size }}>
      <Sym name="leaf" size={size + 3} /> {n}
    </span>
  );
}
