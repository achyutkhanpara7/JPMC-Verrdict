import { useEffect, useRef, useState } from 'react';

/**
 * Track an element's rendered height (via ResizeObserver) so a following
 * sticky element can pin flush beneath it. Returns [ref, height].
 */
export function useMeasuredHeight<T extends HTMLElement>(fallback = 58) {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setHeight(el.offsetHeight);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, height] as const;
}
