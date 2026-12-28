import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import Lenis from 'lenis';
import { startStudioSound, stopStudioSound } from '../lib/studioAudio';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  motionPaused: boolean;
  setMotionPaused: (paused: boolean) => void;
  toggleMotionPaused: () => void;
  scrollToTop: (immediate?: boolean) => void;
  scrollToTarget: (selectorOrEl: string | HTMLElement, offset?: number) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'pps_theme_v2';
const MOTION_STORAGE_KEY = 'pps_motion_paused';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default to Studio Dark OLED experience
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage errors
    }
    return 'dark';
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  const [motionPaused, setMotionPausedState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(MOTION_STORAGE_KEY);
      if (saved === 'true') return true;
      if (saved === 'false') return false;
      return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    const meta = document.getElementById('meta-theme-color');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#09090B' : '#FAF9F6');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('motion-paused', motionPaused);
    try {
      localStorage.setItem(MOTION_STORAGE_KEY, String(motionPaused));
    } catch {
      // ignore
    }
  }, [motionPaused]);

  // Single unified rAF loop driving Lenis smooth scroll
  useEffect(() => {
    if (typeof window === 'undefined' || motionPaused) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      autoRaf: false,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [motionPaused]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        startStudioSound();
      } else {
        stopStudioSound();
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      stopStudioSound();
    };
  }, []);

  const setMotionPaused = useCallback((paused: boolean) => {
    setMotionPausedState(paused);
  }, []);

  const toggleMotionPaused = useCallback(() => {
    setMotionPausedState((prev) => !prev);
  }, []);

  const scrollToTop = useCallback((immediate = true) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate });
    }
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: immediate ? ('instant' as ScrollBehavior) : 'smooth',
    });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const scrollToTarget = useCallback(
    (selectorOrEl: string | HTMLElement, offset = -76) => {
      const target =
        typeof selectorOrEl === 'string'
          ? (document.querySelector(selectorOrEl) as HTMLElement | null)
          : selectorOrEl;
      if (!target) return;

      if (lenisRef.current && !motionPaused) {
        lenisRef.current.scrollTo(target, { offset });
      } else {
        const y = target.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top: Math.max(0, y), behavior: motionPaused ? 'auto' : 'smooth' });
      }
    },
    [motionPaused]
  );

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        soundEnabled,
        toggleSound,
        motionPaused,
        setMotionPaused,
        toggleMotionPaused,
        scrollToTop,
        scrollToTarget,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};
