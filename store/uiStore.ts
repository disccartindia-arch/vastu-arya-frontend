import { create } from 'zustand';
import { Lang } from '../types';

export type ThemeMode = 'light' | 'dark';

interface UIStore {
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  showAppointmentPopup: boolean;
  setShowAppointmentPopup: (show: boolean) => void;
  showCartDrawer: boolean;
  setShowCartDrawer: (show: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

function applyThemeToDom(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.setAttribute('data-theme', theme);
}

export const useUIStore = create<UIStore>((set, get) => ({
  // Always start with 'en' / 'light' on server — avoids hydration mismatch.
  // Restored from localStorage in a useEffect in Providers.
  lang: 'en',
  setLang: (lang) => {
    set({ lang });
    if (typeof window !== 'undefined') {
      localStorage.setItem('vastu_lang', lang);
    }
  },
  theme: 'light',
  setTheme: (theme) => {
    set({ theme });
    applyThemeToDom(theme);
    if (typeof window !== 'undefined') {
      try { localStorage.setItem('vastu_theme', theme); } catch {}
    }
  },
  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
  showAppointmentPopup: false,
  setShowAppointmentPopup: (show) => set({ showAppointmentPopup: show }),
  showCartDrawer: false,
  setShowCartDrawer: (show) => set({ showCartDrawer: show }),
  mobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
}));
