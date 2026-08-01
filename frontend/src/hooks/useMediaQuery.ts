import { useState, useEffect } from 'react';

/**
 * Returns true if the media query matches.
 * Useful for conditionally rendering the 3D hero on mobile.
 *
 * @example
 * const isDesktop = useMediaQuery('(min-width: 768px)');
 */
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
};
