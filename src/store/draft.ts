import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { NATAL_CENTER } from '../lib/geo';
import type { PlaceInput } from '../types/api';

export interface LocalContribution {
  id: string;
  name: string;
  createdAt: string;
  status: string;
  placeId?: string;
}

export function createEmptyDraft(): Partial<PlaceInput> {
  return {
    name: '',
    category: 'outro',
    description: '',
    address: { city: 'Natal', state: 'RN' },
    location: { lat: NATAL_CENTER[0], lng: NATAL_CENTER[1] },
    contact: {},
    openingHours: [],
    criteria: [],
  };
}

interface DraftState {
  draft: Partial<PlaceInput> | null;
  step: number;
  editingId?: string;
  submissions: LocalContribution[];
  initDraft: (initial?: Partial<PlaceInput>, editingId?: string) => void;
  patchDraft: (patch: Partial<PlaceInput>) => void;
  setStep: (step: number) => void;
  setEditingId: (editingId?: string) => void;
  clearDraft: () => void;
  recordSubmission: (submission: LocalContribution) => void;
}

export const useDraftStore = create<DraftState>()(
  persist(
    (set) => ({
      draft: null,
      step: 0,
      editingId: undefined,
      submissions: [],
      initDraft: (initial, editingId) =>
        set((state) => ({
          draft: initial
            ? { ...(state.draft ?? createEmptyDraft()), ...initial }
            : (state.draft ?? createEmptyDraft()),
          editingId: editingId ?? state.editingId,
        })),
      patchDraft: (patch) =>
        set((state) => ({ draft: { ...(state.draft ?? createEmptyDraft()), ...patch } })),
      setStep: (step) => set({ step: Math.max(0, Math.min(3, step)) }),
      setEditingId: (editingId) => set({ editingId }),
      clearDraft: () => set({ draft: null, step: 0, editingId: undefined }),
      recordSubmission: (submission) =>
        set((state) => ({ submissions: [submission, ...state.submissions].slice(0, 50) })),
    }),
    {
      name: 'masn-contribution-draft',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        draft: state.draft,
        step: state.step,
        editingId: state.editingId,
        submissions: state.submissions,
      }),
    },
  ),
);
