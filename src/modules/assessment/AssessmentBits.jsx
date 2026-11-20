import { Badge, Box, Checkbox, Group, Progress, Radio, SimpleGrid, Stack, Text, TextInput, Textarea, UnstyledButton } from '@mantine/core';
import { IconStar, IconStarFilled } from '@tabler/icons-react';
import { ASSESSMENT_STATUS, OTHER } from '@/data/assessmentApi';
import { RichText } from '@/components/RichTextEditor';

export const BANNER_COLORS = [
  { bg: '#0B5FA5', soft: '#EAF3FB' },
  { bg: '#8A4B0F', soft: '#FBEFDD' },
  { bg: '#0E7C66', soft: '#E3F6F0' },
  { bg: '#5B3FA6', soft: '#EFEBFB' },
];

export function AssessmentStatusBadge({ status }) {
  const s = ASSESSMENT_STATUS[status];
  return (
    <Badge color={s.color} variant="light" sx={{ textTransform: 'none' }}>
      {s.label}
    </Badge>
  );
}

export const RATING_LABELS = ['Sangat tidak setuju', 'Tidak setuju', 'Netral', 'Setuju', 'Sangat setuju'];

export function StarRating({ value = 0, onChange, readOnly, size = 28 }) {
  return (
    <Group spacing={4}>
      {[1, 2, 3, 4, 5].map((n) => (
        <UnstyledButton
          key={n}
          disabled={readOnly}
          onClick={() => onChange?.(n)}
          aria-label={`Nilai ${n} dari 5`}
          sx={{ color: n <= value ? '#F79009' : '#CBD5E1', cursor: readOnly ? 'default' : 'pointer', lineHeight: 0 }}
        >
          {n <= value ? <IconStarFilled size={size} /> : <IconStar size={size} />}
        </UnstyledButton>
      ))}
      {value > 0 && (
        <Text size="sm" color="dimmed" ml={6}>
          {RATING_LABELS[value - 1]}
        </Text>
      )}
    </Group>
  );
}

// Isian satu pertanyaan untuk responden (juga dipakai sebagai pratinjau builder
// dan tampilan jawaban di hasil). `other` = teks pilihan "Lainnya".
export function QuestionInput({ q, value, onChange, other = '', onOtherChange, readOnly }) {
  if (q.type === 'rating') return <StarRating value={Number(value) || 0} onChange={onChange} readOnly={readOnly} />;
  if (q.type === 'single' || q.type === 'multi') return <ChoiceInput q={q} value={value} onChange={onChange} other={other} onOtherChange={onOtherChange} readOnly={readOnly} />;
  const len = String(value || '').length;
  const limit = q.maxLength || null;
  return (
    <Box>
      {q.type === 'short' ? (
        <TextInput placeholder="Jawab di sini" value={value || ''} maxLength={limit || undefined} onChange={(e) => onChange?.(e.currentTarget.value)} readOnly={readOnly} />
      ) : (
        <Textarea placeholder="Jawab di sini" autosize minRows={3} value={value || ''} maxLength={limit || undefined} onChange={(e) => onChange?.(e.currentTarget.value)} readOnly={readOnly} />
      )}
      {limit && !readOnly && (
        <Group position="apart" mt={4}>
          <Text size="xs" color="dimmed">
            *Maksimal {limit} karakter
          </Text>
          <Text size="xs" color={len >= limit ? 'red' : 'dimmed'}>
            {len}/{limit}
          </Text>
        </Group>
      )}
    </Box>
  );
}

