import { Badge, Box, Button, Group, Loader, Menu, Modal, Paper, Progress, SimpleGrid, Stack, Text, ThemeIcon } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconAward, IconChartBar, IconChartPie, IconCircleCheck, IconDownload, IconExternalLink, IconFileSpreadsheet, IconFileTypePdf, IconSparkles, IconUsers } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAssessment } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { ASSESSMENT_STATUS } from '@/data/assessmentApi';
import { DistributionBars, DonutChart, analyticsOf, predicate, questionStats } from './AssessmentBits';
import { exportAnswers, exportExcel, exportPdf } from './assessmentExport';

const BAR_COLORS = ['pelindo', 'blue', 'cyan', 'indigo', 'teal', 'grape'];

// Tombol unduh: laporan Excel, PDF, atau data jawaban (Excel).
export function DownloadMenu({ a, label = 'Download laporan', variant = 'default', size = 'sm' }) {
  const none = !a?.responses?.length;
  return (
    <Menu position="top-start" withinPortal shadow="md">
      <Menu.Target>
        <Button variant={variant} size={size} leftIcon={<IconDownload size={16} />} disabled={!a}>
          {label}
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>{none ? 'Belum ada jawaban; file hanya berisi ringkasan' : `${a.responses.length} jawaban`}</Menu.Label>
        <Menu.Item icon={<IconFileSpreadsheet size={16} />} onClick={() => exportExcel(a)}>
          Laporan Excel (.xls)
        </Menu.Item>
        <Menu.Item
          icon={<IconFileTypePdf size={16} />}
          onClick={() => {
            if (!exportPdf(a)) showNotification({ color: 'yellow', message: 'Izinkan pop-up untuk membuka laporan PDF.' });
          }}
        >
          Laporan PDF (cetak)
        </Menu.Item>
        <Menu.Item icon={<IconFileSpreadsheet size={16} />} disabled={none} onClick={() => exportAnswers(a)}>
          Data jawaban (Excel)
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

function StatBox({ label, children, foot, footColor }) {
  return (
    <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 14 }}>
      <Text size="xs" weight={700} color="dimmed" sx={{ textTransform: 'uppercase', letterSpacing: 0.4 }}>
        {label}
      </Text>
      <Box mt={6}>{children}</Box>
      {foot && (
        <Text size="xs" mt={6} color={footColor || 'dimmed'} weight={footColor ? 600 : 400}>
          {foot}
        </Text>
      )}
    </Paper>
  );
}

