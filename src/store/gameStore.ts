import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CallLine } from '../data/story';
import { CALL_FIRST } from '../data/story';

export type Phase = 'start' | 'playing' | 'paused' | 'phone';
export type PhoneStage = 'idle' | 'ringing' | 'incoming' | 'inCall' | 'ended';
export type Quality = 'low' | 'medium' | 'high';
export type Overlay = 'none' | 'inspect' | 'inventory' | 'lock' | 'cabinet' | 'ending' | 'journal' | 'visitor';
export type InspectMode = 'pickup' | 'view';
export type InteractionKind = 'door' | 'phone' | 'inspect' | 'pickup' | 'box';
export type VisitorDecision = 'answer' | 'refuse';
export type VisitorStage = 'idle' | 'knocking' | 'observing';
export type VisitorProgress = 0 | 1 | 2;

export type Language = 'ar' | 'en';

export interface Settings {
  language: Language;
  subtitles: boolean;
  mouseSensitivity: number;
  touchSensitivity: number;
  invertY: boolean;
  quality: Quality;
  masterVolume: number;
  ambientVolume: number;
  sfxVolume: number;
  muted: boolean;
}

export interface SlotInfo {
  n: number;
  exists: boolean;
  savedAt: number | null;
  ending: string;
  items: number;
}

const slotKey = (n: number) => `room404.slot.${n}`;

export interface CallLogEntry {
  id: string;
  title: string;
  lines: CallLine[];
  at: number;
  answered: boolean;
}

export interface ActiveInteraction {
  id: string;
  label: string;
  kind: InteractionKind;
}

export interface SavedPosition {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
}

export const DEFAULT_SETTINGS: Settings = {
  language: 'ar',
  subtitles: true,
  mouseSensitivity: 1,
  touchSensitivity: 1,
  invertY: false,
  quality: 'medium',
  masterVolume: 0.8,
  ambientVolume: 0.75,
  sfxVolume: 0.85,
  muted: false,
};

interface GameStore {
  phase: Phase;
  started: boolean;
  settings: Settings;
  activeInteraction: ActiveInteraction | null;
  focus: { id: string; caption: string } | null;
  doors: Record<string, boolean>;
  phoneStage: PhoneStage;
  phoneLineIndex: number;
  callLog: CallLogEntry[];
  hasSave: boolean;
  savedPosition: SavedPosition | null;
  notice: { text: string; at: number } | null;
  rotateHintDismissed: boolean;

  overlay: Overlay;
  inspect: { itemId: string; mode: InspectMode } | null;
  inventory: string[];
  taken: Record<string, boolean>;
  boxOpen: boolean;
  lastCodeResult: 'ok' | 'no-key' | 'wrong' | null;
  journal: string[];
  heldItem: string | null;
  hintLevel: Record<string, number>;
  ending: 'none' | 'leave' | 'stay' | 'silence';
  room404Open: boolean;
  kitchenDrawerOpen: boolean;
  cabinetSolved: boolean;
  clockOpened: boolean;
  beat: string | null;
  visitorProgress: VisitorProgress;
  visitorStage: VisitorStage;
  visitorClues: number[];
  visitorDecisions: VisitorDecision[];
  addJournal: (id: string) => void;
  setHeldItem: (id: string | null) => void;
  bumpHint: (puzzle: string) => void;
  setEnding: (e: 'leave' | 'stay' | 'silence') => void;
  setFlag: (k: 'room404Open' | 'kitchenDrawerOpen' | 'cabinetSolved', v: boolean) => void;

  openInspect: (itemId: string, mode: InspectMode) => void;
  closeInspect: () => void;
  takeItem: (itemId: string) => void;
  openInventory: () => void;
  closeInventory: () => void;
  openLock: () => void;
  closeLock: () => void;
  tryBoxCode: (code: string) => 'ok' | 'no-key' | 'wrong';
  hasItem: (itemId: string) => boolean;
  closeOverlay: () => void;

  startGame: (resume: boolean) => void;
  pause: () => void;
  resume: () => void;
  backToMenu: () => void;
  setPhase: (p: Phase) => void;

  updateSettings: (partial: Partial<Settings>) => void;
  resetSettings: () => void;

  setActiveInteraction: (a: ActiveInteraction | null) => void;
  setFocus: (f: { id: string; caption: string } | null) => void;

  setDoor: (id: string, open: boolean) => void;
  beginVisitor: () => void;
  inspectVisitor: () => void;
  revealVisitorClue: (clue: number) => void;
  resolveVisitor: (decision: VisitorDecision) => void;