function ChoiceInput({ q, value, onChange, other, onOtherChange, readOnly }) {
  const multi = q.type === 'multi';
  const selected = multi ? value || [] : value ? [value] : [];
  const isOn = (id) => selected.includes(id);
  const toggle = (id) => {
    if (readOnly) return;
    if (multi) onChange?.(isOn(id) ? selected.filter((x) => x !== id) : [...selected, id]);
    else onChange?.(id);
  };
  const Control = multi ? Checkbox : Radio;
  const withImages = q.options.some((o) => o.image?.dataUrl);
  const control = (id, label) => (
    <Control
      checked={isOn(id)}
      onChange={() => toggle(id)}
      label={label}
      disabled={readOnly && !isOn(id)}
      readOnly={readOnly}
      styles={{ label: { cursor: readOnly ? 'default' : 'pointer' } }}
    />
  );
  return (
    <Stack spacing={10}>
      {withImages ? (
        <SimpleGrid cols={Math.min(4, q.options.length)} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
          {q.options.map((o) => (
            <Box key={o.id}>
              {control(o.id, o.label || '(pilihan kosong)')}
              {o.image?.dataUrl && (
                <UnstyledButton
                  onClick={() => toggle(o.id)}
                  mt={8}
                  sx={{ display: 'block', width: '100%', border: `${isOn(o.id) ? 2 : 1}px dashed ${isOn(o.id) ? '#0B5FA5' : '#8CC4EC'}`, borderRadius: 10, background: '#EEF2F6', padding: 6 }}
                  aria-label={`Pilih ${o.label}`}
                >
                  <img src={o.image.dataUrl} alt={o.label} style={{ width: '100%', height: 110, objectFit: 'contain', display: 'block' }} />
                </UnstyledButton>
              )}
            </Box>
          ))}
        </SimpleGrid>
      ) : (
        q.options.map((o) => <Box key={o.id}>{control(o.id, o.label || '(pilihan kosong)')}</Box>)
      )}
      {q.allowOther && (
        <Group spacing="sm" noWrap>
          {control(OTHER, 'Lainnya')}
          <TextInput
            placeholder="Tulis jawaban lain"
            value={other || ''}
            readOnly={readOnly}
            onChange={(e) => {
              onOtherChange?.(e.currentTarget.value);
              if (!isOn(OTHER) && e.currentTarget.value) {
                if (multi) onChange?.([...selected, OTHER]);
                else onChange?.(OTHER);
              }
            }}
            sx={{ flex: 1, flexGrow: '1 !important' }}
          />
        </Group>
      )}
    </Stack>
  );
}

// Batang distribusi horizontal (tanpa library grafik).
export function DistributionBars({ rows, total, color = 'pelindo' }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <Stack spacing={8}>
      {rows.map((r) => {
        const pct = total ? Math.round((r.count / total) * 100) : 0;
        return (
          <Box key={r.label}>
            <Group position="apart" mb={2} noWrap>
              <Text size="sm" lineClamp={1}>
                {r.label}
                {r.points ? (
                  <Text component="span" size="xs" color="dimmed">
                    {' '}
                    · {r.points} poin
                  </Text>
                ) : null}
              </Text>
              <Text size="sm" weight={600} sx={{ whiteSpace: 'nowrap' }}>
                {r.count} ({pct}%)
              </Text>
            </Group>
            <Progress value={(r.count / max) * 100} size="lg" radius="xl" color={r.color || color} />
          </Box>
        );
      })}
    </Stack>
  );
}

// Ringkasan jawaban per pertanyaan untuk analisis Admin.
export function questionStats(q, responses) {
  const answers = responses.map((r) => r.answers[q.id]).filter((v) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length));
  if (q.type === 'rating') {
    const nums = answers.map(Number).filter((x) => x > 0);
    const avg = nums.length ? Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100 : null;
    const positive = nums.filter((x) => x >= 4).length;
    return {
      answered: nums.length,
      avg,
      agreement: nums.length ? Math.round((positive / nums.length) * 100) : null,
      rows: [5, 4, 3, 2, 1].map((n) => ({ label: `${n} · ${RATING_LABELS[n - 1]}`, count: nums.filter((x) => x === n).length, color: n >= 4 ? 'teal' : n === 3 ? 'gray' : 'orange' })),
    };
  }
  if (q.type === 'single' || q.type === 'multi') {
    const flat = answers.flatMap((v) => (Array.isArray(v) ? v : [v]));
    const rows = q.options.map((o) => ({ label: o.label, points: Number(o.points) || 0, count: flat.filter((x) => x === o.id).length }));
    const otherCount = flat.filter((x) => x === OTHER).length;
    if (q.allowOther || otherCount) rows.push({ label: 'Lainnya', points: 0, count: otherCount });
    const otherTexts = responses.map((r) => (r.answers[`${q.id}${OTHER}`] || '').trim()).filter(Boolean);
    return { answered: answers.length, rows, otherTexts };
  }
  return { answered: answers.length, texts: answers };
}

// ---------- Header assessment (banner + judul + deskripsi) ----------

export function AssessmentBanner({ a, compact = false }) {
  const color = BANNER_COLORS[(a.color || 0) % BANNER_COLORS.length];
  return (
    <Box sx={{ borderRadius: 16, overflow: 'hidden', border: '1px solid #E4E8EE', background: '#fff' }}>
      {a.banner?.dataUrl ? (
        <Box sx={{ height: compact ? 110 : 200, background: `#EEF1F5 url(${a.banner.dataUrl}) center / cover no-repeat` }} role="img" aria-label="Banner survey" />
      ) : (
        <Box sx={{ height: compact ? 18 : 28, background: color.bg }} />
      )}
      <Box p={compact ? 'md' : 'lg'}>
        <Text size="xs" weight={700} color="dimmed" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {[a.category || 'Kategori', a.module].filter(Boolean).join(' · ')}
        </Text>
        <Text weight={800} sx={{ fontSize: compact ? 18 : 24 }}>
          {a.title || 'Judul survey'}
        </Text>
        {a.initiator && (
          <Text size="xs" color="dimmed">
            Inisiator: {a.initiator}
          </Text>
        )}
        {!compact && a.description && <RichText html={a.description} sx={{ marginTop: 10 }} />}
      </Box>
    </Box>
  );
}

