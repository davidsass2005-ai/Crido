// Beispielinhalte für den Prototyp. Später kommen Quests, Freunde und Events aus dem Backend.

import type { Score } from './quiz';
import type { Equipped, Stage } from '../components/Plant';
import type { PrivateQuest } from '../store';

export type QuestCategory = 'umwelt' | 'sozial' | 'team';

export interface Quest {
  id: string;
  title: string;
  category: QuestCategory;
  score: Score;
  points: number;
  meta: string; // Dauer · Zeitfenster · mit wem
  description: string;
  proof: string; // Wie wird es belegt?
  sponsor?: string;
}

export const QUESTS: Quest[] = [
  {
    id: 'muell',
    title: '10 Min Müll sammeln',
    category: 'umwelt',
    score: 'enviro',
    points: 15,
    meta: '10 Min · heute 17:30 frei',
    description: 'Schnapp dir eine Tüte und sammle 10 Minuten lang Müll im Park in deiner Nähe. Mia macht mit.',
    proof: 'Foto von deiner vollen Tüte',
  },
  {
    id: 'repair',
    title: 'Repair-Café helfen',
    category: 'sozial',
    score: 'social',
    points: 25,
    meta: '2 Std · Sa 11:00 · mit Mia',
    description: 'Hilf im Repair-Café beim Reparieren von Toastern, Fahrrädern und Lieblingspullis. Vorkenntnisse unnötig.',
    proof: 'Foto + Bestätigung von Mia',
  },
  {
    id: 'rad',
    title: 'Rad statt Auto',
    category: 'umwelt',
    score: 'enviro',
    points: 10,
    meta: 'Do · dein Weg zur Uni',
    description: 'Nimm am Donnerstag das Rad für deinen Weg zur Uni. Wetter-Check: trocken, 12 °C.',
    proof: 'Screenshot deiner Strecke',
  },
  {
    id: 'nachbar',
    title: 'Nachbarschaftshilfe',
    category: 'sozial',
    score: 'social',
    points: 20,
    meta: '30 Min · flexibel',
    description: 'Biete jemandem in deinem Haus Hilfe an: Einkauf, Tragen, Blumen gießen. Ein Zettel im Treppenhaus reicht.',
    proof: 'Foto vom Zettel oder kurzer Text',
  },
  {
    id: 'unverpackt',
    title: 'Unverpackt einkaufen',
    category: 'umwelt',
    score: 'enviro',
    points: 15,
    meta: '30 Min · Fr ab 16:00 frei',
    description: 'Bring eigene Dosen und Gläser mit und kauf deinen Wocheneinkauf ohne Plastik.',
    proof: 'Foto vom Einkauf',
    sponsor: 'Unverpackt-Laden Ecke',
  },
  {
    id: 'veggie',
    title: 'Veggie-Woche',
    category: 'umwelt',
    score: 'enviro',
    points: 30,
    meta: '7 Tage · ab Montag',
    description: 'Eine Woche ohne Fleisch. Jonas und Lena sind schon dabei.',
    proof: 'Tägliches Essensfoto',
  },
  {
    id: 'kochen',
    title: 'Reste-Kochabend',
    category: 'team',
    score: 'social',
    points: 25,
    meta: '2 Std · Sa 19:00 frei · 3 Freunde',
    description: 'Jeder bringt Reste mit, ihr kocht gemeinsam etwas daraus. Zählt für dein Team.',
    proof: 'Gruppenfoto + Bestätigung',
  },
  {
    id: 'baum',
    title: 'Baumpflanz-Aktion',
    category: 'team',
    score: 'enviro',
    points: 35,
    meta: '3 Std · So 10:00 · 24 dabei',
    description: 'Gemeinsame Pflanzaktion mit der Stadt. Handschuhe und Spaten werden gestellt.',
    proof: 'Foto + Check-in vor Ort',
  },
];

export const DAILY_QUEST_ID = 'muell';



