// Ilustrasi peta dunia bertitik untuk halaman masuk: Indonesia di tengah dan
// disorot, pelabuhan Pelindo berdenyut, garis rute ke simpul perdagangan dunia.
// Daratan dirender dari poligon sederhana di worldShapes.js; satu titik per sel
// grid bila sebagian sel itu daratan (supaya pulau kecil tetap terlihat).
import { useId } from 'react';
import { useReducedMotion } from '@mantine/hooks';
import { HUBS, INDONESIA, LAND, PORTS, WATER } from './worldShapes';

// Bujur -22..248 supaya Indonesia di tengah dan pantai barat Amerika masih terlihat.
const LON0 = -22;
const LON1 = 248;
const LAT0 = 72;
const LAT1 = -48;
const W = 1000;
const H = Math.round((W * (LAT0 - LAT1)) / (LON1 - LON0));
const STEP = 5; // jarak antartitik (px)
const R_LAND = 1.35;
const R_INDO = 1.9;

const px = ([lon, lat]) => {
  const l = lon < LON0 ? lon + 360 : lon;
  return [((l - LON0) / (LON1 - LON0)) * W, ((LAT0 - lat) / (LAT0 - LAT1)) * H];
};
const toGeo = (x, y) => [LON0 + (x / W) * (LON1 - LON0), LAT0 - (y / H) * (LAT0 - LAT1)];

