import React, { createContext, useContext, useEffect, useState } from 'react';

export type VisualWorld = 'daylight' | 'hearthlight';

interface ThemeContextValue {
  world: VisualWorld;
  toggleWorld: () => void;
  setWorld: (world: VisualWorld) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = 'common_unity_visual_world';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [world, setWorldState] = useState<VisualWorld>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'daylight' || saved === 'hearthlight') return saved;
    } catch {
      // Ignore storage access restrictions
    }
    return 'hearthlight';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (world === 'hearthlight') {
      root.classList.add('hearthlight');
    } else {
      root.classList.remove('hearthlight');
    }
    try {
      localStorage.setItem(STORAGE_KEY, world);
    } catch {
      // Ignore storage access restrictions
    }
  }, [world]);

  const setWorld = (next: VisualWorld) => setWorldState(next);
  const toggleWorld = () =>
    setWorldState((prev) => (prev === 'daylight' ? 'hearthlight' : 'daylight'));

  return (
    <ThemeContext.Provider value={{ world, toggleWorld, setWorld }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useVisualWorld() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useVisualWorld must be used inside ThemeProvider');
  }
  return ctx;
}
