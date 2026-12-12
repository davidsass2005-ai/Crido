import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ALL_QUESTIONS, computeStartScore, XP_PER_ANSWER, type Score } from './data/quiz';
import { COMMUNITY_GOAL, QUESTS } from './data/content';
import { BLOOMS, itemById, type Slot } from './data/shop';
import { stageForLevel, type Equipped, type Stage } from './components/Plant';

export type Phase = 'start' | 'quiz' | 'result' | 'app';
export type Tab = 'home' | 'social' | 'quests' | 'profil';

export interface LogEntry {
  id: string;
  text: string;
  score: Score;
  delta: number;
  ts: number;
}

/** Bedürfnisse der Pflanze (0–100). Sinken mit der Zeit, steigen durch echtes Verhalten. */
export interface Needs {
  water: number; // Umwelt-Quests, Gießen
  sun: number; // Social-Quests, Events, High Fives
  mood: number; // Streicheln, Streak
  ts: number;
}

export const MAX_SCORE = 1000;
export const XP_PER_LEVEL = 100;
export const START_LEAVES = 100;
const HOUR = 60 * 60 * 1000;
/** Pflege im Garten: Schmutz und Unkraut kommen mit der Zeit */
const DIRT_PER_HOUR = 5;
/** Fürs Putzen gibt's höchstens alle 4 Std. Credit (sonst endlos rubbeln) */
const CLEAN_REWARD_EVERY = 4 * HOUR;
const WEED_EVERY = 3 * HOUR;
export const MAX_WEEDS = 6;
/** Private Quests: erst nach 1 Std. für andere, und es gibt weniger Credit */
export const PRIVATE_LOCK = HOUR;
export const PRIVATE_SHARE = 0.6;
export const PRIVATE_MAX = 20;
const DAY = 24 * HOUR;
const DECAY = { water: 3, sun: 2.5, mood: 4 }; // Punkte pro Stunde

const dayKey = (ts: number) => new Date(ts).toISOString().slice(0, 10);

/** Montag der aktuellen Woche: Basis für das Wochenlimit pro Quest. */
export function weekKey(ts = Date.now()) {
  const d = new Date(ts);
  const diff = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - diff);
  return dayKey(d.getTime());
}

const clamp = (n: number, max = MAX_SCORE) => Math.max(0, Math.min(max, n));
const uid = () => Math.random().toString(36).slice(2, 10);

/** Aktuelle Bedürfnisse inklusive Zeitverfall seit dem letzten Stand. */
export function currentNeeds(n: Needs, now = Date.now()): Needs {
  const h = Math.max(0, (now - n.ts) / HOUR);
  return {
    water: clamp(n.water - DECAY.water * h, 100),
    sun: clamp(n.sun - DECAY.sun * h, 100),
    mood: clamp(n.mood - DECAY.mood * h, 100),
    ts: now,
  };
}

export interface Weed {
  id: string;
  x: number; // Position in % der Szenenbreite
  size: number;
}

export interface PrivateQuest {
  id: string;
  title: string;
  photo?: string; // kleines JPEG als Data-URL
  points: number;
  score: Score;
  by: string; // Name der Person
  friendId?: string;
  byMe?: boolean;
  createdAt: number;
}

/** Was jemand bekommt, der eine Private Quest erledigt */
export const privateReward = (q: PrivateQuest) => Math.max(1, Math.round(q.points * PRIVATE_SHARE));

export function currentDirt(d: { v: number; ts: number }, now = Date.now()) {
  return clamp(d.v + (DIRT_PER_HOUR * Math.max(0, now - d.ts)) / HOUR, 100);
}

const WEED_SPOTS = [24, 31, 70, 78, 86, 94];
function makeWeed(existing: Weed[]): Weed | null {
  const free = WEED_SPOTS.filter((x) => !existing.some((w) => Math.abs(w.x - x) < 4));
  if (!free.length) return null;
  const x = free[Math.floor(Math.random() * free.length)];
  return { id: uid(), x: x + (Math.random() * 4 - 2), size: 0.85 + Math.random() * 0.35 };
}

