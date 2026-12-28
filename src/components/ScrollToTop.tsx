import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  const { scrollToTop, scrollToTarget } = useTheme();

  useEffect(() => {
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    if (hash) {
      const id = hash.replace('#', '');
      const attemptScroll = (attempts = 0) => {
        const el = document.getElementById(id);
        if (el) {
          scrollToTarget(el, -80);
        } else if (attempts < 8) {
          setTimeout(() => attemptScroll(attempts + 1), 60);
        }
      };
      attemptScroll();
      return;
    }

    scrollToTop(true);
  }, [pathname, hash, scrollToTop, scrollToTarget]);

  return null;
};
