"use client";

import { useCallback } from "react";
import { useLocalStorage, useDebounce } from ".";

export function useScrollPosition(key: string) {
  const [savedPosition, setSavedPosition] = useLocalStorage<number>(key, 0);

  const setSavedPositionDebounced = useDebounce(setSavedPosition, 200);

  const saveScrollPosition = useCallback(
    (element: HTMLElement) => {
      setSavedPositionDebounced(element.scrollTop);
    },
    [setSavedPositionDebounced]
  );

  const restoreScrollPosition = useCallback(
    (element: HTMLElement) => {
      if (savedPosition !== undefined && element) {
        element.scrollTop = savedPosition;
      }
    },
    [savedPosition]
  );

  const clearScrollPosition = useCallback(() => {
    setSavedPosition(0);
  }, [setSavedPosition]);

  return {
    saveScrollPosition,
    restoreScrollPosition,
    clearScrollPosition,
  };
}
