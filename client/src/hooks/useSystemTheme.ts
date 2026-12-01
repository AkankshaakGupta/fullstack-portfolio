
import { useSyncExternalStore } from 'react';

import type { Theme } from '../components/context/themeContext';

const MEDIA_QUERY =
  '(prefers-color-scheme: dark)';

function subscribe(
  onStoreChange: () => void
): () => void {
  const mediaQuery =
    window.matchMedia(MEDIA_QUERY);

  mediaQuery.addEventListener(
    'change',
    onStoreChange
  );

  return () => {
    mediaQuery.removeEventListener(
      'change',
      onStoreChange
    );
  };
}

function getSnapshot(): Theme {
  return window.matchMedia(MEDIA_QUERY).matches
    ? 'dark'
    : 'light';
}

export function useSystemTheme(): Theme {
  return useSyncExternalStore(
    subscribe,
    getSnapshot
  );
}
