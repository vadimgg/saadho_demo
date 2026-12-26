import { useLayoutEffect, useRef } from 'react';
import { UnfoldMotion } from './unfoldSheet.js';

/** One motion controller per mounted dialog, with callbacks from the latest render. */
export function useUnfoldSheet(parts, controllerRef, config) {
  const latest = useRef(config);
  useLayoutEffect(() => {
    latest.current = config;
  });

  useLayoutEffect(() => {
    const { bare } = latest.current;
    const controller = new UnfoldMotion(
      Object.fromEntries(Object.entries(parts).map(([key, ref]) => [key, ref.current])),
      {
        bare,
        travel: (anchor) => latest.current.travel?.(anchor) ?? [],
        swapWords: () => latest.current.swapWords?.(),
        onVisibilityChange: (anchor) => latest.current.onVisibilityChange?.(anchor),
        onWidth: () => latest.current.onWidth?.(),
        onClosed: () => latest.current.onClosed?.(),
      },
    );
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [parts, controllerRef]);
}