// Analitik ringkas satu assessment (dibuka dari kartu di daftar).
export default function AssessmentAnalyticsModal({ id, onClose }) {
  const navigate = useNavigate();
  const { data: a, isLoading } = useAssessment(id);
  const an = a ? analyticsOf(a) : null;
  const st = a ? ASSESSMENT_STATUS[a.status] : null;
  const byEntity = a
    ? Object.entries(
        a.responses.reduce((m, r) => {
          m[r.entityName] = (m[r.entityName] || 0) + 1;
          return m;
        }, {}),
      ).sort((x, y) => y[1] - x[1])
    : [];

  return (
    <Modal opened={!!id} onClose={onClose} size={1080} centered radius="lg" padding={0} withCloseButton={false}>
      {isLoading || !a ? (
        <Group position="center" py={80}>
          <Loader />
        </Group>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 80px)' }}>
          <Box px="xl" pt="xl" pb="md" sx={{ borderBottom: '1px solid #E4E8EE', flexShrink: 0 }}>
            <Group position="apart" align="flex-start" noWrap>
              <Box>
                <Group spacing={6} mb={6}>
                  <Badge leftSection={<IconChartBar size={12} />} variant="light" sx={{ textTransform: 'none' }}>
                    Analitik dan grafik survei
                  </Badge>
                  <Badge color={st.color} variant="light" sx={{ textTransform: 'none' }}>
                    {st.label}
                  </Badge>
                  <Badge color="gray" variant="outline" sx={{ textTransform: 'none' }}>
                    {a.category}
                  </Badge>
                </Group>
                <Text weight={800} sx={{ fontSize: 24 }}>
                  {a.title}
                </Text>
                <Text size="sm" color="dimmed">
                  ID: {a.id.toUpperCase()} · Inisiator: {a.initiator} · Periode: {formatDate(a.schedule.start)} – {formatDate(a.schedule.end)}
                </Text>
              </Box>
              <Button variant="subtle" color="gray" onClick={onClose} aria-label="Tutup">
                ✕
              </Button>
            </Group>
          </Box>

          <Stack spacing="lg" p="xl" sx={{ flex: 1, flexGrow: '1 !important', minHeight: 0, overflowY: 'auto' }}>
            <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
              <StatBox label="Total responden" foot={`${Math.max(0, a.targetCount - a.responseCount)} belum mengisi`}>
                <Text weight={800} sx={{ fontSize: 30, lineHeight: 1 }}>
                  {a.responseCount}{' '}
                  <Text component="span" size="md" color="dimmed" weight={400}>
                    / {a.targetCount}
                  </Text>
                </Text>
              </StatBox>
              <StatBox label="Tingkat respon" foot={a.status === 'ACTIVE' ? 'Sedang berjalan' : st.label} footColor={a.status === 'ACTIVE' ? 'teal.7' : undefined}>
                <Group spacing={6}>
                  <Text weight={800} color="pelindo.7" sx={{ fontSize: 30, lineHeight: 1 }}>
                    {a.responseRate}%
                  </Text>
                  {a.status === 'ACTIVE' && <IconCircleCheck size={18} color="#12B886" />}
                </Group>
              </StatBox>
              <StatBox
                label={a.maxScore ? 'Skor rata-rata asesmen' : 'Indeks kepuasan'}
                foot={an.scorePct !== null ? `Predikat ${predicate(an.scorePct).label}${a.avgRating !== null ? ` · indeks ${a.avgRating}/5` : ''}` : a.avgRating !== null ? 'Rata-rata skala 1–5' : 'Belum ada skor'}
                footColor={an.scorePct !== null ? `${predicate(an.scorePct).color}.7` : undefined}
              >
                <Group spacing={6}>
                  <IconAward size={26} color="#0B5FA5" />
                  <Text weight={800} color="teal.7" sx={{ fontSize: 30, lineHeight: 1 }}>
                    {a.maxScore ? a.avgScore ?? '-' : a.avgRating ?? '-'}
                  </Text>
                  <Text color="dimmed">/ {a.maxScore || 5}{a.maxScore ? ' pt' : ''}</Text>
                </Group>
              </StatBox>
              <StatBox label="Durasi rata-rata dan NPS" foot={an.nps !== null ? `Net Promoter Score: ${an.nps > 0 ? '+' : ''}${an.nps}` : 'NPS butuh pertanyaan skala rating'} footColor={an.nps !== null ? 'pelindo.7' : undefined}>
                <Text weight={800} sx={{ fontSize: 30, lineHeight: 1 }}>
                  {an.duration}{' '}
                  <Text component="span" size="md" color="dimmed" weight={400}>
                    mnt
                  </Text>
                </Text>
              </StatBox>
            </SimpleGrid>

            {a.responses.length === 0 ? (
              <Paper p="xl" sx={{ border: '1px dashed #CBD5E1', borderRadius: 14 }}>
                <Text align="center" color="dimmed">
                  Grafik tampil setelah responden mulai mengisi.
                </Text>
              </Paper>
            ) : (
              <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
                <Paper p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 14 }}>
                  <Group spacing={8} mb={2}>
                    <IconChartPie size={20} color="#0B5FA5" />
                    <Text weight={700}>Grafik distribusi jawaban dan kepuasan</Text>
                  </Group>
                  <Text size="xs" color="dimmed" mb="md" lineClamp={2}>
                    {an.distQ ? an.distQ.text : 'Tidak ada pertanyaan pilihan'}
                  </Text>
                  {an.distQ && (() => {
                    const s = questionStats(an.distQ, a.responses);
                    return <DonutChart rows={s.rows} total={s.answered} />;
                  })()}
                </Paper>
                <Paper p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 14 }}>
                  <Group spacing={8} mb={2}>
                    <IconChartBar size={20} color="#0B5FA5" />
                    <Text weight={700}>Grafik aspek / parameter evaluasi utama</Text>
                  </Group>
                  <Text size="xs" color="dimmed" mb="md" lineClamp={2}>
                    {an.aspectQ ? an.aspectQ.text : 'Tambahkan pertanyaan pilihan ganda untuk melihat aspek'}
                  </Text>
                  {an.aspectQ && (() => {
                    const s = questionStats(an.aspectQ, a.responses);
                    return (
                      <Stack spacing="md">
                        {s.rows.map((r, i) => {
                          const pct = s.answered ? Math.round((r.count / s.answered) * 100) : 0;
                          return (
                            <Box key={r.label}>
                              <Group position="apart" mb={4} noWrap>
                                <Group spacing={6} noWrap sx={{ minWidth: 0 }}>
                                  <Text size="sm" lineClamp={1}>
                                    {r.label}
                                  </Text>
                                  {r.points ? (
                                    <Badge size="sm" color="teal" variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                                      Bobot: {r.points} pt
                                    </Badge>
                                  ) : null}
                                </Group>
                                <Text size="sm" weight={700} sx={{ whiteSpace: 'nowrap' }}>
                                  {pct}% ({r.count} orang)
                                </Text>
                              </Group>
                              <Progress value={pct} size="lg" radius="xl" color={BAR_COLORS[i % BAR_COLORS.length]} />
                            </Box>
                          );
                        })}
                      </Stack>
                    );
                  })()}
                </Paper>
              </SimpleGrid>
            )}

            {byEntity.length > 0 && (
              <Paper p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 14 }}>
                <Group spacing={8} mb={2}>
                  <IconUsers size={20} color="#0B5FA5" />
                  <Text weight={700}>Sebaran responden berdasarkan entitas</Text>
                </Group>
                <Text size="xs" color="dimmed" mb="md">
                  Distribusi partisipasi di masing-masing entitas
                </Text>
                <SimpleGrid cols={4} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
                  {byEntity.map(([name, n], i) => {
                    const pct = Math.round((n / a.responses.length) * 100);
                    return (
                      <Paper key={name} p="md" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
                        <Group position="apart" noWrap>
                          <Text size="sm" weight={600} lineClamp={1}>
                            {name}
                          </Text>
                          <Text size="sm" weight={800} color="pelindo.7">
                            {pct}%
                          </Text>
                        </Group>
                        <Progress value={pct} mt={8} color={BAR_COLORS[i % BAR_COLORS.length]} />
                        <Text size="xs" color="dimmed" mt={6}>
                          {n} responden
                        </Text>
                      </Paper>
                    );
                  })}
                </SimpleGrid>
              </Paper>
            )}

            <Paper p="lg" sx={{ border: '1px solid #F3D9A4', borderRadius: 14, background: '#FFFBF0' }}>
              <Group spacing={8} mb={6}>
                <ThemeIcon color="orange" variant="light" size={26}>
                  <IconSparkles size={16} />
                </ThemeIcon>
                <Text weight={700} color="orange.9">
                  Ringkasan kesimpulan dan rekomendasi
                </Text>
              </Group>
              <Text size="sm">{an.conclusion}</Text>
              <Text size="xs" color="dimmed" mt={6}>
                Disusun otomatis dari jawaban yang masuk.
              </Text>
            </Paper>
          </Stack>

          <Group position="apart" px="xl" py="md" sx={{ borderTop: '1px solid #E4E8EE', background: '#FAFBFC', flexShrink: 0 }}>
            <DownloadMenu a={a} label="Download laporan (Excel dan PDF)" />
            <Group spacing="sm">
              <Button variant="default" onClick={onClose}>
                Tutup
              </Button>
              <Button
                leftIcon={<IconExternalLink size={16} />}
                onClick={() => {
                  onClose();
                  navigate(`/crpu/assessment/${a.id}`);
                }}
              >
                Buka halaman analisis penuh
              </Button>
            </Group>
          </Group>
        </Box>
      )}
    </Modal>
  );
}
