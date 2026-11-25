import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Gulir ke bagian yang disebut di tautan (#id) setelah datanya siap.
export default function useHashScroll(ready) {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!ready || !hash) return undefined;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 200);
    return () => clearTimeout(t);
  }, [ready, hash, key]);
}
