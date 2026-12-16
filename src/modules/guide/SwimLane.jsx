// Diagram alur swimlane: satu jalur per pelaku, langkah berurutan dari kiri ke
// kanan, panah antar langkah, dan catatan cabang (bila ditolak, gagal, atau
// dilewati) bergaris putus-putus di bawah langkahnya. Dipakai di setiap artikel
// Panduan (dari alur atau proses bisnis) dan untuk diagram per modul.
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Box, Text } from '@mantine/core';
import { Link } from 'react-router-dom';

// Warna pelaku sama di semua diagram supaya mudah dikenali.
const ACTOR = {
  Anda: '#0B5FA5', Peserta: '#0B5FA5', Pegawai: '#0B5FA5', Atasan: '#5F3DC4', 'DH/GH atau atasan': '#5F3DC4',
  Vendor: '#7048E8', Subcon: '#1098AD', Penyelenggara: '#7048E8',
  Admin: '#E8590C', 'Admin Corpu': '#E8590C', 'Admin Pusat': '#D9480F', Approver: '#D9480F', Superadmin: '#C2255C', Sistem: '#2B8A3E',
};
export const actorColor = (a = '') => ACTOR[a] || ACTOR[a.split(' / ')[0]] || '#495057';

const LANE_W = 132;
const COL_W = 168;
const GAP = 34;
const ARROW_Y = 22; // panah masuk dan keluar sejajar baris judul kotak

const hidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' };

