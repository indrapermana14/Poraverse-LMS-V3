import { useState } from 'react';
import { Badge, Box, Button, Drawer, Group, Image, Paper, SimpleGrid, Stack, Table, Text, TextInput } from '@mantine/core';
import { IconArrowLeft, IconChartBar, IconEdit, IconSearch, IconStarFilled } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import { ENTITIES } from '@/data/seed';
import { CHART_TYPES, QUESTION_TYPES, RESPONDENT_ROLES } from '@/data/seedExtra';
import { useAssessment } from '@/data/hooks';
import { formatDate, formatDateTime } from '@/data/format';
import { EmptyState, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';
import { AssessmentStatusBadge, BANNER_COLORS, DistributionBars, QuestionChart, QuestionInput, questionStats } from './AssessmentBits';
import AssessmentAnalyticsModal, { DownloadMenu } from './AssessmentAnalytics';

const shownName = (a, r, i) => (a.anonymous ? `Responden #${i + 1}` : r.name);

function QuestionResult({ q, index, responses }) {
  const st = questionStats(q, responses);
  return (
    <Surface>
      <Group position="apart" align="flex-start" noWrap mb="sm">
        <Box>
          <Text size="xs" color="dimmed">
            Pertanyaan {index + 1} · {QUESTION_TYPES[q.type].label} · {q.chart === 'table' ? 'Format tabel' : `Grafik ${CHART_TYPES[q.chart]?.label}`}
          </Text>
          <Text weight={600}>{q.text}</Text>
        </Box>
        <Badge variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
          {st.answered} jawaban
        </Badge>
      </Group>
      {q.image && <Image src={q.image.dataUrl} alt="" height={120} fit="contain" mb="sm" radius="md" />}
      {q.type === 'rating' && st.avg !== null && (
        <Group spacing="xl" mb="sm">
          <Group spacing={4}>
            <IconStarFilled size={18} color="#F79009" />
            <Text weight={800} size="xl">
              {st.avg}
            </Text>
            <Text size="sm" color="dimmed">
              / 5 rata-rata
            </Text>
          </Group>
          <Text size="sm">
            <b>{st.agreement}%</b> setuju atau sangat setuju
          </Text>
        </Group>
      )}
      {st.answered ? <QuestionChart q={q} responses={responses} /> : <Text size="sm" color="dimmed">Belum ada jawaban.</Text>}
      {st.otherTexts?.length > 0 && (
        <Box mt="md">
          <Text size="xs" weight={600} color="dimmed" mb={4}>
            Jawaban “Lainnya” ({st.otherTexts.length})
          </Text>
          <Stack spacing={4}>
            {st.otherTexts.slice(0, 6).map((t, i) => (
              <Paper key={i} p="xs" sx={{ background: '#F8FAFC', borderRadius: 8 }}>
                <Text size="sm">“{t}”</Text>
              </Paper>
            ))}
          </Stack>
        </Box>
      )}
    </Surface>
  );
}

// Hasil assessment: analisis per pertanyaan dan jawaban tiap responden.
export default function AssessmentResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: a, isLoading, error } = useAssessment(id);
  const [tab, setTab] = useState('analisis');
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  if (isLoading) return <PageLoader />;
  if (error || !a) {
    return (
      <Surface>
        <EmptyState title="Assessment tidak ditemukan" action={<Button onClick={() => navigate('/crpu/assessment')}>Kembali</Button>} />
      </Surface>
    );
  }

  const color = BANNER_COLORS[a.color % BANNER_COLORS.length];
  const byEntity = ENTITIES.map((e) => ({ label: e.short, count: a.responses.filter((r) => r.entityId === e.id).length })).filter((r) => r.count);
  const rows = a.responses.map((r, i) => ({ ...r, shown: shownName(a, r, i) })).filter((r) => !q || `${r.shown} ${r.nipp} ${r.entityName}`.toLowerCase().includes(q.toLowerCase()));
  const sel = detail ? a.responses.find((r) => r.id === detail) : null;

  return (
    <>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate('/crpu/assessment')}>
        Assessment
      </Button>
      <Box
        sx={{
          background: a.banner?.dataUrl ? `linear-gradient(rgba(16,24,40,0.55), rgba(16,24,40,0.75)), url(${a.banner.dataUrl}) center / cover` : color.bg,
          color: '#fff',
          borderRadius: 16,
          padding: 24,
          marginBottom: 20,
        }}
      >
        <Group position="apart" align="flex-start">
          <Box>
            <Text size="xs" weight={700} sx={{ opacity: 0.85, textTransform: 'uppercase' }}>
              {a.category}
            </Text>
            <Text weight={800} sx={{ fontSize: 24 }}>
              {a.title}
            </Text>
            <Text size="sm" sx={{ opacity: 0.9 }}>
              {formatDate(a.schedule.start)} – {formatDate(a.schedule.end)} · {a.target.roles.map((r) => RESPONDENT_ROLES[r]).join(', ')} · {a.anonymous ? 'anonim' : 'beridentitas'}
            </Text>
          </Box>
          <Group spacing="sm">
            <Box sx={{ background: '#fff', borderRadius: 8 }}>
              <AssessmentStatusBadge status={a.status} />
            </Box>
            {a.status !== 'ARCHIVED' && (
              <Button variant="white" size="xs" leftIcon={<IconEdit size={14} />} onClick={() => navigate(`/crpu/assessment/${a.id}/ubah`)}>
                Ubah
              </Button>
            )}
            <Button variant="white" size="xs" leftIcon={<IconChartBar size={14} />} onClick={() => setAnalyticsOpen(true)}>
              Ringkasan analitik
            </Button>
            <DownloadMenu a={a} label="Download data" variant="white" size="xs" />
          </Group>
        </Group>
      </Box>

      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Jawaban masuk" value={a.responseCount} foot={`dari ±${a.targetCount} target`} color="blue" />
        <StatCard label="Tingkat respon" value={`${a.responseRate}%`} foot={`${Math.max(0, a.targetCount - a.responseCount)} belum mengisi`} color={a.responseRate >= 60 ? 'teal' : 'yellow'} />
        {a.maxScore ? (
          <StatCard label="Skor rata-rata" value={a.avgScore ?? '-'} foot={`dari ${a.maxScore} poin`} color="teal" />
        ) : (
          <StatCard label="Rating rata-rata" value={a.avgRating ?? '-'} foot="skala 1–5" color="teal" />
        )}
        <StatCard label="Durasi rata-rata" value={a.avgDurationMin ? `${a.avgDurationMin} menit` : '-'} color="gray" />
      </SimpleGrid>

      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={setTab}
          items={[
            { value: 'analisis', label: 'Analisis' },
            { value: 'responden', label: 'Hasil responden', count: a.responses.length },
          ]}
        />
      </Box>

      {tab === 'analisis' &&
        (a.responses.length === 0 ? (
          <Surface>
            <EmptyState title="Belum ada jawaban" body="Analisis tampil setelah responden mulai mengisi." />
          </Surface>
        ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 20, alignItems: 'start', '@media (max-width: 1100px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
            <Stack spacing="md">
              {a.questions.map((qq, i) => (
                <QuestionResult key={qq.id} q={qq} index={i} responses={a.responses} />
              ))}
            </Stack>
            <Stack spacing="md">
              <Surface>
                <Text weight={600} mb="sm">
                  Sebaran responden per entitas
                </Text>
                {byEntity.length ? <DistributionBars rows={byEntity} total={a.responses.length} color="grape" /> : <Text size="sm" color="dimmed">-</Text>}
              </Surface>
              {a.target.mandatory && (
                <Surface>
                  <Text weight={600}>Pengingat otomatis</Text>
                  <Text size="sm" color="dimmed">
                    {a.schedule.reminder.enabled ? `Dikirim mulai H-${a.schedule.reminder.startBefore}, setiap ${a.schedule.reminder.everyDays} hari, ke yang belum mengisi.` : 'Tidak aktif.'}
                  </Text>
                </Surface>
              )}
            </Stack>
          </Box>
        ))}

      {tab === 'responden' && (
        <Surface p={0} sx={{ overflow: 'hidden' }}>
          <Group p="md">
            <TextInput icon={<IconSearch size={16} />} placeholder="Cari responden atau entitas" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 320, maxWidth: '100%' }} />
          </Group>
          {rows.length === 0 ? (
            <EmptyState title="Tidak ada responden" />
          ) : (
            <Table verticalSpacing={10} horizontalSpacing={18} highlightOnHover>
              <thead>
                <tr>
                  <th>Responden</th>
                  <th>Entitas</th>
                  <th>Tanggal mengisi</th>
                  <th>Durasi</th>
                  {a.maxScore ? <th>Skor</th> : null}
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Text size="sm" weight={600}>
                        {r.shown}
                      </Text>
                      {!a.anonymous && (
                        <Text size="xs" color="dimmed">
                          NIPP {r.nipp}
                        </Text>
                      )}
                    </td>
                    <td>{r.entityName}</td>
                    <td>{formatDateTime(r.submittedAt)}</td>
                    <td>{Math.round(r.durationSec / 6) / 10} menit</td>
                    {a.maxScore ? (
                      <td>
                        <b>{r.score}</b>/{a.maxScore}
                      </td>
                    ) : null}
                    <td>
                      <Button size="xs" variant="light" onClick={() => setDetail(r.id)}>
                        Lihat jawaban
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Surface>
      )}

      <AssessmentAnalyticsModal id={analyticsOpen ? a.id : null} onClose={() => setAnalyticsOpen(false)} />
      <Drawer opened={!!sel} onClose={() => setDetail(null)} position="right" size={560} padding="xl" title={<Text weight={700}>Jawaban responden</Text>}>
        {sel && (
          <Box sx={{ height: 'calc(100vh - 90px)', overflowY: 'auto' }}>
            <Text weight={600}>{a.anonymous ? 'Responden anonim' : `${sel.name} · ${sel.nipp}`}</Text>
            <Text size="xs" color="dimmed" mb="md">
              {sel.entityName} · {formatDateTime(sel.submittedAt)}
              {a.maxScore ? ` · skor ${sel.score}/${a.maxScore}` : ''}
            </Text>
            <Stack spacing="md" pb="xl">
              {a.questions.map((qq, i) => (
                <Box key={qq.id}>
                  <Text size="sm" weight={600} mb={6}>
                    {i + 1}. {qq.text}
                  </Text>
                  {sel.answers[qq.id] === undefined || sel.answers[qq.id] === '' ? <Text size="sm" color="dimmed">Tidak dijawab</Text> : <QuestionInput q={qq} value={sel.answers[qq.id]} other={sel.answers[`${qq.id}__other`]} readOnly />}
                </Box>
              ))}
            </Stack>
          </Box>
        )}
      </Drawer>
    </>
  );
}
