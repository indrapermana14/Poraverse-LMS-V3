// Ilustrasi Beranda Portaverse (catatan user 2026-12-15): gambar kartu modul dan
// gambar banner per jenis. Digambar sebagai SVG supaya tajam di semua ukuran,
// mengikuti warna modul, dan tanpa library tambahan.

// ---------- Kartu modul (viewBox 64 × 64) ----------
const SUN = '#FDB022';
const INK = '#101828';

// Gaya ikon modul (catatan user 2026-12-17): dua warna biru Portaverse, tanpa ubin
// berwarna. c = biru tua, t = biru muda.
export const DEEP = '#0F6CBD';
const SOFT = '#A9CCEB';

// Bintang lima sudut berpusat di (cx, cy).
const star = (cx, cy, R, r) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const d = i % 2 ? r : R;
    return `${i ? 'L' : 'M'}${(cx + d * Math.cos(a)).toFixed(2)} ${(cy + d * Math.sin(a)).toFixed(2)}`;
  }).join('') + 'z';

function Lms({ c, t }) {
  return (
    <>
      <path d="M17 30v13c0 5 7 9 15 9s15-4 15-9V30l-15 7z" fill={t} />
      <path d="M32 11 5 23l27 12 27-12z" fill={c} />
      <path d="M14 27c-3 1-4 3-4 6v9" fill="none" stroke={c} strokeWidth="3.5" strokeLinecap="round" />
    </>
  );
}

function Kms({ c, t }) {
  return (
    <>
      <path d="M7 17c8-2 16-1 23 3v32c-7-4-15-5-23-3z" fill={t} />
      <path d="M34 20c7-4 15-5 23-3v32c-8-2-16-1-23 3z" fill={c} />
      <path d="M13 28l11 2M13 37l11 2" stroke={c} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M40 37l11-2M40 45l11-2" stroke={t} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M43 10h9v18l-4.5-3.5L43 28z" fill={c} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    </>
  );
}

function Tms({ c, t }) {
  return (
    <>
      <circle cx="23" cy="22" r="10" fill={c} />
      <ellipse cx="23" cy="47" rx="15" ry="8.5" fill={t} />
      <path d={star(47, 21, 10, 4.4)} fill={c} strokeLinejoin="round" />
    </>
  );
}

