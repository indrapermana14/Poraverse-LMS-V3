// Potongan tampilan Dashboard Subcon: kartu bagian, batang mendatar, dan corong pengadaan.
import { Box, Group, Stack, Text, Tooltip } from '@mantine/core';
import { SectionLabel, Surface } from '@/components/ui';

export const num = (v) => Number(v || 0).toLocaleString('id-ID');
// "Rp 0" ditulis apa adanya (pembantu rupiah() bersama menulis "Gratis", tidak cocok untuk pemasukan).
export const rp = (v) => `Rp ${Math.round(Number(v) || 0).toLocaleString('id-ID')}`;
// Angka ringkas untuk sumbu grafik dan kartu: "Rp 12,5 jt", "Rp 1,2 M".
export const shortRp = (v) => {
  const n = Number(v) || 0;
  const f = (x) => x.toLocaleString('id-ID', { maximumFractionDigits: 1 });
  if (n >= 1e9) return `Rp ${f(n / 1e9)} M`;
  if (n >= 1e6) return `Rp ${f(n / 1e6)} jt`;
  if (n >= 1e3) return `Rp ${f(n / 1e3)} rb`;
  return rp(n);
};

export function Section({ title, desc, right, children, sx }) {
  return (
    <Surface sx={{ height: '100%', ...sx }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', columnGap: 12 }}>
        <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
          <SectionLabel>{title}</SectionLabel>
          {desc && (
            <Text size="xs" color="dimmed" mt={-6} mb="sm">
              {desc}
            </Text>
          )}
        </Box>
        {right && <Box mb="sm">{right}</Box>}
      </Box>
      {children}
    </Surface>
  );
}

// Batang mendatar pemasukan: nama, panjang sebanding rupiah, nilai di kanan.
// data: [{ label, value, color, classes, participants }]
export function MoneyBars({ data, empty }) {
  if (!data.some((d) => d.value > 0)) {
    return (
      <Text size="sm" color="dimmed">
        {empty}
      </Text>
    );
  }
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <Box sx={{ display: 'grid', gap: 14 }}>
      {data.map((d) => (
        <Tooltip key={d.label} label={`${d.label}: ${rp(d.value)} (${Math.round((d.value / total) * 100)}%) dari ${num(d.classes)} kelas, ${num(d.participants)} peserta`} withArrow position="top-start" openDelay={150} multiline width={280}>
          <Box>
            <Group position="apart" noWrap spacing="xs" mb={4}>
              <Text size="sm" lineClamp={1}>
                {d.label}
              </Text>
              <Text size="sm" weight={700} sx={{ whiteSpace: 'nowrap' }}>
                {rp(d.value)}
              </Text>
            </Group>
            <Box sx={{ height: 12, background: '#F1F3F5', borderRadius: 6, overflow: 'hidden' }}>
              <Box sx={{ width: `${(d.value / max) * 100}%`, height: '100%', background: d.color || '#0B5FA5', borderRadius: '0 4px 4px 0', minWidth: d.value ? 4 : 0 }} />
            </Box>
            <Text size="xs" color="dimmed" mt={2}>
              {num(d.classes)} kelas · {num(d.participants)} peserta
            </Text>
          </Box>
        </Tooltip>
      ))}
    </Box>
  );
}

// Corong pengadaan: lebar tiap tingkat sebanding jumlah pengajuan yang sampai ke tahap itu.
const FUNNEL_COLORS = ['#1C7ED6', '#339AF0', '#15AABF', '#12B886'];
export function RequestFunnel({ steps }) {
  const top = steps[0]?.value || 0;
  const width = (v) => Math.max(6, (v / top) * 100);
  return (
    <Stack spacing={3}>
      {steps.map((s, i) => {
        const p = Math.round((s.value / top) * 100);
        const a = width(s.value);
        const b = width(steps[i + 1]?.value ?? s.value);
        return (
          <Box key={s.label} sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(140px, 0.9fr)', gap: 14, alignItems: 'stretch' }}>
            <Tooltip label={`${s.label}: ${num(s.value)} pengajuan (${p}% dari yang diajukan)`} withArrow>
              <Box sx={{ minHeight: 42, background: FUNNEL_COLORS[i % FUNNEL_COLORS.length], clipPath: `polygon(${50 - a / 2}% 0, ${50 + a / 2}% 0, ${50 + b / 2}% 100%, ${50 - b / 2}% 100%)` }} />
            </Tooltip>
            <Box sx={{ minWidth: 0, alignSelf: 'center' }}>
              <Group spacing={6} noWrap>
                <Box sx={{ width: 8, height: 8, borderRadius: 2, flexShrink: 0, background: FUNNEL_COLORS[i % FUNNEL_COLORS.length] }} />
                <Text size="sm" weight={600} lineClamp={1}>
                  {s.label}
                </Text>
              </Group>
              <Text size="xs" color="dimmed">
                <b style={{ color: '#101828' }}>{num(s.value)}</b> pengajuan · {p}%
              </Text>
            </Box>
          </Box>
        );
      })}
    </Stack>
  );
}