  ringPhone: () => void;
  answerPhone: () => void;
  declinePhone: () => void;
  advancePhoneLine: () => void;
  hangUp: () => void;
  closePhone: () => void;

  saveToSlot: (n: number, pos: { x: number; z: number; yaw: number; pitch: number }) => boolean;
  loadSlot: (n: number) => boolean;
  deleteSlot: (n: number) => void;
  slotInfo: (n: number) => SlotInfo;
  pushBeat: (text: string) => void;
  clearBeat: () => void;
  pushNotice: (text: string) => void;
  clearNotice: () => void;
  setSavedPosition: (p: SavedPosition) => void;
  dismissRotateHint: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      phase: 'start',
      started: false,
      settings: { ...DEFAULT_SETTINGS },
      activeInteraction: null,
      focus: null,
      doors: {},
      phoneStage: 'idle',
      phoneLineIndex: 0,
      callLog: [],
      hasSave: false,
      savedPosition: null,
      notice: null,
      rotateHintDismissed: false,
      overlay: 'none',
      inspect: null,
      inventory: [],
      taken: {},
      boxOpen: false,
      lastCodeResult: null,
      journal: ['j-start'],
      heldItem: null,
      hintLevel: {},
      ending: 'none',
      room404Open: false,
      kitchenDrawerOpen: false,
      cabinetSolved: false,
      clockOpened: false,
      beat: null,
      visitorProgress: 0,
      visitorStage: 'idle',
      visitorClues: [],
      visitorDecisions: [],
      addJournal: (id) => set((s) => (s.journal.includes(id) ? s : { journal: [...s.journal, id] })),
      setHeldItem: (id) => set((s) => ({ heldItem: id && s.inventory.includes(id) ? id : null })),
      bumpHint: (puzzle) =>
        set((s) => ({ hintLevel: { ...s.hintLevel, [puzzle]: Math.min(3, (s.hintLevel[puzzle] ?? 0) + 1) } })),
      setEnding: (e) => set({ ending: e }),
      setFlag: (k, v) => set({ [k]: v } as never),

      startGame: (resume) =>
        set((s) => ({
          ...(!resume
            ? {
                activeInteraction: null,
                focus: null,
                doors: {},
                phoneStage: 'idle' as const,
                phoneLineIndex: 0,
                callLog: [],
                savedPosition: null,
                overlay: 'none' as const,
                inspect: null,
                inventory: [],
                taken: {},
                boxOpen: false,
                lastCodeResult: null,
                journal: ['j-start'],
                heldItem: null,
                hintLevel: {},
                ending: 'none' as const,
                room404Open: false,
                kitchenDrawerOpen: false,
                cabinetSolved: false,
                clockOpened: false,
                beat: null,
                notice: null,
                visitorProgress: 0 as const,
                visitorStage: 'idle' as const,
                visitorClues: [],
                visitorDecisions: [],
              }
            : {}),
          phase: 'playing',
          started: true,
          hasSave: true,
          focus: null,
          phoneStage: resume ? s.phoneStage : 'idle',
          phoneLineIndex: resume ? s.phoneLineIndex : 0,
        })),

      pause: () => set((s) => (s.phase === 'playing' ? { phase: 'paused' } : s)),
      resume: () => set((s) => (s.phase === 'paused' ? { phase: 'playing' } : s)),
      backToMenu: () => set({ phase: 'start', focus: null, activeInteraction: null }),
      setPhase: (p) => set({ phase: p }),

      updateSettings: (partial) => set((s) => ({ settings: { ...s.settings, ...partial } })),
      resetSettings: () => set({ settings: { ...DEFAULT_SETTINGS } }),

      setActiveInteraction: (a) =>
        set((s) => {
          if (s.activeInteraction?.id === a?.id && s.activeInteraction?.label === a?.label) return s;
          return { activeInteraction: a };
        }),

      setFocus: (f) => set({ focus: f }),

      setDoor: (id, open) => set((s) => ({ doors: { ...s.doors, [id]: open } })),

      beginVisitor: () =>
        set((s) =>
          s.visitorProgress < 2 && s.visitorStage === 'idle'
            ? { visitorStage: 'knocking', visitorClues: [] }
            : s,
        ),
      inspectVisitor: () =>
        set((s) =>
          s.visitorStage === 'knocking'
            ? { visitorStage: 'observing', overlay: 'visitor', focus: null }
            : s,
        ),
      revealVisitorClue: (clue) =>
        set((s) =>
          s.visitorStage === 'observing' &&
          Number.isInteger(clue) &&
          clue >= 0 &&
          clue < 3 &&
          !s.visitorClues.includes(clue)
            ? { visitorClues: [...s.visitorClues, clue] }
            : s,
        ),
      resolveVisitor: (decision) =>
        set((s) => {
          if (s.visitorStage !== 'observing' || s.visitorClues.length < 3 || s.visitorProgress >= 2) return s;
          const entryId = `j-visitor-${s.visitorProgress + 1}-${decision}`;
          return {
            visitorProgress: (s.visitorProgress + 1) as VisitorProgress,
            visitorStage: 'idle',
            visitorClues: [],
            visitorDecisions: [...s.visitorDecisions, decision],
            overlay: 'none',
            journal: s.journal.includes(entryId) ? s.journal : [...s.journal, entryId],
          };
        }),

