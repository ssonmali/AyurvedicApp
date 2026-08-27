import {useEffect, useState} from 'react';

/**
 * Search inputs feed filters that key React Query caches. Debouncing at the
 * value level (not the handler) keeps typing at 60fps while collapsing a burst
 * of keystrokes into one cache entry and one request.
 */
export const useDebouncedValue = <T>(value: T, delayMs = 250): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
};
