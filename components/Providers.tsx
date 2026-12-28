'use client';
import { useEffect } from 'react';
import { useUIStore, ThemeMode } from '../store/uiStore';
import { Lang } from '../types';

/**
 * Providers — runs once on client after hydration.
 * Restores persisted lang and theme from localStorage WITHOUT causing hydration mismatch.
 */
export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    try {
      const saved = localStorage.getItem('vastu_lang') as Lang | null;
      if (saved && (saved === 'en' || saved === 'hi')) {
        useUIStore.getState().setLang(saved);
      }
      const savedTheme = localStorage.getItem('vastu_theme') as ThemeMode | null;
      if (savedTheme === 'dark' || savedTheme === 'light') {
        useUIStore.getState().setTheme(savedTheme);
      } else if (document.documentElement.classList.contains('dark')) {
        useUIStore.getState().setTheme('dark');
      }
    } catch {}
  }, []);

  return <>{children}</>;
}