function withBox(poly) {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return { poly, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}
const BOX = { land: LAND.map(withBox), indo: INDONESIA.map(withBox), water: WATER.map(withBox) };

function inPoly({ poly, x0, x1, y0, y1 }, lon, lat) {
  if (lon < x0 || lon > x1 || lat < y0 || lat > y1) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// Bujur diuji juga ±360 karena peta melewati garis bujur 180.
const inAny = (list, lon, lat) => [lon, lon - 360, lon + 360].some((l) => list.some((b) => inPoly(b, l, lat)));

// Dihitung sekali saat modul dimuat. Titik daratan bila ≥ 3 dari 9 sampel di
// selnya daratan; Indonesia cukup 2 sampel supaya pulau yang sempit tetap tampak.
// Semua titik digabung jadi satu path (ribuan elemen <circle> terlalu berat).
const dotPath = (pts, r) => pts.map(([x, y]) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join('');
const DOTS = (() => {
  const land = [];
  const indo = [];
  const sub = [-0.33, 0, 0.33];
  for (let y = STEP / 2; y < H; y += STEP) {
    for (let x = STEP / 2; x < W; x += STEP) {
      let nLand = 0;
      let nIndo = 0;
      for (const dy of sub) {
        for (const dx of sub) {
          const [lon, lat] = toGeo(x + dx * STEP, y + dy * STEP);
          // Papua Nugini ikut pulau Papua tetapi tidak disorot sebagai Indonesia.
          if (inAny(BOX.indo, lon, lat)) {
            if (lon < 141) nIndo += 1;
            else nLand += 1;
          } else if (inAny(BOX.land, lon, lat) && !inAny(BOX.water, lon, lat)) nLand += 1;
        }
      }
      if (nIndo >= 2) indo.push([x, y]);
      else if (nLand + nIndo >= 3) land.push([x, y]);
    }
  }
  return { land: dotPath(land, R_LAND), indo: dotPath(indo, R_INDO) };
})();

// Rute: pelabuhan Pelindo → simpul dunia. Lengkung naik ke arah kutub terdekat.
const ROUTES = [
  ['Tanjung Priok', 'Rotterdam'],
  ['Kuala Tanjung', 'Dubai'],
  ['Kuala Tanjung', 'Durban'],
  ['Tanjung Perak', 'Shanghai'],
  ['Makassar', 'Busan'],
  ['Tanjung Priok', 'Sydney'],
  ['Bitung', 'Los Angeles'],
  ['Belawan', 'Singapura'],
].map(([from, to]) => {
  const a = px(PORTS.find((p) => p.name === from).at);
  const b = px(HUBS.find((h) => h.name === to).at);
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const lift = Math.min(dist * 0.28, 90);
  return { key: `${from}-${to}`, d: `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${mx.toFixed(1)} ${(my - lift).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`, len: dist * 1.15 };
});

const CSS = `
@keyframes pv-pulse { 0% { r: 3; opacity: .9 } 80% { r: 14; opacity: 0 } 100% { r: 14; opacity: 0 } }
@keyframes pv-dash { to { stroke-dashoffset: -40 } }
.pv-pulse { animation: pv-pulse 2.6s ease-out infinite; transform-box: fill-box; }
.pv-route { stroke-dasharray: 2 6; animation: pv-dash 2.4s linear infinite; }
@media (prefers-reduced-motion: reduce) { .pv-pulse, .pv-route { animation: none } }
`;

export default function WorldMap({ labels = true, style }) {
  const id = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const indoCenter = px([118, -2.5]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Peta dunia: pelabuhan Pelindo di Indonesia terhubung ke jalur perdagangan dunia" style={{ display: 'block', ...style }}>
      <style>{CSS}</style>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0%" stopColor="#7FD3F7" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#7FD3F7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-route`} x1="0" x2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#9FDCF8" stopOpacity="0.85" />
        </linearGradient>
        {/* Tepi peta memudar supaya menyatu dengan latar. */}
        <linearGradient id={`${id}-fadeX`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.08" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.92" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-mask`}>
          <rect width={W} height={H} fill={`url(#${id}-fadeX)`} />
        </mask>
      </defs>

      <ellipse cx={indoCenter[0]} cy={indoCenter[1]} rx={150} ry={90} fill={`url(#${id}-glow)`} />

      <g mask={`url(#${id}-mask)`}>
        <path d={DOTS.land} fill="#FFFFFF" fillOpacity="0.3" />
        <path d={DOTS.indo} fill="#CDEEFF" />

        {ROUTES.map((r) => (
          <g key={r.key}>
            <path d={r.d} fill="none" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1.2" />
            <path d={r.d} fill="none" stroke={`url(#${id}-route)`} strokeWidth="1.4" strokeLinecap="round" className="pv-route" />
            {!reduce && (
              <circle r="2.6" fill="#FFFFFF">
                <animateMotion dur={`${Math.max(3.5, r.len / 70).toFixed(1)}s`} repeatCount="indefinite" path={r.d} />
              </circle>
            )}
          </g>
        ))}

        {HUBS.map((h) => {
          const [x, y] = px(h.at);
          return (
            <g key={h.name}>
              <circle cx={x} cy={y} r="3.2" fill="#0B5FA5" stroke="#FFFFFF" strokeWidth="1.4" />
              {labels && (
                <text x={h.label === 'left' ? x - 8 : h.label === 'right' ? x + 8 : x} y={h.label ? y + 4 : y - 8} textAnchor={h.label === 'left' ? 'end' : h.label === 'right' ? 'start' : 'middle'} fontSize="11" fontWeight="500" fill="#FFFFFF" fillOpacity="0.75" fontFamily="Inter, sans-serif">
                  {h.name}
                </text>
              )}
            </g>
          );
        })}
      </g>

      {PORTS.map((p, i) => {
        const [x, y] = px(p.at);
        return (
          <g key={p.name}>
            <circle cx={x} cy={y} r="3" fill="none" stroke="#FFFFFF" strokeWidth="1.2" className="pv-pulse" style={{ animationDelay: `${(i * 0.35).toFixed(2)}s` }} />
            <circle cx={x} cy={y} r="3.4" fill="#FFFFFF" />
            <circle cx={x} cy={y} r="1.6" fill="#0B5FA5" />
          </g>
        );
      })}

      {labels && (
        <text x={indoCenter[0]} y={indoCenter[1] + 52} textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="3" fill="#FFFFFF" fontFamily="Inter, sans-serif">
          INDONESIA
        </text>
      )}
    </svg>
  );
}
