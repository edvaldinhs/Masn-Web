import { useEffect, useState } from 'react';

function getMatchMedia(query: string): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  try {
    return window.matchMedia(query);
  } catch {
    return null;
  }
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => getMatchMedia(query)?.matches ?? false);

  useEffect(() => {
    const media = getMatchMedia(query);
    if (!media) return;
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}