function Pms({ c, t }) {
  return (
    <>
      <rect x="7" y="7" width="50" height="50" rx="13" fill={t} />
      <path d="M17 41l9-9 7 6 13-13" fill="none" stroke={c} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M38 25h9v9" fill="none" stroke={c} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

function Ims({ c, t }) {
  return (
    <>
      <path d="M32 5C21 5 13 13 13 23c0 7 4 12 8 15 2 2 3 4 3 7h16c0-3 1-5 3-7 4-3 8-8 8-15 0-10-8-18-19-18z" fill={t} />
      <path d="M35 13 25 28h7l-3 11 11-16h-7z" fill={c} />
      <rect x="25" y="50" width="14" height="5" rx="2.5" fill={c} />
    </>
  );
}

// Budaya: dua tangan menjaga tiga orang (kebersamaan dan saling peduli), hati
// kecil sebagai nilai bersama.
function CmsHand({ c, t }) {
  return (
    <>
      <path d="M16 52C10 47 6 42 6 36V25a3 3 0 0 1 6 0v9c0 2 1 3 2 3 4-1 8 1 11 4l5 5c1 1 1 3 1 6z" fill={t} />
      <path d="M15 40.5 20 45" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".85" />
      <rect x="14" y="52" width="17" height="6" rx="2" fill={c} />
    </>
  );
}

function Cms({ c, t }) {
  return (
    <>
      <circle cx="19.5" cy="27" r="4.2" fill={c} opacity=".5" />
      <path d="M12.5 42c0-5 3.1-8 7-8s7 3 7 8z" fill={c} opacity=".5" />
      <circle cx="44.5" cy="27" r="4.2" fill={c} opacity=".5" />
      <path d="M37.5 42c0-5 3.1-8 7-8s7 3 7 8z" fill={c} opacity=".5" />
      <circle cx="32" cy="22.5" r="5.5" fill={c} />
      <path d="M23 41c0-6 4-10.5 9-10.5s9 4.5 9 10.5z" fill={c} />
      <path d="M32 14s-5.2-3.1-5.2-6.4c0-1.6 1.2-2.8 2.7-2.8 1.1 0 1.9.5 2.5 1.4.6-.9 1.4-1.4 2.5-1.4 1.5 0 2.7 1.2 2.7 2.8 0 3.3-5.2 6.4-5.2 6.4z" fill={c} />
      <CmsHand c={c} t={t} />
      <g transform="matrix(-1 0 0 1 64 0)">
        <CmsHand c={c} t={t} />
      </g>
    </>
  );
}

function Em({ c, t }) {
  return (
    <>
      <rect x="5" y="11" width="54" height="42" rx="11" fill={t} />
      <circle cx="21" cy="26" r="6.5" fill={c} />
      <path d="M10 44c0-6 5-9.5 11-9.5S32 38 32 44z" fill={c} />
      <rect x="37" y="23" width="14" height="4.2" rx="2.1" fill={c} />
      <rect x="37" y="30.5" width="14" height="4.2" rx="2.1" fill={c} />
      <rect x="37" y="38" width="10" height="4.2" rx="2.1" fill={c} />
    </>
  );
}

const MODULE_ART = { lms: Lms, kms: Kms, tms: Tms, pms: Pms, ims: Ims, cms: Cms, em: Em };

export function ModuleArt({ m, size = 44 }) {
  const Art = MODULE_ART[m.key];
  if (!Art) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false">
      <Art c={DEEP} t={SOFT} />
    </svg>
  );
}

// ---------- Banner per jenis (viewBox 220 × 180, di atas latar gelap) ----------
const W = '#fff';

function EventArt({ a }) {
  return (
    <>
      <circle cx="150" cy="70" r="58" fill={W} opacity=".08" />
      <rect x="58" y="44" width="112" height="98" rx="16" fill={W} />
      <rect x="58" y="44" width="112" height="30" rx="16" fill={a} />
      <rect x="58" y="62" width="112" height="12" fill={a} />
      <rect x="80" y="34" width="8" height="22" rx="4" fill={INK} />
      <rect x="140" y="34" width="8" height="22" rx="4" fill={INK} />
      {[0, 1, 2, 3].map((col) =>
        [0, 1, 2].map((row) => <rect key={`${col}-${row}`} x={72 + col * 24} y={84 + row * 18} width="14" height="10" rx="3" fill={col === 2 && row === 1 ? SUN : '#D0D5DD'} />),
      )}
      <path d="m182 30 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill={SUN} />
      <circle cx="40" cy="58" r="6" fill={a} opacity=".9" />
      <circle cx="196" cy="128" r="9" fill={W} opacity=".25" />
    </>
  );
}

function LombaArt({ a }) {
  return (
    <>
      <circle cx="112" cy="84" r="64" fill={W} opacity=".08" />
      <path d="M78 36h68v26c0 22-15 38-34 38s-34-16-34-38z" fill={SUN} />
      <path d="M78 44H58c0 18 9 28 24 30M146 44h20c0 18-9 28-24 30" fill="none" stroke={SUN} strokeWidth="8" strokeLinecap="round" />
      <path d="M90 46c0 18 6 30 16 36" stroke={W} strokeWidth="5" strokeLinecap="round" opacity=".55" />
      <rect x="104" y="98" width="16" height="18" fill="#F79009" />
      <rect x="84" y="114" width="56" height="16" rx="5" fill={W} />
      <rect x="76" y="128" width="72" height="14" rx="5" fill={a} />
      <path d="m112 52 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill={W} />
      <rect x="40" y="30" width="8" height="8" rx="2" fill={a} transform="rotate(20 44 34)" />
      <rect x="176" y="58" width="8" height="8" rx="2" fill={W} opacity=".7" transform="rotate(-25 180 62)" />
      <circle cx="184" cy="30" r="5" fill={a} />
      <circle cx="36" cy="104" r="4" fill={W} opacity=".7" />
      <circle cx="192" cy="118" r="7" fill={SUN} opacity=".8" />
    </>
  );
}

function JobArt({ a }) {
  return (
    <>
      <circle cx="120" cy="86" r="62" fill={W} opacity=".08" />
      <rect x="54" y="62" width="112" height="78" rx="14" fill={W} />
      <path d="M92 62v-10a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v10" fill="none" stroke={W} strokeWidth="8" />
      <rect x="54" y="62" width="112" height="30" rx="14" fill={a} />
      <rect x="102" y="84" width="16" height="16" rx="4" fill={INK} />
      <path d="M140 46 170 18" stroke={SUN} strokeWidth="7" strokeLinecap="round" />
      <path d="m158 16 16-4-4 16z" fill={SUN} />
      <circle cx="44" cy="44" r="14" fill={a} />
      <circle cx="44" cy="40" r="5" fill={W} />
      <path d="M35 53c1-5 5-7 9-7s8 2 9 7" fill={W} />
      <circle cx="190" cy="120" r="6" fill={W} opacity=".35" />
    </>
  );
}

function InfoArt({ a }) {
  return (
    <>
      <circle cx="104" cy="88" r="62" fill={W} opacity=".08" />
      <path d="M56 74h22l58-32v92l-58-32H56a10 10 0 0 1-10-10v-8a10 10 0 0 1 10-10z" fill={W} />
      <path d="M136 42v92" stroke={a} strokeWidth="10" strokeLinecap="round" />
      <path d="M66 102h16l8 30a6 6 0 0 1-6 7h-6a6 6 0 0 1-6-5z" fill={a} />
      <path d="M156 70c8 6 8 30 0 36M170 58c16 12 16 48 0 60" fill="none" stroke={SUN} strokeWidth="6" strokeLinecap="round" />
      <circle cx="40" cy="40" r="6" fill={a} />
      <circle cx="194" cy="36" r="4" fill={W} opacity=".7" />
    </>
  );
}

const BANNER_ART = { EVENT: EventArt, LOMBA: LombaArt, JOB: JobArt, INFO: InfoArt };

export function BannerArt({ kind, accent, size = 220 }) {
  const Art = BANNER_ART[kind] || EventArt;
  return (
    <svg width={size} height={(size * 180) / 220} viewBox="0 0 220 180" aria-hidden focusable="false">
      <Art a={accent} />
    </svg>
  );
}