function StepBox({ step, n, color, boxRef }) {
  const content = (
    <>
      <Box sx={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
        <Box component="span" sx={{ width: 20, height: 20, borderRadius: 20, background: color, color: '#fff', fontSize: 11, fontWeight: 700, lineHeight: '20px', textAlign: 'center', flexShrink: 0 }}>
          {n}
        </Box>
        <Text component="span" size="sm" weight={700} sx={{ lineHeight: 1.35 }}>
          <span style={hidden}>{step.who}: </span>
          {step.label}
        </Text>
      </Box>
      {step.sub && (
        <Text size="xs" color="dimmed" mt={4} sx={{ lineHeight: 1.35 }}>
          {step.sub}
        </Text>
      )}
      {step.active && (
        <Text size="xs" weight={700} mt={4} sx={{ color }}>
          Artikel ini
        </Text>
      )}
    </>
  );
  const sx = {
    display: 'block', position: 'relative', zIndex: 2, border: `2px solid ${color}`, borderRadius: 10, padding: '8px 10px', textAlign: 'left',
    background: step.active ? `${color}1A` : '#fff', boxShadow: step.active ? `0 0 0 3px ${color}40` : 'none', color: 'inherit', textDecoration: 'none',
  };
  if (step.to && !step.active)
    return (
      <Box component={Link} to={step.to} ref={boxRef} title={`Buka artikel: ${step.label}`} sx={{ ...sx, '&:hover': { background: `${color}12` }, '&:focus-visible': { outline: `3px solid ${color}`, outlineOffset: 2 } }}>
        {content}
      </Box>
    );
  return (
    <Box ref={boxRef} sx={sx} aria-current={step.active ? 'page' : undefined}>
      {content}
    </Box>
  );
}

// steps: [{ who, label, sub?, note?, to?, active? }]
export default function SwimLane({ steps, label }) {
  const lanes = [...new Set(steps.map((s) => s.who))];
  const wrap = useRef(null);
  const boxes = useRef([]);
  const [paths, setPaths] = useState([]);
  const [wide, setWide] = useState(false);
  const arrow = `sl-arrow-${useId().replace(/:/g, '')}`;

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const draw = () => {
      const o = el.getBoundingClientRect();
      const r = steps.map((_, i) => boxes.current[i]?.getBoundingClientRect());
      const out = [];
      for (let i = 0; i < steps.length - 1; i += 1) {
        const a = r[i];
        const b = r[i + 1];
        if (!a || !b) continue;
        const x1 = a.right - o.left;
        const y1 = a.top - o.top + ARROW_Y;
        const x2 = b.left - o.left - 3;
        const y2 = b.top - o.top + ARROW_Y;
        const mx = x1 + (x2 - x1) / 2;
        out.push(Math.abs(y1 - y2) < 2 ? `M${x1} ${y1} H${x2}` : `M${x1} ${y1} H${mx} V${y2} H${x2}`);
      }
      setPaths(out);
      setWide(el.scrollWidth > (el.parentElement?.clientWidth || 0) + 2);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, [steps]);

  if (!steps.length) return null;
  return (
    <>
    {wide && (
      <Text size="xs" color="dimmed" mb={6}>
        Geser diagram ke samping untuk melihat semua langkah.
      </Text>
    )}
    <Box sx={{ overflowX: 'auto', border: '1px solid #E4E8EE', borderRadius: 12, background: '#fff' }}>
      <Box
        ref={wrap}
        role="list"
        aria-label={label || 'Diagram alur'}
        sx={{
          position: 'relative', display: 'grid', minWidth: LANE_W + steps.length * (COL_W + GAP),
          gridTemplateColumns: `${LANE_W}px repeat(${steps.length}, minmax(${COL_W}px, 1fr))`,
          gridTemplateRows: `repeat(${lanes.length}, auto)`, columnGap: GAP,
        }}
      >
        {lanes.map((who, k) => (
          <Box key={`bg-${who}`} aria-hidden sx={{ gridColumn: '1 / -1', gridRow: k + 1, background: k % 2 ? '#fff' : '#F8FAFC', borderTop: k ? '1px dashed #DEE2E6' : 'none' }} />
        ))}
        {lanes.map((who, k) => (
          <Box key={`lane-${who}`} aria-hidden sx={{ gridColumn: 1, gridRow: k + 1, padding: '14px 10px 14px 14px', borderRight: '1px solid #E4E8EE', zIndex: 1 }}>
            <Text size="xs" weight={800} sx={{ color: actorColor(who), textTransform: 'uppercase', letterSpacing: 0.3, lineHeight: 1.3 }}>
              {who}
            </Text>
          </Box>
        ))}
        {steps.map((s, i) => (
          <Box key={i} role="listitem" sx={{ gridColumn: i + 2, gridRow: lanes.indexOf(s.who) + 1, padding: '12px 0', alignSelf: 'start', minWidth: 0 }}>
            <StepBox step={s} n={i + 1} color={actorColor(s.who)} boxRef={(e) => { boxes.current[i] = e; }} />
            {s.note && (
              <>
                <Box aria-hidden sx={{ height: 12, marginLeft: 16, borderLeft: '2px dashed #E8590C' }} />
                <Box sx={{ position: 'relative', zIndex: 2, border: '1.5px dashed #E8590C', background: '#FFF4E6', borderRadius: 8, padding: '6px 8px' }}>
                  <Text size="xs" sx={{ lineHeight: 1.35 }}>
                    <span style={hidden}>Catatan: </span>
                    {s.note}
                  </Text>
                </Box>
              </>
            )}
          </Box>
        ))}
        <Box component="svg" aria-hidden sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1, overflow: 'visible' }}>
          <defs>
            <marker id={arrow} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="#868E96" />
            </marker>
          </defs>
          {paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#868E96" strokeWidth="2" markerEnd={`url(#${arrow})`} />
          ))}
        </Box>
      </Box>
    </Box>
    </>
  );
}

// Langkah diagram artikel: proses bisnis bila ada (lebih rinci, nomornya sama
// dengan daftar Proses bisnis), selain itu alur singkat. Alur yang diubah Admin
// di Kelola Tutorial selalu dipakai.
export const usesProcess = (topic) => !!topic.process?.length && !topic.flowEdited;
export const articleSteps = (topic) =>
  usesProcess(topic)
    ? topic.process.map(([who, label, sub, note]) => ({ who, label, sub, note }))
    : (topic.flow || []).map(([who, label]) => ({ who, label }));
