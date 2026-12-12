// Eigene Symbole im App-Stil: farbig gefüllt, dunkle Kontur, runde Enden.
// Ersetzen alle Emojis. Größe über `size`, Farben fest nach Palette.
import type { CSSProperties, ReactNode } from 'react';

const INK = '#282828';
const C = {
  red: '#FF5E54',
  green: '#2BBF5D',
  blue: '#1283EB',
  yellow: '#FFE459',
  violet: '#7B61FF',
  milk: '#F8F3EC',
  brown: '#A86A3E',
  leaf: '#5EBB3B',
  white: '#FFFFFF',
};

export type SymName =
  | 'leaf' | 'drop' | 'sun' | 'heart' | 'star' | 'sprout' | 'bike' | 'carrot' | 'house' | 'bag' | 'people'
  | 'flag' | 'shirt' | 'hat' | 'paw' | 'flower' | 'scroll' | 'reset' | 'lock' | 'hand' | 'camera' | 'close'
  | 'plus' | 'check' | 'right' | 'left' | 'moon' | 'can' | 'shop' | 'glasses' | 'sparkle' | 'bulb' | 'trophy' | 'clock'
  | 'sponge' | 'glove' | 'weed' | 'pen';

const p = { stroke: INK, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

const SYMS: Record<SymName, ReactNode> = {
  leaf: (
    <>
      <path {...p} fill={C.leaf} d="M4 20 C4 10 10 4 20 4 C20 14 14 20 4 20 Z" />
      <path {...p} fill="none" d="M4 20 L14 10" />
    </>
  ),
  drop: <path {...p} fill={C.blue} d="M12 3 C12 3 5 11 5 15.5 A7 7 0 0 0 19 15.5 C19 11 12 3 12 3 Z" />,
  sun: (
    <>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path key={a} {...p} d="M12 1.8 L12 4.6" transform={`rotate(${a} 12 12)`} />
      ))}
      <circle {...p} cx="12" cy="12" r="5.6" fill={C.yellow} />
    </>
  ),
  heart: <path {...p} fill={C.red} d="M12 20 C5 15 3 11.5 3 8.6 A4.6 4.6 0 0 1 12 6.8 A4.6 4.6 0 0 1 21 8.6 C21 11.5 19 15 12 20 Z" />,
  star: <path {...p} fill={C.yellow} d="M12 2.8 L14.7 8.6 L21 9.2 L16.2 13.4 L17.7 19.6 L12 16.3 L6.3 19.6 L7.8 13.4 L3 9.2 L9.3 8.6 Z" />,
  sprout: (
    <>
      <path {...p} fill="none" d="M12 21 L12 11" />
      <path {...p} fill={C.leaf} d="M12 12 C11 7 7 5 3 6 C4 10 8 13 12 12 Z" />
      <path {...p} fill={C.leaf} d="M12 10 C13 5 17 3 21 4 C20 8 16 11 12 10 Z" />
    </>
  ),
  bike: (
    <>
      <circle {...p} cx="6" cy="16" r="4" fill={C.white} />
      <circle {...p} cx="18" cy="16" r="4" fill={C.white} />
      <path {...p} fill="none" d="M6 16 L10 9 L15 9 L18 16 M10 9 L12.5 16 L15 9 M9 6.5 L12 6.5 M15 9 L14.2 6.4 L16.4 6.4" stroke={C.red} />
    </>
  ),
  carrot: (
    <>
      <path {...p} fill={C.leaf} d="M15 7 C14 3 16 2 18 2.5 C18 4 17 6 15 7 Z M15.5 7.8 C19 6 21 7 21.5 8.6 C20 9.5 17.5 9.5 15.5 7.8 Z" />
      <path {...p} fill="#FF9A3C" d="M16 8 C13 6 10 7 8 10 L3 20 C3.4 20.8 3.6 21 4.2 21 L14 16 C17 14 18 11 16 8 Z" />
      <path {...p} fill="none" d="M9 12 L11 13 M7 15.5 L9 16.5" />
    </>
  ),
  house: (
    <>
      <path {...p} fill={C.red} d="M2.8 11.5 L12 3.6 L21.2 11.5" />
      <path {...p} fill={C.milk} d="M5 10 L5 20 L19 20 L19 10 L12 4.8 Z" />
      <path {...p} fill={C.yellow} d="M10 20 L10 14.5 L14 14.5 L14 20" />
    </>
  ),
  bag: (
    <>
      <path {...p} fill={C.yellow} d="M5 8 L19 8 L20 20.5 L4 20.5 Z" />
      <path {...p} fill="none" d="M9 10 L9 6.5 A3 3 0 0 1 15 6.5 L15 10" />
    </>
  ),
  people: (
    <>
      <circle {...p} cx="8.5" cy="8" r="3.2" fill={C.yellow} />
      <path {...p} fill={C.red} d="M2.5 20 C2.5 15.5 5 13 8.5 13 C12 13 14.5 15.5 14.5 20 Z" />
      <circle {...p} cx="16.5" cy="9" r="2.8" fill={C.green} />
      <path {...p} fill={C.blue} d="M14 14 C15 13.4 15.8 13.2 16.5 13.2 C19.4 13.2 21.5 15.5 21.5 20 L15.6 20" />
    </>
  ),
  flag: (
    <>
      <path {...p} fill="none" d="M5 21 L5 3" />
      <path {...p} fill={C.violet} d="M5 4 C9 2 12 6 19 4 L19 13 C12 15 9 11 5 13 Z" />
    </>
  ),
  shirt: <path {...p} fill={C.blue} d="M8 3.5 C9 5 15 5 16 3.5 L21 6.5 L19 10.5 L17 9.5 L17 20.5 L7 20.5 L7 9.5 L5 10.5 L3 6.5 Z" />,
  hat: (
    <>
      <path {...p} fill={C.red} d="M6 15 C6 7 18 7 18 15 Z" />
      <path {...p} fill={C.red} d="M2.5 16.5 C5 14 19 14 21.5 16.5 C19 19 5 19 2.5 16.5 Z" />
      <circle {...p} cx="12" cy="6" r="2" fill={C.white} />
    </>
  ),
  paw: (
    <>
      <path {...p} fill={C.yellow} d="M12 12 C8 12 6 15.5 6.5 17.5 C7 19.5 9.5 19 12 19 C14.5 19 17 19.5 17.5 17.5 C18 15.5 16 12 12 12 Z" />
      <ellipse {...p} cx="6" cy="10" rx="2" ry="2.5" fill={C.yellow} />
      <ellipse {...p} cx="9.5" cy="6.5" rx="2" ry="2.6" fill={C.yellow} />
      <ellipse {...p} cx="14.5" cy="6.5" rx="2" ry="2.6" fill={C.yellow} />
      <ellipse {...p} cx="18" cy="10" rx="2" ry="2.5" fill={C.yellow} />
    </>
  ),
  flower: (
    <>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} {...p} cx="12" cy="6.4" rx="3.6" ry="4.4" fill={C.red} transform={`rotate(${a} 12 12)`} />
      ))}
      <circle {...p} cx="12" cy="12" r="3.4" fill={C.yellow} />
    </>
  ),
  scroll: (
    <>
      <path {...p} fill={C.milk} d="M6 4 L18 4 L18 18 A2.5 2.5 0 0 1 15.5 20.5 L5.5 20.5" />
      <path {...p} fill={C.yellow} d="M3 6.5 A2.5 2.5 0 0 1 8 6.5 L8 18 A2.5 2.5 0 0 1 3 18 Z" />
      <path {...p} fill="none" d="M11 9 L15 9 M11 12.5 L15 12.5 M11 16 L14 16" />
    </>
  ),
  reset: (
    <>
      <path {...p} fill="none" strokeWidth={2.6} d="M19.5 12 A7.5 7.5 0 1 1 16.5 6" />
      <path {...p} fill={C.red} d="M14 2.8 L19.6 5.2 L16.4 10.2 Z" />
    </>
  ),
  lock: (
    <>
      <path {...p} fill="none" strokeWidth={2.4} d="M8 11 L8 7.5 A4 4 0 0 1 16 7.5 L16 11" />
      <rect {...p} x="5" y="10.5" width="14" height="10.5" rx="2.5" fill={C.yellow} />
      <circle cx="12" cy="15.5" r="1.6" fill={INK} />
    </>
  ),
  hand: (
    <path
      {...p}
      fill={C.yellow}
      d="M7.5 12 L7.5 5 A1.5 1.5 0 0 1 10.5 5 L10.5 11 L10.5 3.8 A1.5 1.5 0 0 1 13.5 3.8 L13.5 11 L13.5 4.8 A1.5 1.5 0 0 1 16.5 4.8 L16.5 12 L16.5 8 A1.5 1.5 0 0 1 19.5 8 L19.5 15 C19.5 19 17 21.2 13.5 21.2 C10.5 21.2 9 20 7.5 18 L4.6 14 A1.6 1.6 0 0 1 7 12.2 Z"
    />
  ),
  camera: (
    <>
      <path {...p} fill={C.blue} d="M3 8 L7 8 L9 5 L15 5 L17 8 L21 8 L21 19 L3 19 Z" />
      <circle {...p} cx="12" cy="13" r="3.6" fill={C.white} />
    </>
  ),
  close: <path {...p} fill="none" strokeWidth={2.6} d="M6 6 L18 18 M18 6 L6 18" />,
  plus: <path {...p} fill="none" strokeWidth={3} d="M12 5 L12 19 M5 12 L19 12" />,
  check: <path {...p} fill="none" strokeWidth={3} d="M5 12.5 L10 17.5 L19 7" />,
  right: <path {...p} fill="none" strokeWidth={2.6} d="M5 12 L18 12 M13 6.5 L18.5 12 L13 17.5" />,
  left: <path {...p} fill="none" strokeWidth={2.6} d="M19 12 L6 12 M11 6.5 L5.5 12 L11 17.5" />,
  moon: <path {...p} fill={C.yellow} d="M15 3 A9 9 0 1 0 21 15 A7 7 0 0 1 15 3 Z" />,
  can: (
    <>
      <path {...p} fill="none" d="M7 9 C3 9 3 15 6.6 15" />
      <path {...p} fill={C.blue} d="M6.5 8 L16 8 L15 20 L7.5 20 Z" />
      <path {...p} fill={C.blue} d="M15.6 12 L21 7 L22 8.4 L16 15 Z" />
      <circle cx="11.2" cy="14" r="1.8" fill={C.white} stroke={INK} strokeWidth={1.2} />
    </>
  ),
  shop: (
    <>
      <path {...p} fill={C.red} d="M3 9 L5 4 L19 4 L21 9 Z" />
      <path {...p} fill={C.milk} d="M4.5 9 L4.5 20 L19.5 20 L19.5 9" />
      <path {...p} fill={C.yellow} d="M9.5 20 L9.5 14 L14.5 14 L14.5 20" />
    </>
  ),
  glasses: (
    <>
      <circle {...p} cx="7" cy="13" r="4" fill={C.white} />
      <circle {...p} cx="17" cy="13" r="4" fill={C.white} />
      <path {...p} fill="none" d="M11 12.5 Q12 11 13 12.5 M3 12 L1.5 10 M21 12 L22.5 10" />
    </>
  ),
  sparkle: <path {...p} fill={C.yellow} d="M12 2 C12.8 8 16 11.2 22 12 C16 12.8 12.8 16 12 22 C11.2 16 8 12.8 2 12 C8 11.2 11.2 8 12 2 Z" />,
  bulb: (
    <>
      <path {...p} fill={C.yellow} d="M12 3 A6 6 0 0 0 8 13.5 C8.7 14.2 9 15 9 16 L15 16 C15 15 15.3 14.2 16 13.5 A6 6 0 0 0 12 3 Z" />
      <path {...p} fill="none" d="M9.5 19 L14.5 19 M10.5 21.5 L13.5 21.5" />
    </>
  ),
  trophy: (
    <>
      <path {...p} fill="none" d="M7 6 L3.5 6 C3.5 10 5 11.5 8 11.5 M17 6 L20.5 6 C20.5 10 19 11.5 16 11.5" />
      <path {...p} fill={C.yellow} d="M7 4 L17 4 L17 9 A5 5 0 0 1 7 9 Z" />
      <path {...p} fill={C.yellow} d="M10.5 14 L13.5 14 L14 17.5 L10 17.5 Z M7.5 20.5 L16.5 20.5 L16 17.5 L8 17.5 Z" />
    </>
  ),
  clock: (
    <>
      <circle {...p} cx="12" cy="12" r="8.5" fill={C.white} />
      <path {...p} fill="none" d="M12 7 L12 12 L15.5 14" />
    </>
  ),
  sponge: (
    <>
      <path {...p} fill={C.yellow} d="M4 9 C4 7 5 6 7 6 L18 6 C20 6 21 7 21 9 L21 16 C21 18 20 19 18 19 L7 19 C5 19 4 18 4 16 Z" />
      <path {...p} fill={C.green} d="M4 9 C4 7 5 6 7 6 L18 6 C20 6 21 7 21 9 L21 10.5 L4 10.5 Z" />
      <circle cx="9" cy="14" r="1.2" fill={INK} />
      <circle cx="14" cy="15.5" r="1" fill={INK} />
      <circle cx="17" cy="13" r="1.1" fill={INK} />
    </>
  ),
  glove: (
    <>
      <path {...p} fill={C.red} d="M7 21 L7 12 C7 10 6 8.5 4.5 7.5 C3.5 6.8 4.4 5.3 5.6 5.8 C7.4 6.6 8.2 8 8.6 9.2 L8.6 4.6 C8.6 3.2 10.8 3.2 10.8 4.6 L10.8 9 L10.8 3.6 C10.8 2.2 13 2.2 13 3.6 L13 9 L13 4.4 C13 3 15.2 3 15.2 4.4 L15.2 9.4 L15.2 6.2 C15.2 4.8 17.4 4.8 17.4 6.2 L17.4 14 C17.4 17 16 19 16 21 Z" />
      <path {...p} fill={C.yellow} d="M6.4 19 L16.6 19 L16.6 22 L6.4 22 Z" />
    </>
  ),
  weed: (
    <>
      <path {...p} fill="none" d="M12 21 L12 9" />
      <path {...p} fill={C.leaf} d="M12 21 C8 20 4 17 3 12 C7 13 10 16 12 21 Z" />
      <path {...p} fill={C.leaf} d="M12 21 C16 20 20 17 21 12 C17 13 14 16 12 21 Z" />
      <path {...p} fill={C.leaf} d="M12 16 C9 14 7 11 7.5 8 C10 9.5 11.5 12 12 16 Z" />
      <circle {...p} cx="12" cy="6" r="3.4" fill={C.yellow} />
    </>
  ),
  pen: (
    <>
      <path {...p} fill={C.yellow} d="M4 20 L5 15 L16 4 L20 8 L9 19 Z" />
      <path {...p} fill={C.red} d="M14 6 L18 10" />
      <path {...p} fill={C.milk} d="M4 20 L5 15 L9 19 Z" />
    </>
  ),
};

export function Sym({ name, size = 22, style, title }: { name: SymName; size?: number; style?: CSSProperties; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} style={{ flex: '0 0 auto', display: 'inline-block', verticalAlign: 'middle', ...style }}>
      {title && <title>{title}</title>}
      {SYMS[name]}
    </svg>
  );
}