      ringPhone: () => set((s) => (s.phoneStage === 'idle' ? { phoneStage: 'ringing' } : s)),

      answerPhone: () => set({ phoneStage: 'inCall', phoneLineIndex: 0, phase: 'phone', focus: null }),

      declinePhone: () => set({ phoneStage: 'ringing', phoneLineIndex: 0, phase: 'playing' }),

      advancePhoneLine: () =>
        set((s) => {
          const script = CALL_FIRST;
          if (s.phoneLineIndex + 1 >= script.lines.length) {
            const already = s.callLog.some((c) => c.id === script.id);
            const entry: CallLogEntry = {
              id: script.id,
              title: script.title,
              lines: script.lines,
              at: Date.now(),
              answered: true,
            };
            return {
              phoneStage: 'ended',
              callLog: already ? s.callLog : [entry, ...s.callLog],
              journal: s.journal.includes('j-call') ? s.journal : [...s.journal, 'j-call'],
              beat: 'ينقطع الخط. البيت يصير أهدى من قبل.',
            };
          }
          return { phoneLineIndex: s.phoneLineIndex + 1 };
        }),

      hangUp: () =>
        set((s) => {
          const script = CALL_FIRST;
          const already = s.callLog.some((c) => c.id === script.id);
          const partial: CallLogEntry = {
            id: script.id,
            title: script.title,
            lines: script.lines.slice(0, Math.max(1, s.phoneLineIndex + 1)),
            at: Date.now(),
            answered: true,
          };
          return {
            phoneStage: 'ended',
            callLog: already ? s.callLog : [partial, ...s.callLog],
          };
        }),

      closePhone: () =>
        set((s) => ({
          phase: 'playing',
          phoneStage: s.phoneStage === 'ended' ? 'idle' : s.phoneStage === 'incoming' ? 'ringing' : s.phoneStage,
        })),

      saveToSlot: (n, pos) => {
        try {
          const st = get();
          const data = {
            savedAt: Date.now(),
            inventory: st.inventory,
            taken: st.taken,
            doors: st.doors,
            boxOpen: st.boxOpen,
            journal: st.journal,
            hintLevel: st.hintLevel,
            room404Open: st.room404Open,
            kitchenDrawerOpen: st.kitchenDrawerOpen,
            cabinetSolved: st.cabinetSolved,
            ending: st.ending,
            callLog: st.callLog,
            visitorProgress: st.visitorProgress,
            visitorStage: st.visitorStage === 'idle' ? 'idle' : 'knocking',
            visitorClues: st.visitorClues,
            visitorDecisions: st.visitorDecisions,
            savedPosition: pos,
          };
          localStorage.setItem(slotKey(n), JSON.stringify(data));
          return true;
        } catch {
          return false;
        }
      },
      loadSlot: (n) => {
        try {
          const raw = localStorage.getItem(slotKey(n));
          if (!raw) return false;
          const d = JSON.parse(raw) as Record<string, unknown>;
          set({
            inventory: (d.inventory as string[]) ?? [],
            taken: (d.taken as Record<string, boolean>) ?? {},
            doors: (d.doors as Record<string, boolean>) ?? {},
            boxOpen: Boolean(d.boxOpen),
            journal: (d.journal as string[]) ?? ['j-start'],
            hintLevel: (d.hintLevel as Record<string, number>) ?? {},
            room404Open: Boolean(d.room404Open),
            kitchenDrawerOpen: Boolean(d.kitchenDrawerOpen),
            cabinetSolved: Boolean(d.cabinetSolved),
            ending: (d.ending as 'none' | 'leave' | 'stay' | 'silence') ?? 'none',
            callLog: (d.callLog as CallLogEntry[]) ?? [],
            visitorProgress: d.visitorProgress === 1 || d.visitorProgress === 2 ? d.visitorProgress : 0,
            visitorStage: d.visitorStage === 'knocking' ? 'knocking' : 'idle',
            visitorClues: Array.isArray(d.visitorClues) ? d.visitorClues.filter((clue) => clue === 0 || clue === 1 || clue === 2) : [],
            visitorDecisions: Array.isArray(d.visitorDecisions)
              ? d.visitorDecisions.filter((decision): decision is VisitorDecision => decision === 'answer' || decision === 'refuse')
              : [],
            savedPosition: (d.savedPosition as SavedPosition) ?? null,
            hasSave: true,
          });
          return true;
        } catch {
          return false;
        }
      },
      deleteSlot: (n) => {
        try {
          localStorage.removeItem(slotKey(n));
        } catch {
          /* ignore */
        }
      },
      slotInfo: (n) => {
        try {
          const raw = localStorage.getItem(slotKey(n));
          if (!raw) return { n, exists: false, savedAt: null, ending: 'none', items: 0 };
          const d = JSON.parse(raw) as Record<string, unknown>;
          return {
            n,
            exists: true,
            savedAt: (d.savedAt as number) ?? null,
            ending: (d.ending as string) ?? 'none',
            items: Array.isArray(d.inventory) ? (d.inventory as string[]).length : 0,
          };
        } catch {
          return { n, exists: false, savedAt: null, ending: 'none', items: 0 };
        }
      },
      pushBeat: (text) => set({ beat: text }),
      clearBeat: () => set({ beat: null }),
      pushNotice: (text) => set({ notice: { text, at: Date.now() } }),
      clearNotice: () => set({ notice: null }),
      setSavedPosition: (p) => set({ savedPosition: p }),
      dismissRotateHint: () => set({ rotateHintDismissed: true }),

