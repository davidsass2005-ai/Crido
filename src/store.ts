import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ALL_QUESTIONS, computeStartScore, XP_PER_ANSWER, type Score } from './data/quiz';
import { AVATAR_COLORS, COMMUNITY_GOAL, QUESTS } from './data/content';

export type Phase = 'start' | 'quiz' | 'result' | 'app';
export type Tab = 'home' | 'social' | 'quests' | 'profil';

export interface LogEntry {
  id: string;
  text: string;
  score: Score;
  delta: number;
  ts: number;
}

export const MAX_SCORE = 1000;
export const XP_PER_LEVEL = 150;
const DAY = 24 * 60 * 60 * 1000;

const dayKey = (ts: number) => new Date(ts).toISOString().slice(0, 10);

/** Montag der aktuellen Woche: Basis für das Wochenlimit pro Quest. */
export function weekKey(ts = Date.now()) {
  const d = new Date(ts);
  const diff = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - diff);
  return dayKey(d.getTime());
}

interface State {
  phase: Phase;
  tab: Tab;
  name: string;
  avatarColor: string;
  avatarHair: number;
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
  toast: { text: string; minus?: boolean } | null;
}

interface Actions {
  setPhase: (p: Phase) => void;
  setTab: (t: Tab) => void;
  setName: (n: string) => void;
  setAvatarColor: (c: string) => void;
  setAvatarHair: (h: number) => void;
  answer: (questionId: string, points: number) => void;
  finishQuiz: () => void;
  acceptQuest: (id: string) => void;
  dropQuest: (id: string) => void;
  completeQuest: (id: string) => void;
  addEntry: (text: string, score: Score, delta: number) => void;
  toggleEvent: (id: string) => void;
  highFive: (id: string) => void;
  showToast: (text: string, minus?: boolean) => void;
  clearToast: () => void;
  reset: () => void;
}

const initial: State = {
  phase: 'start',
  tab: 'home',
  name: '',
  avatarColor: AVATAR_COLORS[0],
  avatarHair: 0,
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
  toast: null,
};

const clamp = (n: number) => Math.max(0, Math.min(MAX_SCORE, n));
const uid = () => Math.random().toString(36).slice(2, 10);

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
      setAvatarColor: (avatarColor) => set({ avatarColor }),
      setAvatarHair: (avatarHair) => set({ avatarHair }),

      answer: (questionId, points) => set((s) => ({ answers: { ...s.answers, [questionId]: points } })),

      finishQuiz: () => {
        const { answers } = get();
        const start = computeStartScore(answers);
        const answered = ALL_QUESTIONS.filter((q) => q.id in answers).length;
        set({
          enviro: start.enviro,
          social: start.social,
          xp: answered * XP_PER_ANSWER,
          phase: 'result',
          log: [],
        });
      },

      acceptQuest: (id) => {
        const s = get();
        if (s.activeQuests.includes(id)) return;
        set({ activeQuests: [...s.activeQuests, id] });
        get().showToast('QUEST ANGENOMMEN');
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
            communityKg: id === 'muell' ? s.communityKg + 2 : s.communityKg,
          };
        });
        get().addEntry(quest.title, quest.score, quest.points);
      },

      addEntry: (text, score, delta) => {
        set((s) => ({
          [score]: clamp(s[score] + delta),
          log: [{ id: uid(), text, score, delta, ts: Date.now() }, ...s.log].slice(0, 100),
        }));
        get().showToast(`${delta > 0 ? '+' : '−'}${Math.abs(delta)} ${score === 'enviro' ? 'ENVIRO' : 'SOCIAL'}`, delta < 0);
      },

      toggleEvent: (id) =>
        set((s) => ({
          joinedEvents: s.joinedEvents.includes(id) ? s.joinedEvents.filter((e) => e !== id) : [...s.joinedEvents, id],
        })),

      highFive: (id) => {
        if (get().highFives.includes(id)) return;
        set((s) => ({ highFives: [...s.highFives, id] }));
        get().showToast('HIGH FIVE! ✋');
      },

      showToast: (text, minus) => set({ toast: { text, minus } }),
      clearToast: () => set({ toast: null }),

      reset: () => set({ ...initial }),
    }),
    {
      name: 'enviro-credit',
      version: 2,
      // v1 -> v2: neue Farbpalette, Frisur hinzugefügt
      migrate: (persisted) => {
        const s = (persisted ?? {}) as Partial<State>;
        if (!s.avatarColor || !AVATAR_COLORS.includes(s.avatarColor)) s.avatarColor = AVATAR_COLORS[0];
        if (typeof s.avatarHair !== 'number') s.avatarHair = 0;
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

export function weekGain(log: LogEntry[]) {
  const since = Date.now() - 7 * DAY;
  return log.filter((e) => e.ts >= since).reduce((s, e) => s + e.delta, 0);
}

export function isDoneThisWeek(completedWeek: Record<string, string>, id: string) {
  return completedWeek[id] === weekKey();
}
