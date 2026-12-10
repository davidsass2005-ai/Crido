// Laden: Extras für die Pflanze. Bezahlt wird mit Blättern, die man durch Quests verdient.
// Kein Pay-to-win: Extras sind reine Kosmetik.
import type { SymName } from '../components/icons';

export type Slot = 'head' | 'face' | 'neck' | 'body' | 'back' | 'hand' | 'pet';
export type ShopCategory = 'kopf' | 'kleidung' | 'accessoires' | 'natur' | 'begleiter' | 'specials' | 'bluete';

export interface ShopItem {
  id: string;
  name: string;
  slot: Slot;
  category: ShopCategory;
  price: number;
  minLevel?: number;
}

export const CATEGORIES: { id: ShopCategory; label: string; icon: SymName }[] = [
  { id: 'kopf', label: 'Kopf', icon: 'hat' },
  { id: 'kleidung', label: 'Kleidung', icon: 'shirt' },
  { id: 'accessoires', label: 'Accessoires', icon: 'glasses' },
  { id: 'natur', label: 'Natur', icon: 'leaf' },
  { id: 'begleiter', label: 'Begleiter', icon: 'paw' },
  { id: 'specials', label: 'Specials', icon: 'star' },
  { id: 'bluete', label: 'Blüte', icon: 'flower' },
];

export const ITEMS: ShopItem[] = [
  // Kopf
  { id: 'fischerhut', name: 'Fischerhut', slot: 'head', category: 'kopf', price: 60 },
  { id: 'muetze', name: 'Bommelmütze', slot: 'head', category: 'kopf', price: 40 },
  { id: 'froschhut', name: 'Froschhut', slot: 'head', category: 'kopf', price: 80 },
  { id: 'strohhut', name: 'Strohhut', slot: 'head', category: 'kopf', price: 70 },
  { id: 'zauberhut', name: 'Zauberhut', slot: 'head', category: 'kopf', price: 120 },
  { id: 'blumenkranz', name: 'Blumenkranz', slot: 'head', category: 'kopf', price: 50 },
  // Kleidung
  { id: 'latzhose', name: 'Latzhose', slot: 'body', category: 'kleidung', price: 80 },
  { id: 'regenjacke', name: 'Regenjacke', slot: 'body', category: 'kleidung', price: 90 },
  { id: 'pulli', name: 'Wolkenpulli', slot: 'body', category: 'kleidung', price: 70 },
  { id: 'hoodie', name: 'Herz-Hoodie', slot: 'body', category: 'kleidung', price: 80 },
  { id: 'umhang', name: 'Umhang', slot: 'back', category: 'kleidung', price: 100 },
  // Accessoires
  { id: 'brille', name: 'Runde Brille', slot: 'face', category: 'accessoires', price: 30 },
  { id: 'sonnenbrille', name: 'Sonnenbrille', slot: 'face', category: 'accessoires', price: 50 },
  { id: 'schleife', name: 'Schleife', slot: 'neck', category: 'accessoires', price: 30 },
  { id: 'schal', name: 'Schal', slot: 'neck', category: 'accessoires', price: 40 },
  { id: 'kette', name: 'Perlenkette', slot: 'neck', category: 'accessoires', price: 60 },
  // Natur (in der Hand)
  { id: 'giesskanne', name: 'Gießkanne', slot: 'hand', category: 'natur', price: 40 },
  { id: 'klee', name: 'Kleeblatt', slot: 'hand', category: 'natur', price: 30 },
  { id: 'kirschzweig', name: 'Kirschzweig', slot: 'hand', category: 'natur', price: 50 },
  { id: 'monstera', name: 'Monstera', slot: 'hand', category: 'natur', price: 50 },
  // Begleiter
  { id: 'frosch', name: 'Frosch', slot: 'pet', category: 'begleiter', price: 120 },
  { id: 'vogel', name: 'Vögelchen', slot: 'pet', category: 'begleiter', price: 100 },
  { id: 'pilz', name: 'Pilzi', slot: 'pet', category: 'begleiter', price: 90 },
  { id: 'schmetterling', name: 'Schmetterling', slot: 'pet', category: 'begleiter', price: 60 },
  // Specials (ab Level)
  { id: 'heiligenschein', name: 'Heiligenschein', slot: 'head', category: 'specials', price: 150, minLevel: 4 },
  { id: 'krone', name: 'Kristallkrone', slot: 'head', category: 'specials', price: 200, minLevel: 5 },
  { id: 'geweih', name: 'Geweih', slot: 'head', category: 'specials', price: 150, minLevel: 4 },
  { id: 'fluegel', name: 'Engelsflügel', slot: 'back', category: 'specials', price: 180, minLevel: 5 },
  { id: 'fledermaus', name: 'Fledermausflügel', slot: 'back', category: 'specials', price: 160, minLevel: 4 },
];

export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

// Blütenfarben (sichtbar ab Stufe "Blume")
export interface Bloom {
  id: string;
  name: string;
  petal: string;
  inner: string;
  spike: string;
  price: number;
}

export const BLOOMS: Bloom[] = [
  { id: 'sonne', name: 'Sonnengelb', petal: '#FFD93A', inner: '#F39432', spike: '#D9661F', price: 0 },
  { id: 'koralle', name: 'Koralle', petal: '#FF8A78', inner: '#FF5E54', spike: '#C9362E', price: 60 },
  { id: 'flieder', name: 'Flieder', petal: '#A993FF', inner: '#7B61FF', spike: '#5137C9', price: 60 },
  { id: 'himmel', name: 'Himmelblau', petal: '#6FB5F7', inner: '#1283EB', spike: '#0B5FAF', price: 60 },
  { id: 'schnee', name: 'Schneeweiß', petal: '#FFFFFF', inner: '#FFB9C6', spike: '#EE7C93', price: 80 },
  { id: 'mohn', name: 'Mohnrot', petal: '#FF5E54', inner: '#FFE459', spike: '#D9B21A', price: 80 },
];

export const bloomById = (id: string) => BLOOMS.find((b) => b.id === id) ?? BLOOMS[0];
