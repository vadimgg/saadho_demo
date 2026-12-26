import { useLayoutEffect, useRef } from 'react';
import { UnfoldMotion } from './unfoldSheet.js';

/** One motion controller per mounted dialog, with callbacks from the latest render. */
export function useUnfoldSheet(parts, controllerRef, config) {
  const latest = useRef(config);
  useLayoutEffect(() => {
    latest.current = config;
  });

  useLayoutEffect(() => {
    const { bare, wide } = latest.current;
    const controller = new UnfoldMotion(
      Object.fromEntries(Object.entries(parts).map(([key, ref]) => [key, ref.current])),
      {
        bare,
        wide,
        travel: (anchor) => latest.current.travel?.(anchor) ?? [],
        swapWords: () => latest.current.swapWords?.(),
        onStateChange: (state) => latest.current.onStateChange?.(state),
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
