// Ilustrasi Beranda Portaverse (catatan user 2026-12-15): gambar kartu modul dan
// gambar banner per jenis. Digambar sebagai SVG supaya tajam di semua ukuran,
// mengikuti warna modul, dan tanpa library tambahan.

// ---------- Kartu modul (viewBox 64 × 64) ----------
// c = warna utama modul, t = warna muda modul. Aksen kuning dipakai bersama.
const SUN = '#FDB022';
const INK = '#101828';

function Lms({ c, t }) {
  return (
    <>
      <path d="M8 40c8-3 16-3 24 1 8-4 16-4 24-1v14c-8-3-16-3-24 1-8-4-16-4-24-1z" fill={t} />
      <path d="M8 40c8-3 16-3 24 1v14c-8-4-16-4-24-1z" fill={c} opacity=".85" />
      <path d="M32 41c8-4 16-4 24-1v14c-8-3-16-3-24 1z" fill={c} />
      <path d="M32 41v14" stroke="#fff" strokeWidth="1.5" opacity=".7" />
      <path d="M32 10 6 21l26 11 26-11z" fill={INK} />
      <path d="M17 26v8c0 3 7 6 15 6s15-3 15-6v-8l-15 6z" fill={INK} opacity=".88" />
      <path d="M54 22v11" stroke={SUN} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="54" cy="35" r="3" fill={SUN} />
    </>
  );
}

function Kms({ c, t }) {
  return (
    <>
      <rect x="6" y="14" width="34" height="26" rx="8" fill={c} />
      <path d="M14 40v9l9-9z" fill={c} />
      <rect x="13" y="22" width="20" height="3" rx="1.5" fill="#fff" />
      <rect x="13" y="29" width="13" height="3" rx="1.5" fill="#fff" opacity=".75" />
      <rect x="26" y="26" width="32" height="24" rx="8" fill={t} stroke={c} strokeWidth="2" />
      <path d="M50 50v8l-8-8z" fill={t} stroke={c} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="35" cy="38" r="2.6" fill={c} />
      <circle cx="42" cy="38" r="2.6" fill={c} />
      <circle cx="49" cy="38" r="2.6" fill={SUN} />
    </>
  );
}

function Tms({ c, t }) {
  return (
    <>
      <path d="M6 54h14V44h12V34h12V24h14v30z" fill={t} />
      <path d="M6 54h14V44h12V34h12V24h14" fill="none" stroke={c} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="26" cy="17" r="7" fill={c} />
      <path d="M14 38c0-7 5-12 12-12s12 5 12 12z" fill={c} />
      <path d="m51 6 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill={SUN} />
    </>
  );
}

function Pms({ c, t }) {
  return (
    <>
      <circle cx="28" cy="34" r="22" fill={t} />
      <circle cx="28" cy="34" r="15" fill="#fff" stroke={c} strokeWidth="3" />
      <circle cx="28" cy="34" r="8" fill={c} />
      <circle cx="28" cy="34" r="3" fill="#fff" />
      <path d="M28 34 52 10" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="m46 8 8-2-2 8-5 1z" fill={SUN} />
      <rect x="46" y="40" width="5" height="16" rx="2" fill={c} opacity=".55" />
      <rect x="54" y="32" width="5" height="24" rx="2" fill={c} />
    </>
  );
}

function Ims({ c, t }) {
  return (
    <>
      <path d="M32 6v5M12 14l4 4M52 14l-4 4M6 32h5M53 32h5" stroke={SUN} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 14c-10 0-17 7-17 16 0 6 3 10 7 13 2 2 3 4 3 6h14c0-2 1-4 3-6 4-3 7-7 7-13 0-9-7-16-17-16z" fill={c} />
      <path d="M25 22c-3 2-4 5-4 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
      <rect x="24" y="50" width="16" height="5" rx="2" fill={INK} opacity=".85" />
      <rect x="26" y="56" width="12" height="4" rx="2" fill={INK} opacity=".6" />
      <circle cx="32" cy="32" r="5" fill={t} />
    </>
  );
}

// Budaya: dua tangan menjaga tiga orang (kebersamaan dan saling peduli), hati
// kecil sebagai nilai bersama.
function CmsHand({ c }) {
  return (
    <>
      <path d="M16 52C10 47 6 42 6 36V25a3 3 0 0 1 6 0v9c0 2 1 3 2 3 4-1 8 1 11 4l5 5c1 1 1 3 1 6z" fill={c} />
      <path d="M15 40.5 20 45" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".75" />
      <rect x="14" y="52" width="17" height="6" rx="2" fill={INK} opacity=".88" />
    </>
  );
}

function Cms({ c }) {
  return (
    <>
      <circle cx="19.5" cy="27" r="4.2" fill={c} opacity=".45" />
      <path d="M12.5 42c0-5 3.1-8 7-8s7 3 7 8z" fill={c} opacity=".45" />
      <circle cx="44.5" cy="27" r="4.2" fill={c} opacity=".45" />
      <path d="M37.5 42c0-5 3.1-8 7-8s7 3 7 8z" fill={c} opacity=".45" />
      <circle cx="32" cy="22.5" r="5.5" fill={INK} />
      <path d="M23 41c0-6 4-10.5 9-10.5s9 4.5 9 10.5z" fill={INK} />
      <path d="M32 14s-5.2-3.1-5.2-6.4c0-1.6 1.2-2.8 2.7-2.8 1.1 0 1.9.5 2.5 1.4.6-.9 1.4-1.4 2.5-1.4 1.5 0 2.7 1.2 2.7 2.8 0 3.3-5.2 6.4-5.2 6.4z" fill={SUN} />
      <CmsHand c={c} />
      <g transform="matrix(-1 0 0 1 64 0)">
        <CmsHand c={c} />
      </g>
    </>
  );
}

function Em({ c, t }) {
  return (
    <>
      <rect x="6" y="12" width="44" height="40" rx="8" fill={t} stroke={c} strokeWidth="2.5" />
      <rect x="20" y="8" width="16" height="8" rx="3" fill={c} />
      <circle cx="20" cy="28" r="6" fill={c} />
      <path d="M11 44c0-5 4-8 9-8s9 3 9 8z" fill={c} />
      <rect x="32" y="25" width="12" height="3" rx="1.5" fill={c} />
      <rect x="32" y="32" width="9" height="3" rx="1.5" fill={c} opacity=".6" />
      <circle cx="50" cy="48" r="10" fill={INK} />
      <circle cx="50" cy="48" r="3.5" fill={SUN} />
      <path d="M50 37v3M50 56v3M39 48h3M58 48h3M42.2 40.2l2.1 2.1M55.7 53.7l2.1 2.1M42.2 55.8l2.1-2.1M55.7 42.3l2.1-2.1" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </>
  );
}

const MODULE_ART = { lms: Lms, kms: Kms, tms: Tms, pms: Pms, ims: Ims, cms: Cms, em: Em };

export function ModuleArt({ m, size = 44 }) {
  const Art = MODULE_ART[m.key];
  if (!Art) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false">
      <Art c={m.color} t={m.tint || m.bg} />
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
