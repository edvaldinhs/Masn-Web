import { create } from 'zustand';
import type { Category, Overall } from '../types/api';
import type { LatLng } from '../lib/geo';

interface UiState {
  category: Category | 'all';
  status: Overall | 'all';
  q: string;
  mapClick: LatLng | null;
  listOpen: boolean;
  announcement: string;
  setCategory: (category: Category | 'all') => void;
  setStatus: (status: Overall | 'all') => void;
  setQ: (q: string) => void;
  resetFilters: () => void;
  setMapClick: (point: LatLng | null) => void;
  setListOpen: (open: boolean) => void;
  announce: (message: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  category: 'all',
  status: 'all',
  q: '',
  mapClick: null,
  listOpen: false,
  announcement: '',
  setCategory: (category) => set({ category }),
  setStatus: (status) => set({ status }),
  setQ: (q) => set({ q }),
  resetFilters: () => set({ category: 'all', status: 'all', q: '' }),
  setMapClick: (mapClick) => set({ mapClick }),
  setListOpen: (listOpen) => set({ listOpen }),
  announce: (announcement) => set({ announcement }),
}));
