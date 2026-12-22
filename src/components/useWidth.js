// Lebar tempat sebuah komponen, bukan lebar layar: menu samping bisa dibuka dan ditutup.
// const [ref, width] = useWidth(); width 0 berarti belum terukur.
import { useLayoutEffect, useState } from 'react';

export default function useWidth() {
  const [el, ref] = useState(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!el) return undefined;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [ref, width];
}
