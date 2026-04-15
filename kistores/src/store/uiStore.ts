// src/store/uiStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language } from '@/types';

interface UIState {
  language: Language;
  toggleLanguage: () => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      language: 'en',
      toggleLanguage: () =>
        set({ language: get().language === 'en' ? 'hi' : 'en' }),
      isCartOpen: false,
      setCartOpen: (open) => set({ isCartOpen: open }),
    }),
    {
      name: 'kistores-ui',
      partialize: (state) => ({ language: state.language }),
    }
  )
);
