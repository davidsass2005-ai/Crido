import { useEffect, type ReactNode } from 'react';
import { useStore, type Tab } from '../store';

// ---------- Pixel-Avatar (8x8 aus den Mockups) ----------
export function PixelAvatar({ color, size = 36, box = true }: { color: string; size?: number; box?: boolean }) {
  const svg = (
    <svg width={size * 0.83} height={size * 0.83} viewBox="0 0 8 8" aria-hidden="true" style={{ shapeRendering: 'crispEdges' }}>
      <path fill={color} d="M3 0h2v1H3z M0 2h1v2H0z M7 2h1v2H7z M1 1h6v5H1z M2 6h4v2H2z" />
      <path fill="#141414" d="M2 3h1v1H2z M5 3h1v1H5z M3 5h2v1H3z" />
    </svg>
  );
  if (!box) return svg;
  return (
    <div
      style={{
        flex: '0 0 auto',
        width: size,
        height: size,
        background: 'var(--ink)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {svg}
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
  strokeWidth: 2,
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
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="m8 12 3 3 5-6" />
    </svg>
  ),
  profil: () => (
    <svg {...iconProps}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  ),
  bulb: () => (
    <svg {...iconProps}>
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" />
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
};

// ---------- Bottom-Navigation ----------
const TABS: { id: Tab; label: string; icon: () => ReactNode }[] = [
  { id: 'home', label: 'Home', icon: Icon.home },
  { id: 'social', label: 'Social', icon: Icon.social },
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
      {toast.text}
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
    <div className="row" style={{ gap: 10 }}>
      <p className="eyebrow" style={{ width: 58 }}>
        {label}
      </p>
      <div className="bar grow" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={1000} aria-valuenow={value}>
        <span style={{ width: `${value / 10}%`, background: color }} />
      </div>
      <p className="pixel" style={{ fontSize: 14, width: 46, textAlign: 'right' }}>
        {value}
      </p>
    </div>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="label-dark">{children}</p>;
}