      openInspect: (itemId, mode) => set({ overlay: 'inspect', inspect: { itemId, mode }, focus: null }),
      closeInspect: () => set({ overlay: 'none', inspect: null }),
      takeItem: (itemId) =>
        set((s) => {
          const map: Record<string, string> = {
            'paper-note': 'j-paper',
            'photo-family': 'j-photo',
            'watch-broken': 'j-watch',
            'key-small': 'j-clock-puzzle',
            'letter-seven': 'j-letter7',
          };
          const j = map[itemId];
          return {
            overlay: 'none' as const,
            inspect: null,
            inventory: s.inventory.includes(itemId) ? s.inventory : [...s.inventory, itemId],
            taken: { ...s.taken, [itemId]: true },
            journal: j && !s.journal.includes(j) ? [...s.journal, j] : s.journal,
          };
        }),
      openInventory: () => set({ overlay: 'inventory', focus: null }),
      closeInventory: () => set({ overlay: 'none' }),
      openLock: () => set({ overlay: 'lock', focus: null, lastCodeResult: null }),
      closeLock: () => set({ overlay: 'none', lastCodeResult: null }),
      hasItem: (itemId) => get().inventory.includes(itemId),
      closeOverlay: () =>
        set((s) => ({
          overlay: 'none',
          inspect: null,
          lastCodeResult: null,
          visitorStage: s.visitorStage === 'observing' ? 'knocking' : s.visitorStage,
        })),
      tryBoxCode: (code) => {
        const state = get();
        if (!state.inventory.includes('key-small')) {
          set({ lastCodeResult: 'no-key' });
          return 'no-key';
        }
        if (code !== '307') {
          set({ lastCodeResult: 'wrong' });
          return 'wrong';
        }
        set((s) => ({
          boxOpen: true,
          lastCodeResult: 'ok',
          inventory: s.inventory.includes('letter-seven') ? s.inventory : [...s.inventory, 'letter-seven'],
          taken: { ...s.taken, 'letter-seven': true },
        }));
        return 'ok';
      },
    }),
    {
      name: 'room404.save.v1',
      version: 1,
      partialize: (s) => ({
        settings: s.settings,
        callLog: s.callLog,
        doors: s.doors,
        hasSave: s.hasSave,
        savedPosition: s.savedPosition,
        rotateHintDismissed: s.rotateHintDismissed,
        inventory: s.inventory,
        taken: s.taken,
        boxOpen: s.boxOpen,
        journal: s.journal,
        hintLevel: s.hintLevel,
        room404Open: s.room404Open,
        kitchenDrawerOpen: s.kitchenDrawerOpen,
        cabinetSolved: s.cabinetSolved,
        clockOpened: s.clockOpened,
        ending: s.ending,
        visitorProgress: s.visitorProgress,
        visitorStage: s.visitorStage === 'idle' ? 'idle' : 'knocking',
        visitorClues: s.visitorClues,
        visitorDecisions: s.visitorDecisions,
      }),
    },
  ),
);

/** قراءة آمنة خارج React (تُستخدم داخل حلقة الرسم) */
export const gameState = () => useGameStore.getState();
