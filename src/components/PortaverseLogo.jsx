// Logo "p" Portaverse: batang biru tua dan lingkaran biru muda, digambar ulang
// sebagai SVG dari logo resmi supaya tajam di semua ukuran. `size` = tinggi logo.
import { useId } from 'react';

const DARK = '#2E6CAE';
const LIGHT = '#5FB4DD';
const STEM = '21,30 27.5,26 35,30 35,107 21,101';

export default function PortaverseLogo({ size = 36, style }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={(size * 66) / 85} height={size} viewBox="19 24 66 85" role="img" aria-label="Portaverse" style={{ flexShrink: 0, display: 'block', ...style }}>
      <defs>
        {/* Batang tetap biru tua di atas dan di dalam lingkaran; di bawahnya biru muda. */}
        <clipPath id={`${id}-stem`}>
          <rect x="0" y="0" width="100" height="61" />
          <circle cx="52.5" cy="61" r="30.5" />
        </clipPath>
        <clipPath id={`${id}-low`}>
          <rect x="0" y="61" width="100" height="50" />
        </clipPath>
        <linearGradient id={`${id}-fade`} gradientUnits="userSpaceOnUse" x1="36" y1="0" x2="58" y2="0">
          <stop offset="0" stopColor={DARK} />
          <stop offset="1" stopColor={LIGHT} />
        </linearGradient>
      </defs>
      <polygon points={STEM} fill={LIGHT} />
      <circle cx="52.5" cy="61" r="23.5" fill="none" stroke={LIGHT} strokeWidth="14" />
      <polygon points={STEM} fill={DARK} clipPath={`url(#${id}-stem)`} />
      <circle cx="52.5" cy="61" r="23.5" fill="none" stroke={`url(#${id}-fade)`} strokeWidth="14" clipPath={`url(#${id}-low)`} />
    </svg>
  );
}