export interface Friend {
  id: string;
  name: string;
  stage: Stage;
  bloom: string;
  equipped: Equipped;
  enviro: number;
  social: number;
}

export const FRIENDS: Friend[] = [
  { id: 'mia', name: 'Mia', stage: 4, bloom: 'koralle', equipped: { head: 'blumenkranz', hand: 'giesskanne' }, enviro: 812, social: 640 },
  { id: 'jonas', name: 'Jonas', stage: 2, bloom: 'sonne', equipped: { head: 'muetze', neck: 'schal' }, enviro: 701, social: 590 },
  { id: 'lena', name: 'Lena', stage: 3, bloom: 'sonne', equipped: { face: 'brille', pet: 'frosch' }, enviro: 655, social: 720 },
];

export interface CrewEvent {
  id: string;
  day: string;
  date: string;
  title: string;
  meta: string;
  color: string;
}

export const EVENTS: CrewEvent[] = [
  { id: 'e1', day: 'MI', date: '11', title: 'Müllsammel-Runde', meta: '17:30 · Stadtpark', color: 'var(--yellow)' },
  { id: 'e2', day: 'SA', date: '14', title: 'Repair-Café', meta: '11:00 · Mia + 3 weitere', color: 'var(--red)' },
  { id: 'e3', day: 'SO', date: '15', title: 'Baumpflanz-Aktion', meta: '10:00 · 24 dabei', color: 'var(--blue)' },
];

export interface Activity {
  id: string;
  friendId: string;
  text: string;
  meta: string;
}

export const ACTIVITY: Activity[] = [
  { id: 'a1', friendId: 'mia', text: 'Mia hat die Müll-Quest geschafft', meta: '+15 Enviro · vor 2 Std.' },
  { id: 'a2', friendId: 'lena', text: 'Lena hat im Repair-Café geholfen', meta: '+25 Social · gestern' },
  { id: 'a3', friendId: 'jonas', text: 'Jonas hat Level 11 erreicht', meta: 'vor 2 Tagen' },
];

export const COMMUNITY_GOAL = {
  title: '500 kg Müll gemeinsam sammeln',
  goal: 500,
  current: 312,
  unit: 'kg',
  daysLeft: 4,
  participants: 128,
};

/** Tipp zum Aufstieg je nach schwächster Quiz-Kategorie. */
export const TIPS: Record<string, string> = {
  mobil: 'Dein größter Hebel ist Mobilität: Zwei Radwege pro Woche geben dir etwa +20 Enviro.',
  essen: 'Dein größter Hebel ist Ernährung: Eine Veggie-Woche bringt dir +30 Enviro.',
  wohnen: 'Dein größter Hebel ist Wohnen: Ein Grad weniger heizen spart rund 6 % Energie.',
  konsum: 'Dein größter Hebel ist Konsum: Reparieren statt neu kaufen bringt Enviro und Social.',
  sozial: 'Dein größter Hebel ist Soziales: Ein Repair-Café-Besuch bringt dir +25 Social.',
};

// Private Quests der Crew: von Freunden fotografiert und beschrieben.
// Erst eine Stunde nach dem Erstellen frei, nie für die Person selbst.
const MIN = 60 * 1000;
const T0 = Date.now();
export const CREW_PRIVATE: PrivateQuest[] = [
  { id: 'pq-mia-1', title: 'Sperrmüll am Spielplatz Lindenstraße zum Wertstoffhof bringen', points: 12, score: 'enviro', by: 'Mia', friendId: 'mia', createdAt: T0 - 180 * MIN },
  { id: 'pq-lena-1', title: 'Frau Weber (3. Stock) beim Wocheneinkauf helfen', points: 10, score: 'social', by: 'Lena', friendId: 'lena', createdAt: T0 - 95 * MIN },
  { id: 'pq-jonas-1', title: 'Äste vom Radweg am Kanal wegräumen', points: 8, score: 'enviro', by: 'Jonas', friendId: 'jonas', createdAt: T0 - 25 * MIN },
];
