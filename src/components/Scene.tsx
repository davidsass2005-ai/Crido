// Garten-Szene: die Bühne der Pflanze (wie das Zimmer eines Haustier-Spiels).
import type { CSSProperties, ReactNode } from 'react';

const INK = '#282828';

export function Scene({ height = 320, night = false, children, style }: { height?: number; night?: boolean; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        position: 'relative',
        height,
        border: 'var(--line)',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow)',
        overflow: 'hidden',
        background: night ? '#2A3466' : '#D6E9FB',
        transition: 'background 600ms',
        ...style,
      }}
    >
      <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMax slice" width="100%" height="100%" aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
        {night ? (
          <>
            {[
              [40, 40], [90, 80], [150, 30], [240, 60], [300, 26], [350, 90], [200, 110], [60, 130], [330, 150],
            ].map(([x, y], i) => (
              <path key={i} className="twinkle" style={{ animationDelay: `${i * 0.3}s`, transformBox: 'fill-box', transformOrigin: 'center' }} transform={`translate(${x} ${y}) scale(.5)`} d="M0 -12 C1 -4 4 -1 12 0 C4 1 1 4 0 12 C-1 4 -4 1 -12 0 C-4 -1 -1 -4 0 -12 Z" fill="#FFE459" />
            ))}
            <path d="M336 44 A26 26 0 1 0 362 82 A20 20 0 0 1 336 44 Z" fill="#FFE459" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          </>
        ) : (
          <>
            <g transform="translate(340 58)">
              {Array.from({ length: 10 }, (_, i) => (
                <path key={i} d="M0 -42 L0 -32" stroke={INK} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${i * 36})`} />
              ))}
              <circle r="24" fill="#FFE459" stroke={INK} strokeWidth={3.5} />
            </g>
            <g className="cloud-drift" fill="#fff" stroke={INK} strokeWidth={3.5} strokeLinejoin="round">
              <path d="M40 92 C28 92 26 76 40 74 C42 60 62 58 68 70 C78 62 94 70 90 82 C100 84 100 94 90 94 Z" />
              <path d="M200 52 C192 52 190 42 200 40 C202 32 214 30 218 38 C226 34 236 40 232 48 C238 50 238 54 232 54 Z" transform="translate(-10 0)" />
            </g>
          </>
        )}
        {/* Hügel */}
        <path d="M-20 250 C60 200 140 214 200 232 C270 252 330 206 420 226 L420 340 L-20 340 Z" fill={night ? '#2E7A4A' : '#7FD69A'} stroke={INK} strokeWidth={3.5} />
        <path d="M-20 266 C80 242 160 248 220 256 C300 266 360 244 420 252 L420 340 L-20 340 Z" fill={night ? '#23663C' : '#2BBF5D'} stroke={INK} strokeWidth={3.5} />
        {/* Gras und Blümchen */}
        {[
          [30, 280], [80, 300], [330, 290], [372, 276], [140, 306], [270, 304],
        ].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l4 -10 l3 10 l4 -8 l2 8`} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        {[
          [52, 268, '#FFE459'], [356, 262, '#FF5E54'], [304, 300, '#fff'], [110, 290, '#7B61FF'],
        ].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx="0" cy="-5" r="4" fill={c as string} stroke={INK} strokeWidth={2} transform={`rotate(${a})`} />
            ))}
            <circle r="3" fill="#FF9A3C" stroke={INK} strokeWidth={1.6} />
          </g>
        ))}
      </svg>
      {night && <div style={{ position: 'absolute', inset: 0, background: 'rgba(20, 24, 60, .18)', pointerEvents: 'none' }} />}
      {children}
    </div>
  );
}