interface State {
  phase: Phase;
  tab: Tab;
  name: string;
  answers: Record<string, number>;
  enviro: number;
  social: number;
  xp: number;
  log: LogEntry[];
  activeQuests: string[];
  completedWeek: Record<string, string>; // questId -> weekKey
  joinedEvents: string[];
  highFives: string[];
  streak: number;
  lastActiveDay: string | null;
  communityKg: number;
  // Pflanze
  leaves: number;
  owned: string[];
  equipped: Equipped;
  bloom: string;
  ownedBlooms: string[];
  needs: Needs;
  sleeping: boolean;
  dirt: { v: number; ts: number };
  lastCleaned: number;
  weeds: Weed[];
  weedTs: number;
  myPrivate: PrivateQuest[];
  privateActive: string[];
  privateDone: string[];
  seenStage: Stage;
  toast: { text: string; minus?: boolean } | null;
}

interface Actions {
  setPhase: (p: Phase) => void;
  setTab: (t: Tab) => void;
  setName: (n: string) => void;
  answer: (questionId: string, points: number) => void;
  finishQuiz: () => void;
  acceptQuest: (id: string) => void;
  dropQuest: (id: string) => void;
  completeQuest: (id: string) => void;
  addEntry: (text: string, score: Score, delta: number) => void;
  toggleEvent: (id: string) => void;
  highFive: (id: string) => void;
  // Pflanze
  boostNeeds: (d: Partial<Omit<Needs, 'ts'>>) => void;
  addWater: (n: number) => void;
  scrub: (amount: number) => void;
  pluck: (id: string) => void;
  tickGarden: () => void;
  createPrivate: (q: Pick<PrivateQuest, 'title' | 'photo' | 'points' | 'score'>) => void;
  acceptPrivate: (id: string) => void;
  completePrivate: (q: PrivateQuest) => void;
  pet: () => void;
  toggleSleep: () => void;
  buy: (id: string) => boolean;
  equip: (id: string) => void;
  unequip: (slot: Slot) => void;
  buyBloom: (id: string) => boolean;
  setBloom: (id: string) => void;
  markStageSeen: (s: Stage) => void;
  showToast: (text: string, minus?: boolean) => void;
  clearToast: () => void;
  reset: () => void;
}