// ---------- Grafik ----------

const PALETTE = ['#12B886', '#40C057', '#228BE6', '#FAB005', '#FA5252', '#7950F2', '#15AABF', '#FD7E14'];

export function DonutChart({ rows, total, centerLabel = 'Responden' }) {
  const size = 180;
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const sum = rows.reduce((s, x) => s + x.count, 0) || 1;
  return (
    // Legenda turun ke bawah donat bila tempatnya kurang dari ±160 px.
    <Group spacing="xl" align="center" sx={{ flexWrap: 'wrap' }}>
      <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Grafik donut">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EEF1F5" strokeWidth={26} />
          {rows.map((x, i) => {
            const len = (x.count / sum) * c;
            const el = (
              <circle
                key={x.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={PALETTE[i % PALETTE.length]}
                strokeWidth={26}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <Text weight={800} sx={{ fontSize: 28, lineHeight: 1 }}>
            {total}
          </Text>
          <Text size="xs" color="dimmed" sx={{ textTransform: 'uppercase' }}>
            {centerLabel}
          </Text>
        </Box>
      </Box>
      <Stack spacing={8} sx={{ flex: '1 1 160px', flexGrow: '1 !important', minWidth: 160 }}>
        {rows.map((x, i) => (
          <Group key={x.label} position="apart" noWrap spacing="xs">
            <Group spacing={8} noWrap sx={{ minWidth: 0 }}>
              <Box sx={{ width: 10, height: 10, borderRadius: '50%', background: PALETTE[i % PALETTE.length], flexShrink: 0 }} />
              <Text size="sm" lineClamp={1}>
                {x.label}
              </Text>
              {x.points ? (
                <Badge size="sm" variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                  +{x.points} poin
                </Badge>
              ) : null}
            </Group>
            <Text size="sm" weight={700} sx={{ whiteSpace: 'nowrap' }}>
              {x.count}{' '}
              <Text component="span" size="xs" color="dimmed" weight={400}>
                ({sum ? Math.round((x.count / sum) * 100) : 0}%)
              </Text>
            </Text>
          </Group>
        ))}
      </Stack>
    </Group>
  );
}

const LIKERT_COLORS = { 1: '#E03131', 2: '#FF8787', 3: '#ADB5BD', 4: '#69DB7C', 5: '#2B8A3E' };

export function LikertBar({ rows, total }) {
  const by = Object.fromEntries(rows.map((r) => [Number(r.label[0]), r.count]));
  const pct = (n) => (total ? Math.round((n / total) * 100) : 0);
  const neg = (by[1] || 0) + (by[2] || 0);
  const pos = (by[4] || 0) + (by[5] || 0);
  return (
    <Box>
      <Group position="apart" mb={6}>
        <Text size="xs" color="red.7" weight={600}>
          Negatif {pct(neg)}%
        </Text>
        <Text size="xs" color="dimmed">
          Netral {pct(by[3] || 0)}%
        </Text>
        <Text size="xs" color="teal.8" weight={600}>
          Positif {pct(pos)}%
        </Text>
      </Group>
      <Box sx={{ display: 'flex', height: 22, borderRadius: 6, overflow: 'hidden', background: '#EEF1F5' }}>
        {[1, 2, 3, 4, 5].map((n) => (by[n] ? <Box key={n} title={`${n}: ${by[n]}`} sx={{ width: `${pct(by[n])}%`, background: LIKERT_COLORS[n] }} /> : null))}
      </Box>
      <Group spacing="md" mt={8}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Group key={n} spacing={4}>
            <Box sx={{ width: 10, height: 10, borderRadius: 2, background: LIKERT_COLORS[n] }} />
            <Text size="xs" color="dimmed">
              {n} · {RATING_LABELS[n - 1]} ({by[n] || 0})
            </Text>
          </Group>
        ))}
      </Group>
    </Box>
  );
}

export function RecapTable({ q, st }) {
  if (st.texts) {
    return st.texts.length ? (
      <Box sx={{ maxHeight: 260, overflowY: 'auto', border: '1px solid #E4E8EE', borderRadius: 8 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <tbody>
            {st.texts.map((t, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #EEF1F5' }}>
                <td style={{ padding: '6px 10px', width: 36, color: '#868E96' }}>{i + 1}</td>
                <td style={{ padding: '6px 10px' }}>{t}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Box>
    ) : (
      <Text size="sm" color="dimmed">
        Belum ada jawaban.
      </Text>
    );
  }
  const total = st.rows.reduce((s, r) => s + r.count, 0);
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr style={{ background: '#F8FAFC', textAlign: 'left' }}>
          <th style={{ padding: '6px 10px' }}>Jawaban</th>
          {q.type !== 'rating' && <th style={{ padding: '6px 10px' }}>Poin</th>}
          <th style={{ padding: '6px 10px' }}>Jumlah</th>
          <th style={{ padding: '6px 10px' }}>Persentase</th>
        </tr>
      </thead>
      <tbody>
        {st.rows.map((r) => (
          <tr key={r.label} style={{ borderBottom: '1px solid #EEF1F5' }}>
            <td style={{ padding: '6px 10px' }}>{r.label}</td>
            {q.type !== 'rating' && <td style={{ padding: '6px 10px' }}>{r.points || 0}</td>}
            <td style={{ padding: '6px 10px' }}>{r.count}</td>
            <td style={{ padding: '6px 10px' }}>{total ? Math.round((r.count / total) * 100) : 0}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Grafik satu pertanyaan sesuai pilihan di builder.
export function QuestionChart({ q, responses }) {
  const st = questionStats(q, responses);
  if (q.chart === 'table' || st.texts) return <RecapTable q={q} st={st} />;
  if (q.chart === 'pie') return <DonutChart rows={st.rows} total={st.answered} centerLabel="Jawaban" />;
  if (q.chart === 'likert' && q.type === 'rating') return <LikertBar rows={st.rows} total={st.answered} />;
  return <DistributionBars rows={st.rows} total={st.answered} />;
}

// ---------- Analitik ringkas per assessment ----------

export function predicate(pct) {
  if (pct >= 85) return { label: 'Sangat baik (A)', color: 'teal' };
  if (pct >= 70) return { label: 'Baik (B)', color: 'pelindo' };
  if (pct >= 55) return { label: 'Cukup (C)', color: 'yellow' };
  return { label: 'Perlu perbaikan (D)', color: 'red' };
}

export function analyticsOf(a) {
  const responses = a.responses || [];
  const ratingQs = a.questions.filter((q) => q.type === 'rating');
  const ratings = responses.flatMap((r) => ratingQs.map((q) => Number(r.answers[q.id])).filter((x) => x > 0));
  const promoters = ratings.filter((x) => x === 5).length;
  const detractors = ratings.filter((x) => x <= 3).length;
  const positive = ratings.filter((x) => x >= 4).length;
  const distQ = a.questions.find((q) => q.type === 'single') || ratingQs[0] || null;
  const aspectQ = a.questions.find((q) => q.type === 'multi') || a.questions.filter((q) => q.type === 'single')[1] || null;
  const scorePct = a.maxScore && a.avgScore !== null ? Math.round((a.avgScore / a.maxScore) * 100) : null;
  const durSec = responses.length ? Math.round(responses.reduce((s, r) => s + r.durationSec, 0) / responses.length) : 0;
  const top = (q) => {
    if (!q) return null;
    const st = questionStats(q, responses);
    const best = [...(st.rows || [])].sort((x, y) => y.count - x.count)[0];
    return best && st.answered ? { q, label: best.label, pct: Math.round((best.count / st.answered) * 100) } : null;
  };
  const topDist = top(distQ);
  const topAspect = top(aspectQ);
  const parts = [];
  if (ratings.length) parts.push(`${Math.round((positive / ratings.length) * 100)}% jawaban skala bernilai positif (4–5) dengan indeks kepuasan ${a.avgRating}/5.`);
  if (scorePct !== null) parts.push(`Skor rata-rata asesmen ${a.avgScore}/${a.maxScore} poin (${predicate(scorePct).label.toLowerCase()}).`);
  if (topDist) parts.push(`Jawaban terbanyak untuk “${topDist.q.text}” adalah ${topDist.label} (${topDist.pct}%).`);
  if (topAspect && topAspect.q !== distQ) parts.push(`Aspek yang paling banyak dipilih: ${topAspect.label} (${topAspect.pct}%).`);
  if (a.responseRate < 60) parts.push(`Tingkat respon baru ${a.responseRate}%; pertimbangkan mengaktifkan pengingat otomatis.`);
  return {
    responses,
    nps: ratings.length ? Math.round(((promoters - detractors) / ratings.length) * 100) : null,
    scorePct,
    duration: `${String(Math.floor(durSec / 60)).padStart(2, '0')}:${String(durSec % 60).padStart(2, '0')}`,
    distQ,
    aspectQ,
    conclusion: parts.join(' ') || 'Belum ada jawaban untuk disimpulkan.',
  };
}
