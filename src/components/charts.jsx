// Grafik interaktif tanpa library tambahan (catatan user 2026-12-08): pai/donat, garis,
// dan radar. Arahkan kursor untuk melihat angka; klik legenda untuk menyembunyikan data.
import { useState } from 'react';
import { Box, Group, Stack, Text, UnstyledButton } from '@mantine/core';

const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
function arcPath(cx, cy, r, r0, a0, a1) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  if (!r0) return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} Z`;
  const [x2, y2] = polar(cx, cy, r0, a1);
  const [x3, y3] = polar(cx, cy, r0, a0);
  return `M${x0},${y0} A${r},${r} 0 ${large} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${large} 0 ${x3},${y3} Z`;
}

// data: [{ label, value, color }]. donut=true memberi lubang dengan angka di tengah.
// legend="bottom" menaruh legenda di bawah grafik untuk kartu yang sempit.
// onSelect(d): dipanggil saat satu irisan diklik (mis. membuka daftar rincian).
// `selected` (label, atau null) mengubah klik legenda menjadi pilihan lewat onSelect,
// bukan menyembunyikan irisan; irisan lain diredupkan selama ada yang terpilih.
export function PieChart({ data, size = 170, donut = false, unit = '', format = (v) => v, centerLabel = 'total', emptyText = 'Belum ada data', legend = 'right', onSelect, selected, showZero = false }) {
  const picking = selected !== undefined && !!onSelect;
  const [hover, setHover] = useState(null);
  const [hidden, setHidden] = useState([]);
  const shown = data.filter((d) => d.value > 0 && !hidden.includes(d.label));
  const total = shown.reduce((s, d) => s + d.value, 0);
  const cx = size / 2;
  const r = size / 2 - 6;
  const r0 = donut ? r * 0.6 : 0;
  let a = -Math.PI / 2;
  const arcs = shown.map((d) => {
    const span = (d.value / total) * Math.PI * 2;
    const seg = { ...d, a0: a, a1: a + span, pct: Math.round((d.value / total) * 100) };
    a += span;
    return seg;
  });
  const active = arcs.find((s) => s.label === hover);
  if (!showZero && !data.some((d) => d.value > 0)) {
    return (
      <Text size="sm" color="dimmed">
        {emptyText}
      </Text>
    );
  }
  return (
    <Group spacing="lg" noWrap align="center" sx={{ ...(legend === 'bottom' ? { flexDirection: 'column', alignItems: 'center' } : {}), '@media (max-width: 480px)': { flexWrap: 'wrap', justifyContent: 'center' } }}>
      <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Grafik komposisi">
          {!arcs.length && <circle cx={cx} cy={cx} r={(r + r0) / 2} fill="none" stroke="#EEF2F6" strokeWidth={r - r0} />}
          {arcs.length === 1 ? (
            <>
              <circle cx={cx} cy={cx} r={r} fill={arcs[0].color} onMouseEnter={() => setHover(arcs[0].label)} onMouseLeave={() => setHover(null)} onClick={onSelect ? () => onSelect(arcs[0]) : undefined} style={{ cursor: onSelect ? 'pointer' : 'default' }} />
              {donut && <circle cx={cx} cy={cx} r={r0} fill="#fff" />}
            </>
          ) : (
            arcs.map((s) => {
              const on = hover === s.label;
              const mid = (s.a0 + s.a1) / 2;
              return (
                <path
                  key={s.label}
                  d={arcPath(cx, cx, r, r0, s.a0, s.a1)}
                  fill={s.color}
                  stroke="#fff"
                  strokeWidth={2}
                  opacity={(hover && !on) || (picking && selected && selected !== s.label && !on) ? 0.45 : 1}
                  transform={on ? `translate(${Math.cos(mid) * 4} ${Math.sin(mid) * 4})` : undefined}
                  style={{ transition: 'opacity 120ms, transform 120ms', cursor: 'pointer' }}
                  onMouseEnter={() => setHover(s.label)}
                  onMouseLeave={() => setHover(null)}
                  onClick={onSelect ? () => onSelect(s) : undefined}
                />
              );
            })
          )}
          {/* Pai: persen di dalam irisan yang cukup lebar. */}
          {!donut &&
            arcs.length > 1 &&
            arcs
              .filter((s) => s.pct >= 8)
              .map((s) => {
                const [x, y] = polar(cx, cx, r * 0.62, (s.a0 + s.a1) / 2);
                return (
                  <text key={s.label} x={x} y={y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff" style={{ pointerEvents: 'none' }}>
                    {s.pct}%
                  </text>
                );
              })}
        </svg>
        {donut && (
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', textAlign: 'center', padding: '0 28px' }}>
            <Text weight={700} sx={{ fontSize: 22, lineHeight: 1.1 }}>
              {active ? `${active.pct}%` : format(total)}
            </Text>
            <Text size={11} color="dimmed" lineClamp={2}>
              {active ? active.label : `${unit ? `${unit} ` : ''}${centerLabel}`.trim()}
            </Text>
          </Box>
        )}
      </Box>
      <Stack spacing={4} sx={{ minWidth: 0, flex: 1, ...(legend === 'bottom' ? { width: '100%', flex: 'none' } : { '@media (max-width: 480px)': { flex: '1 1 100%' } }) }}>
        {data
          .filter((d) => showZero || d.value > 0)
          .map((d) => {
            const off = hidden.includes(d.label);
            const seg = arcs.find((s) => s.label === d.label);
            const pickedOn = picking && selected === d.label;
            return (
              <UnstyledButton
                key={d.label}
                disabled={!d.value}
                aria-pressed={picking ? pickedOn : undefined}
                onClick={() => (picking ? onSelect(seg || d) : setHidden(off ? hidden.filter((x) => x !== d.label) : shown.length > 1 ? [...hidden, d.label] : hidden))}
                onMouseEnter={() => !off && setHover(d.label)}
                onMouseLeave={() => setHover(null)}
                title={!d.value ? undefined : picking ? (pickedOn ? 'Klik untuk melepas pilihan' : 'Klik untuk memilih') : off ? 'Klik untuk menampilkan' : 'Klik untuk menyembunyikan'}
                sx={{ borderRadius: 6, padding: '2px 6px', background: pickedOn ? '#E7F1FA' : hover === d.label ? '#F2F4F7' : 'transparent', boxShadow: pickedOn ? `inset 0 0 0 1px ${d.color}` : 'none', opacity: off || (picking && selected && !pickedOn) ? 0.45 : 1 }}
              >
                <Group spacing={8} noWrap position="apart">
                  <Group spacing={8} noWrap sx={{ minWidth: 0 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: 3, background: d.color, flexShrink: 0 }} />
                    <Text size="xs" lineClamp={1} sx={{ textDecoration: off ? 'line-through' : 'none' }}>
                      {d.label}
                    </Text>
                  </Group>
                  <Text size="xs" weight={700} sx={{ flexShrink: 0 }}>
                    {format(d.value)}
                    {unit ? ` ${unit}` : ''}
                    {seg ? ` · ${seg.pct}%` : ''}
                  </Text>
                </Group>
              </UnstyledButton>
            );
          })}
      </Stack>
    </Group>
  );
}

// Legenda seri yang bisa diklik untuk menyembunyikan data (minimal satu seri tetap tampil).
function SeriesLegend({ series, hidden, setHidden, position }) {
  const shown = series.filter((s) => !hidden.includes(s.key));
  return (
    <Group spacing={6} mb={6} position={position}>
      {series.map((s) => {
        const off = hidden.includes(s.key);
        return (
          <UnstyledButton
            key={s.key}
            onClick={() => setHidden(off ? hidden.filter((k) => k !== s.key) : shown.length > 1 ? [...hidden, s.key] : hidden)}
            title={off ? 'Klik untuk menampilkan' : 'Klik untuk menyembunyikan'}
            sx={{ borderRadius: 6, padding: '2px 8px', border: '1px solid #E4E8EE', opacity: off ? 0.45 : 1, '&:hover': { background: '#F8FAFC' } }}
          >
            <Group spacing={6} noWrap>
              <Box sx={{ width: 14, height: 3, borderRadius: 2, background: s.color }} />
              <Text size="xs" sx={{ textDecoration: off ? 'line-through' : 'none' }}>
                {s.label}
              </Text>
            </Group>
          </UnstyledButton>
        );
      })}
    </Group>
  );
}

// series: [{ key, label, color, values: number[], area?: bool, dashed?: bool }]
// Nilai null = tidak ada data di titik itu (titiknya dilewati). max mengunci skala sumbu;
// inset memberi jarak kiri-kanan bila titiknya sedikit.
// onPoint(i): dipanggil saat satu titik waktu diklik. left: lebar ruang label sumbu kiri.
export function LineChart({ labels, series, height = 200, format = (v) => v, highlight = -1, until = null, max: fixedMax = null, inset = 0, onPoint, left = 34 }) {
  const [hover, setHover] = useState(null);
  const [hidden, setHidden] = useState([]);
  const shown = series.filter((s) => !hidden.includes(s.key));
  const W = 600;
  const top = 14;
  const base = height - 22;
  const n = labels.length;
  const step = (W - left - 8 - inset * 2) / Math.max(1, n - 1);
  const last = until == null ? n - 1 : until;
  const max = fixedMax || Math.max(1, ...shown.flatMap((s) => s.values.slice(0, last + 1)));
  const x = (i) => left + inset + step * i;
  const y = (v) => base - (v / max) * (base - top);
  const pts = (s) =>
    s.values
      .slice(0, last + 1)
      .map((v, i) => (v == null ? null : [x(i), y(v), i]))
      .filter(Boolean);
  return (
    <Box>
      <SeriesLegend series={series} hidden={hidden} setHidden={setHidden} />
      <Box sx={{ position: 'relative' }} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${height}`} width="100%" style={{ display: 'block', overflow: 'visible' }} role="img" aria-label="Grafik garis">
          {[0, 0.5, 1].map((f) => (
            <g key={f}>
              <line x1={left} x2={W} y1={y(max * f)} y2={y(max * f)} stroke={f ? '#EEF2F6' : '#D0D5DD'} />
              <text x={left - 6} y={y(max * f) + 4} textAnchor="end" fontSize={10} fill="#98A2B3">
                {format(max * f)}
              </text>
            </g>
          ))}
          {labels.map((l, i) => (
            <text key={l + i} x={x(i)} y={height - 6} textAnchor="middle" fontSize={11} fill={i === highlight ? '#101828' : '#98A2B3'} fontWeight={i === highlight ? 700 : 400}>
              {l}
            </text>
          ))}
          {hover != null && hover <= last && <line x1={x(hover)} x2={x(hover)} y1={top} y2={base} stroke="#98A2B3" strokeDasharray="3 3" />}
          {shown.map((s) => {
            const p = pts(s);
            if (!p.length) return null;
            const line = p.map((q) => `${q[0]},${q[1]}`).join(' ');
            return (
              <g key={s.key}>
                {s.area && <polygon points={`${p[0][0]},${base} ${line} ${p[p.length - 1][0]},${base}`} fill={s.color} opacity={0.12} />}
                <polyline points={line} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dashed ? '6 5' : undefined} />
                {p.map(([px, py, i]) => (
                  <circle key={i} cx={px} cy={py} r={hover === i ? 5 : 3} fill="#fff" stroke={s.color} strokeWidth={2} />
                ))}
              </g>
            );
          })}
        </svg>
        {/* Area hover per titik. Dengan sedikit titik, area ini lebih lebar dari grafik (tepinya negatif),
            jadi dipotong di batas grafik supaya halaman tidak bisa digeser mendatar. */}
        <Box sx={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' }}>
          <Box sx={{ position: 'absolute', top: 0, bottom: 0, left: `${((left + inset - step / 2) / W) * 100}%`, right: `${((8 + inset - step / 2) / W) * 100}%`, display: 'flex' }}>
            {labels.map((l, i) => (
              <Box key={l + i} sx={{ flex: 1, cursor: onPoint ? 'pointer' : 'default' }} onMouseEnter={() => setHover(i)} onClick={onPoint ? () => onPoint(i) : undefined} />
            ))}
          </Box>
        </Box>
        {hover != null && hover <= last && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: `${(x(hover) / W) * 100}%`,
              transform: `translateX(${hover > n / 2 ? 'calc(-100% - 10px)' : '10px'})`,
              background: '#101828',
              color: '#fff',
              borderRadius: 8,
              padding: '6px 10px',
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
              zIndex: 2,
            }}
          >
            <Text size="xs" weight={700}>
              {labels[hover]}
            </Text>
            {shown.map((s) => (
              <Group key={s.key} spacing={6} noWrap>
                <Box sx={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
                <Text size="xs">
                  {s.label}: {s.values[hover] == null ? '-' : format(s.values[hover])}
                </Text>
              </Group>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}

// Memecah label panjang menjadi beberapa baris pendek di sekeliling radar.
function wrapLabel(label, max = 14) {
  const lines = [];
  label.split(' ').forEach((w) => {
    const last = lines[lines.length - 1];
    if (last && `${last} ${w}`.length <= max) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  });
  return lines;
}

// Radar (jaring laba-laba): axes = label tiap sudut, series: [{ key, label, color, values }].
// Arahkan kursor ke satu sudut untuk melihat angkanya di bawah grafik.
export function RadarChart({ axes, series, unit = '', hint = 'Arahkan kursor atau ketuk salah satu sudut untuk melihat angkanya' }) {
  const [hover, setHover] = useState(null);
  const [hidden, setHidden] = useState([]);
  const shown = series.filter((s) => !hidden.includes(s.key));
  const W = 340;
  const H = 290;
  const cx = W / 2;
  const cy = H / 2;
  const R = 94;
  const n = axes.length;
  const max = Math.max(1, ...shown.flatMap((s) => s.values));
  const ticks = max <= 5 ? Array.from({ length: max }, (_, i) => i + 1) : [0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f));
  const angle = (i) => -Math.PI / 2 + (2 * Math.PI * i) / n;
  const point = (i, v) => polar(cx, cy, (v / max) * R, angle(i));
  const ring = (v) => axes.map((_, i) => point(i, v).join(',')).join(' ');
  return (
    <Box>
      <SeriesLegend series={series} hidden={hidden} setHidden={setHidden} position="center" />
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', maxWidth: 380, margin: '0 auto' }} role="img" aria-label="Grafik radar" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <polygon key={t} points={ring(t)} fill="none" stroke={t === ticks[ticks.length - 1] ? '#D0D5DD' : '#EEF2F6'} />
        ))}
        {axes.map((a, i) => {
          const [x, y] = point(i, max);
          return <line key={a} x1={cx} y1={cy} x2={x} y2={y} stroke={hover === i ? '#98A2B3' : '#EEF2F6'} />;
        })}
        {ticks.map((t) => (
          <text key={t} x={cx + 5} y={point(0, t)[1] + 10} fontSize={9} fill="#98A2B3">
            {t}
          </text>
        ))}
        {shown.map((s) => (
          <g key={s.key}>
            <polygon points={axes.map((_, i) => point(i, s.values[i]).join(',')).join(' ')} fill={s.color} fillOpacity={0.14} stroke={s.color} strokeWidth={2} strokeLinejoin="round" />
            {axes.map((a, i) => {
              const [x, y] = point(i, s.values[i]);
              return <circle key={a} cx={x} cy={y} r={hover === i ? 5 : 3} fill="#fff" stroke={s.color} strokeWidth={2} />;
            })}
          </g>
        ))}
        {axes.map((a, i) => {
          const [x, y] = polar(cx, cy, R + 13, angle(i));
          const cos = Math.cos(angle(i));
          const sin = Math.sin(angle(i));
          const lines = wrapLabel(a);
          const y0 = sin > 0.3 ? y + 8 : sin < -0.3 ? y - (lines.length - 1) * 11 : y - (lines.length - 1) * 5.5 + 3;
          return (
            <text key={a} textAnchor={cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'} fontSize={10} fill={hover === i ? '#101828' : '#667085'} fontWeight={hover === i ? 700 : 400}>
              {lines.map((l, k) => (
                <tspan key={l + k} x={x} y={y0 + k * 11}>
                  {l}
                </tspan>
              ))}
            </text>
          );
        })}
        {/* Area hover: satu juring per sudut. */}
        {axes.map((a, i) => (
          <path key={a} d={arcPath(cx, cy, R + 45, 0, angle(i) - Math.PI / n, angle(i) + Math.PI / n)} fill="transparent" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} />
        ))}
      </svg>
      <Box mt={6} sx={{ background: '#F8FAFC', borderRadius: 8, padding: '6px 10px', minHeight: 44, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {hover == null ? (
          <Text size="xs" color="dimmed" align="center">
            {hint}
          </Text>
        ) : (
          <>
            <Text size="xs" weight={700} align="center">
              {axes[hover]}
            </Text>
            <Group spacing={12} position="center">
              {shown.map((s) => (
                <Group key={s.key} spacing={6} noWrap>
                  <Box sx={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
                  <Text size="xs">
                    {s.label}: {s.values[hover]}
                    {unit ? ` ${unit}` : ''}
                  </Text>
                </Group>
              ))}
            </Group>
          </>
        )}
      </Box>
    </Box>
  );
}