const initial: State = {
  phase: 'start',
  tab: 'home',
  name: '',
  answers: {},
  enviro: 0,
  social: 0,
  xp: 0,
  log: [],
  activeQuests: [],
  completedWeek: {},
  joinedEvents: [],
  highFives: [],
  streak: 0,
  lastActiveDay: null,
  communityKg: COMMUNITY_GOAL.current,
  leaves: 0,
  owned: [],
  equipped: {},
  bloom: BLOOMS[0].id,
  ownedBlooms: [BLOOMS[0].id],
  needs: { water: 60, sun: 60, mood: 70, ts: Date.now() },
  sleeping: false,
  dirt: { v: 0, ts: Date.now() },
  lastCleaned: 0,
  weeds: [],
  weedTs: Date.now(),
  myPrivate: [],
  privateActive: [],
  privateDone: [],
  seenStage: 0,
  toast: null,
};

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initial,

      setPhase: (phase) => set({ phase }),
      setTab: (tab) => {
        set({ tab });
        window.scrollTo({ top: 0 });
      },
      setName: (name) => set({ name }),

      answer: (questionId, points) => set((s) => ({ answers: { ...s.answers, [questionId]: points } })),

      finishQuiz: () => {
        const { answers } = get();
        const start = computeStartScore(answers);
        const answered = ALL_QUESTIONS.filter((q) => q.id in answers).length;
        set({
          enviro: start.enviro,
          social: start.social,
          xp: answered * XP_PER_ANSWER,
          leaves: START_LEAVES,
          phase: 'result',
          log: [],
          needs: { water: 55, sun: 70, mood: 90, ts: Date.now() },
          // Ein bisschen zu tun gibt es gleich am Anfang
          dirt: { v: 35, ts: Date.now() },
          weeds: [{ id: uid(), x: 26, size: 1 }, { id: uid(), x: 84, size: 1.1 }],
          weedTs: Date.now(),
        });
      },

      acceptQuest: (id) => {
        const s = get();
        if (s.activeQuests.includes(id)) return;
        set({ activeQuests: [...s.activeQuests, id] });
        get().showToast('Quest angenommen');
      },

      dropQuest: (id) => set((s) => ({ activeQuests: s.activeQuests.filter((q) => q !== id) })),

      completeQuest: (id) => {
        const quest = QUESTS.find((q) => q.id === id);
        if (!quest) return;
        const now = Date.now();
        const today = dayKey(now);
        const yesterday = dayKey(now - DAY);
        set((s) => {
          let streak = s.streak;
          if (s.lastActiveDay !== today) streak = s.lastActiveDay === yesterday ? s.streak + 1 : 1;
          return {
            activeQuests: s.activeQuests.filter((q) => q !== id),
            completedWeek: { ...s.completedWeek, [id]: weekKey(now) },
            streak,
            lastActiveDay: today,
            xp: s.xp + quest.points * 2,
            leaves: s.leaves + quest.points,
            communityKg: id === 'muell' ? s.communityKg + 2 : s.communityKg,
          };
        });
        // Echte Quests füttern die Pflanze
        get().boostNeeds(quest.score === 'enviro' ? { water: quest.points * 2, mood: 10 } : { sun: quest.points * 2, mood: 10 });
        get().addEntry(quest.title, quest.score, quest.points);
      },

      addEntry: (text, score, delta) => {
        set((s) => ({
          [score]: clamp(s[score] + delta),
          log: [{ id: uid(), text, score, delta, ts: Date.now() }, ...s.log].slice(0, 100),
        }));
        get().showToast(`${delta > 0 ? '+' : '−'}${Math.abs(delta)} ${score === 'enviro' ? 'Enviro' : 'Social'}`, delta < 0);
      },

      toggleEvent: (id) => {
        const joining = !get().joinedEvents.includes(id);
        set((s) => ({ joinedEvents: joining ? [...s.joinedEvents, id] : s.joinedEvents.filter((e) => e !== id) }));
        if (joining) get().boostNeeds({ sun: 8 });
      },

      highFive: (id) => {
        if (get().highFives.includes(id)) return;
        set((s) => ({ highFives: [...s.highFives, id], leaves: s.leaves + 2 }));
        get().boostNeeds({ sun: 5 });
        get().showToast('High Five! +2 Blätter');
      },

      boostNeeds: (d) =>
        set((s) => {
          const n = currentNeeds(s.needs);
          return {
            needs: {
              water: clamp(n.water + (d.water ?? 0), 100),
              sun: clamp(n.sun + (d.sun ?? 0), 100),
              mood: clamp(n.mood + (d.mood ?? 0), 100),
              ts: n.ts,
            },
          };
        }),

      addWater: (n) => {
        set({ sleeping: false });
        get().boostNeeds({ water: n, mood: n / 6 });
      },

      // Schwamm: Schmutz runter; wer richtig sauber macht, bekommt ein kleines bisschen Credit
      scrub: (amount) => {
        const now = Date.now();
        const before = currentDirt(get().dirt, now);
        if (before < 0.5) return;
        const after = Math.max(0, before - amount);
        set({ dirt: { v: after, ts: now } });
        if (after === 0) {
          const rewarded = now - get().lastCleaned >= CLEAN_REWARD_EVERY;
          set({ lastCleaned: now });
          if (!rewarded) return;
          get().boostNeeds({ mood: 12 });
          set((s) => ({ leaves: s.leaves + 1 }));
          get().addEntry('Pflanze geputzt', 'enviro', 1);
        }
      },

      pluck: (id) => {
        if (!get().weeds.some((w) => w.id === id)) return;
        set((s) => ({ weeds: s.weeds.filter((w) => w.id !== id), leaves: s.leaves + 1 }));
        get().boostNeeds({ mood: 4 });
        get().addEntry('Unkraut gezupft', 'enviro', 1);
      },

      tickGarden: () => {
        const s = get();
        const now = Date.now();
        const due = Math.floor((now - s.weedTs) / WEED_EVERY);
        if (due <= 0) return;
        const weeds = [...s.weeds];
        for (let i = 0; i < due && weeds.length < MAX_WEEDS; i++) {
          const w = makeWeed(weeds);
          if (w) weeds.push(w);
        }
        set({ weeds, weedTs: s.weedTs + due * WEED_EVERY });
      },

      createPrivate: ({ title, photo, points, score }) => {
        const q: PrivateQuest = {
          id: 'p-' + uid(),
          title: title.trim(),
          photo,
          points: Math.max(1, Math.min(PRIVATE_MAX, Math.round(points))),
          score,
          by: get().name || 'Du',
          byMe: true,
          createdAt: Date.now(),
        };
        set((s) => ({ myPrivate: [q, ...s.myPrivate].slice(0, 30) }));
        get().showToast('Private Quest erstellt');
      },

      acceptPrivate: (id) => {
        if (get().privateActive.includes(id)) return;
        set((s) => ({ privateActive: [...s.privateActive, id] }));
        get().showToast('Quest angenommen');
      },

      completePrivate: (q) => {
        const s = get();
        // Eigene Quests und noch gesperrte Quests zählen nicht
        if (q.byMe || s.privateDone.includes(q.id) || Date.now() - q.createdAt < PRIVATE_LOCK) return;
        const r = privateReward(q);
        set((st) => ({
          privateActive: st.privateActive.filter((x) => x !== q.id),
          privateDone: [...st.privateDone, q.id],
          xp: st.xp + r * 2,
          leaves: st.leaves + r,
        }));
        get().boostNeeds(q.score === 'enviro' ? { water: r * 2, mood: 8 } : { sun: r * 2, mood: 8 });
        get().addEntry(q.title, q.score, r);
      },

      pet: () => {
        if (get().sleeping) return;
        get().boostNeeds({ mood: 4 });
      },

      toggleSleep: () => set((s) => ({ sleeping: !s.sleeping })),

      buy: (id) => {
        const item = itemById(id);
        const s = get();
        if (!item || s.owned.includes(id) || s.leaves < item.price) return false;
        if (item.minLevel && levelOf(s.xp) < item.minLevel) return false;
        set({ leaves: s.leaves - item.price, owned: [...s.owned, id], equipped: { ...s.equipped, [item.slot]: id } });
        get().boostNeeds({ mood: 15 });
        get().showToast(`${item.name} gekauft`);
        return true;
      },

      equip: (id) => {
        const item = itemById(id);
        if (!item || !get().owned.includes(id)) return;
        set((s) => ({ equipped: { ...s.equipped, [item.slot]: id } }));
      },

      unequip: (slot) =>
        set((s) => {
          const e = { ...s.equipped };
          delete e[slot];
          return { equipped: e };
        }),

      buyBloom: (id) => {
        const b = BLOOMS.find((x) => x.id === id);
        const s = get();
        if (!b || s.ownedBlooms.includes(id) || s.leaves < b.price) return false;
        set({ leaves: s.leaves - b.price, ownedBlooms: [...s.ownedBlooms, id], bloom: id });
        get().showToast(`${b.name} gekauft`);
        return true;
      },

      setBloom: (id) => {
        if (get().ownedBlooms.includes(id)) set({ bloom: id });
      },

      markStageSeen: (seenStage) => set({ seenStage }),

      showToast: (text, minus) => set({ toast: { text, minus } }),
      clearToast: () => set({ toast: null }),

      reset: () => set({ ...initial, needs: { ...initial.needs, ts: Date.now() } }),
    }),
    {
      // Speicher-Schlüssel bleibt gleich, damit gespeicherte Fortschritte nach der Umbenennung erhalten bleiben
      name: 'enviro-credit',
      version: 4,
      // v2 -> v3: Pflanze statt Avatar; v3 -> v4: Pflege (Schmutz, Unkraut), Private Quests
      migrate: (persisted) => {
        const s = { ...initial, ...((persisted ?? {}) as Partial<State>) } as State & { avatarColor?: string; avatarHair?: number; lastWatered?: number };
        delete s.avatarColor;
        delete s.avatarHair;
        delete s.lastWatered; // v4: Gießen per Ziehen statt Cooldown
        if (s.phase === 'app' && !s.leaves) s.leaves = START_LEAVES;
        s.seenStage = stageForLevel(levelOf(s.xp));
        return s as State & Actions;
      },
      partialize: (s) => {
        const { toast: _toast, ...rest } = s;
        return rest;
      },
    },
  ),
);

// ---- abgeleitete Werte ----
export const levelOf = (xp: number) => 1 + Math.floor(xp / XP_PER_LEVEL);
export const levelProgress = (xp: number) => (xp % XP_PER_LEVEL) / XP_PER_LEVEL;
export const stageOf = (xp: number) => stageForLevel(levelOf(xp));

export function weekGain(log: LogEntry[]) {
  const since = Date.now() - 7 * DAY;
  return log.filter((e) => e.ts >= since).reduce((s, e) => s + e.delta, 0);
}

export function isDoneThisWeek(completedWeek: Record<string, string>, id: string) {
  return completedWeek[id] === weekKey();
}
