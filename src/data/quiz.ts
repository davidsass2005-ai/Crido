// Level 0: Das Quiz. In Kapitel aufgeteilt, damit es nicht abschreckt.
// Jede Antwort gibt Punkte für "enviro" oder "social" (0 = schlechteste, 3 = beste Option).

export type Score = 'enviro' | 'social';

export interface QuizOption {
  label: string;
  points: number; // 0–3
}

export interface QuizQuestion {
  id: string;
  text: string;
  score: Score;
  options: QuizOption[];
}

import type { SymName } from '../components/icons';

export interface QuizChapter {
  id: string;
  title: string;
  icon: SymName;
  questions: QuizQuestion[];
}

export const CHAPTERS: QuizChapter[] = [
  {
    id: 'mobil',
    title: 'Mobilität',
    icon: 'bike',
    questions: [
      {
        id: 'flug',
        text: 'Wie oft fliegst du pro Jahr?',
        score: 'enviro',
        options: [
          { label: 'Nie', points: 3 },
          { label: '1–2 Mal', points: 2 },
          { label: '3–5 Mal', points: 1 },
          { label: 'Öfter', points: 0 },
        ],
      },
      {
        id: 'alltag',
        text: 'Wie kommst du meistens zur Uni oder Arbeit?',
        score: 'enviro',
        options: [
          { label: 'Zu Fuß oder Rad', points: 3 },
          { label: 'Bus und Bahn', points: 2 },
          { label: 'Mal so, mal so', points: 1 },
          { label: 'Auto', points: 0 },
        ],
      },
      {
        id: 'auto',
        text: 'Hast du ein eigenes Auto?',
        score: 'enviro',
        options: [
          { label: 'Nein', points: 3 },
          { label: 'Carsharing', points: 2 },
          { label: 'Ja, E-Auto', points: 1 },
          { label: 'Ja, Verbrenner', points: 0 },
        ],
      },
    ],
  },
  {
    id: 'essen',
    title: 'Ernährung',
    icon: 'carrot',
    questions: [
      {
        id: 'fleisch',
        text: 'Wie oft isst du Fleisch?',
        score: 'enviro',
        options: [
          { label: 'Nie', points: 3 },
          { label: '1–2 Mal pro Woche', points: 2 },
          { label: 'Fast täglich', points: 1 },
          { label: 'Mehrmals täglich', points: 0 },
        ],
      },
      {
        id: 'regional',
        text: 'Achtest du auf regionale und saisonale Lebensmittel?',
        score: 'enviro',
        options: [
          { label: 'Fast immer', points: 3 },
          { label: 'Oft', points: 2 },
          { label: 'Selten', points: 1 },
          { label: 'Nie', points: 0 },
        ],
      },
      {
        id: 'reste',
        text: 'Was passiert mit deinen Resten?',
        score: 'enviro',
        options: [
          { label: 'Wird alles gegessen', points: 3 },
          { label: 'Meistens verwertet', points: 2 },
          { label: 'Einiges landet im Müll', points: 1 },
          { label: 'Viel landet im Müll', points: 0 },
        ],
      },
    ],
  },
  {
    id: 'wohnen',
    title: 'Wohnen',
    icon: 'house',
    questions: [
      {
        id: 'strom',
        text: 'Woher kommt dein Strom?',
        score: 'enviro',
        options: [
          { label: 'Ökostrom', points: 3 },
          { label: 'Teilweise grün', points: 2 },
          { label: 'Weiß nicht', points: 1 },
          { label: 'Normaler Tarif', points: 0 },
        ],
      },
      {
        id: 'heizung',
        text: 'Wie warm ist es im Winter bei dir?',
        score: 'enviro',
        options: [
          { label: 'Unter 19 °C', points: 3 },
          { label: '19–20 °C', points: 2 },
          { label: '21–22 °C', points: 1 },
          { label: 'T-Shirt-Wetter', points: 0 },
        ],
      },
      {
        id: 'flaeche',
        text: 'Wie wohnst du?',
        score: 'enviro',
        options: [
          { label: 'WG', points: 3 },
          { label: 'Mit Partner/Familie', points: 2 },
          { label: 'Allein, klein', points: 1 },
          { label: 'Allein, groß', points: 0 },
        ],
      },
    ],
  },
  {
    id: 'konsum',
    title: 'Konsum',
    icon: 'bag',
    questions: [
      {
        id: 'kleidung',
        text: 'Wie oft kaufst du neue Kleidung?',
        score: 'enviro',
        options: [
          { label: 'Fast nur Second Hand', points: 3 },
          { label: 'Ein paar Mal im Jahr', points: 2 },
          { label: 'Jeden Monat', points: 1 },
          { label: 'Ständig', points: 0 },
        ],
      },
      {
        id: 'handy',
        text: 'Wie lange nutzt du dein Handy?',
        score: 'enviro',
        options: [
          { label: 'Bis es nicht mehr geht', points: 3 },
          { label: '3–4 Jahre', points: 2 },
          { label: '2 Jahre', points: 1 },
          { label: 'Immer das neueste', points: 0 },
        ],
      },
      {
        id: 'reparatur',
        text: 'Etwas geht kaputt. Was tust du?',
        score: 'enviro',
        options: [
          { label: 'Selbst reparieren', points: 3 },
          { label: 'Reparieren lassen', points: 2 },
          { label: 'Kommt drauf an', points: 1 },
          { label: 'Neu kaufen', points: 0 },
        ],
      },
    ],
  },
  {
    id: 'sozial',
    title: 'Soziales',
    icon: 'people',
    questions: [
      {
        id: 'ehrenamt',
        text: 'Engagierst du dich ehrenamtlich?',
        score: 'social',
        options: [
          { label: 'Regelmäßig', points: 3 },
          { label: 'Ab und zu', points: 2 },
          { label: 'Hab es mal gemacht', points: 1 },
          { label: 'Nein', points: 0 },
        ],
      },
      {
        id: 'nachbarn',
        text: 'Kennst du deine Nachbarn?',
        score: 'social',
        options: [
          { label: 'Wir helfen uns', points: 3 },
          { label: 'Wir grüßen uns', points: 2 },
          { label: 'Vom Sehen', points: 1 },
          { label: 'Gar nicht', points: 0 },
        ],
      },
      {
        id: 'freunde',
        text: 'Wie oft triffst du Freunde ohne Handy auf dem Tisch?',
        score: 'social',
        options: [
          { label: 'Mehrmals pro Woche', points: 3 },
          { label: 'Einmal pro Woche', points: 2 },
          { label: 'Ein paar Mal im Monat', points: 1 },
          { label: 'Selten', points: 0 },
        ],
      },
      {
        id: 'hilfe',
        text: 'Wann hast du zuletzt jemand Fremdem geholfen?',
        score: 'social',
        options: [
          { label: 'Diese Woche', points: 3 },
          { label: 'Diesen Monat', points: 2 },
          { label: 'Dieses Jahr', points: 1 },
          { label: 'Weiß nicht mehr', points: 0 },
        ],
      },
    ],
  },
];

export const ALL_QUESTIONS = CHAPTERS.flatMap((c) =>
  c.questions.map((q) => ({ ...q, chapter: c })),
);

export const XP_PER_ANSWER = 10;

/** Start-Credit: 250 bis 800 Punkte. Nach oben bleibt Platz zum Aufsteigen (Max 1000). */
export function computeStartScore(answers: Record<string, number>) {
  const calc = (score: Score) => {
    const qs = ALL_QUESTIONS.filter((q) => q.score === score);
    const max = qs.length * 3;
    const got = qs.reduce((s, q) => s + (answers[q.id] ?? 0), 0);
    return Math.round(250 + (550 * got) / max);
  };
  return { enviro: calc('enviro'), social: calc('social') };
}

/** Größter Hebel: die Kategorie mit den wenigsten Punkten. */
export function weakestChapter(answers: Record<string, number>) {
  let worst = CHAPTERS[0];
  let worstRatio = Infinity;
  for (const c of CHAPTERS) {
    const got = c.questions.reduce((s, q) => s + (answers[q.id] ?? 0), 0);
    const ratio = got / (c.questions.length * 3);
    if (ratio < worstRatio) {
      worstRatio = ratio;
      worst = c;
    }
  }
  return worst;
}
