import { useState } from 'react';
import { ActionIcon, Badge, Box, Button, Group, Menu, Modal, Paper, Progress, Select, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconArchive, IconChartBar, IconCopy, IconDots, IconDownload, IconEdit, IconLink, IconPlus, IconRestore, IconSearch, IconStarFilled, IconTrash, IconUsers } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { ASSESSMENT_CATEGORIES, RESPONDENT_ROLES } from '@/data/seedExtra';
import * as api from '@/data/api';
import { useAssessments, useDeleteAssessment, useDuplicateAssessment, useScope, useSetAssessmentArchived } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, StatCard } from '@/components/ui';
import { AssessmentStatusBadge, BANNER_COLORS } from './AssessmentBits';
import AssessmentAnalyticsModal from './AssessmentAnalytics';
import { exportExcel } from './assessmentExport';

const TABS = [
  { value: 'ALL', label: 'Semua', match: (a) => a.status !== 'ARCHIVED' },
  { value: 'ACTIVE', label: 'Aktif', match: (a) => a.status === 'ACTIVE' || a.status === 'SCHEDULED' },
  { value: 'DONE', label: 'Selesai', match: (a) => a.status === 'DONE' },
  { value: 'DRAFT', label: 'Draft', match: (a) => a.status === 'DRAFT' },
  { value: 'ARCHIVED', label: 'Diarsipkan', match: (a) => a.status === 'ARCHIVED' },
];

const targetText = (a) => a.target.roles.map((r) => RESPONDENT_ROLES[r]).join(', ') + (a.target.mandatory ? ' · wajib' : '');

// Daftar survei/asesmen berbentuk kartu dengan ringkasan hasil di tiap kartu.
export default function AssessmentList() {
  const navigate = useNavigate();
  const { data, isLoading } = useAssessments();
  const archive = useSetAssessmentArchived();
  const dup = useDuplicateAssessment();
  const del = useDeleteAssessment();
  const [tab, setTab] = useState('ALL');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const scope = useScope();
  if (isLoading) return <PageLoader />;
  const downloadData = async (a) => exportExcel(await api.getAssessment({ id: a.id, scope }));

  const current = TABS.find((t) => t.value === tab);
  const rows = data.filter(current.match).filter((a) => (!q || a.title.toLowerCase().includes(q.toLowerCase())) && (!cat || a.category === cat));
  const published = data.filter((a) => a.status !== 'DRAFT');
  const totalResp = published.reduce((s, a) => s + a.responseCount, 0);
  const avgRate = published.length ? Math.round(published.reduce((s, a) => s + a.responseRate, 0) / published.length) : 0;

  const copyLink = (a) => {
    const url = `${window.location.origin}/belajar/asesmen/${a.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    showNotification({ color: 'teal', message: 'Tautan assessment disalin. Responden perlu masuk untuk mengisi.' });
  };

  return (
    <>
      <PageHeader
        title="Assessment"
        subtitle="Survei dan asesmen untuk pegawai, Vendor, dan Subcon, lengkap dengan analisis jawaban"
        actions={
          <Button leftIcon={<IconPlus size={18} />} onClick={() => navigate('/crpu/assessment/baru')}>
            Buat assessment
          </Button>
        }
      />
      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Total assessment" value={data.filter((a) => a.status !== 'ARCHIVED').length} color="blue" />
        <StatCard label="Sedang berjalan" value={data.filter((a) => a.status === 'ACTIVE').length} foot="Menerima jawaban" color="teal" />
        <StatCard label="Total jawaban masuk" value={totalResp} color="gray" />
        <StatCard label="Rata-rata tingkat respon" value={`${avgRate}%`} color="yellow" />
      </SimpleGrid>
      <Box mb="md">
        <SegmentTabs value={tab} onChange={setTab} items={TABS.map((t) => ({ value: t.value, label: t.label, count: data.filter(t.match).length }))} />
      </Box>
      <Group mb="md">
        <TextInput icon={<IconSearch size={16} />} placeholder="Cari judul" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 320, maxWidth: '100%' }} />
        <Select placeholder="Semua kategori" data={ASSESSMENT_CATEGORIES} value={cat} onChange={setCat} clearable sx={{ width: 240, maxWidth: '100%' }} />
      </Group>

      {rows.length === 0 ? (
        <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
          <EmptyState title="Tidak ada assessment di sini" body="Buat assessment baru atau ubah filter." />
        </Paper>
      ) : (
        <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
          {rows.map((a) => {
            const color = BANNER_COLORS[a.color % BANNER_COLORS.length];
            const hasResults = a.status !== 'DRAFT';
            return (
              <Paper key={a.id} sx={{ border: '1px solid #E4E8EE', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <Box
                  sx={{
                    background: a.banner?.dataUrl ? `linear-gradient(rgba(16,24,40,0.55), rgba(16,24,40,0.7)), url(${a.banner.dataUrl}) center / cover` : color.bg,
                    color: '#fff',
                    padding: '14px 16px',
                  }}
                >
                  <Group position="apart" noWrap align="flex-start">
                    <Text size="xs" weight={700} sx={{ opacity: 0.9, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {a.category}
                    </Text>
                    <Menu position="bottom-end" withinPortal shadow="md">
                      <Menu.Target>
                        <ActionIcon variant="transparent" sx={{ color: '#fff' }} aria-label={`Menu ${a.title}`}>
                          <IconDots size={18} />
                        </ActionIcon>
                      </Menu.Target>
                      <Menu.Dropdown>
                        {hasResults && (
                          <Menu.Item icon={<IconChartBar size={14} />} onClick={() => setAnalytics(a.id)}>
                            Analitik
                          </Menu.Item>
                        )}
                        {hasResults && (
                          <Menu.Item icon={<IconDownload size={14} />} onClick={() => downloadData(a)}>
                            Unduh data (Excel)
                          </Menu.Item>
                        )}
                        {a.status !== 'ARCHIVED' && (
                          <Menu.Item icon={<IconEdit size={14} />} onClick={() => navigate(`/crpu/assessment/${a.id}/ubah`)}>
                            Ubah
                          </Menu.Item>
                        )}
                        {a.status === 'ACTIVE' && (
                          <Menu.Item icon={<IconLink size={14} />} onClick={() => copyLink(a)}>
                            Salin tautan
                          </Menu.Item>
                        )}
                        <Menu.Item icon={<IconCopy size={14} />} onClick={() => dup.mutate({ id: a.id })}>
                          Salin sebagai draft
                        </Menu.Item>
                        {a.status !== 'DRAFT' &&
                          (a.status === 'ARCHIVED' ? (
                            <Menu.Item icon={<IconRestore size={14} />} onClick={() => archive.mutate({ id: a.id, archived: false })}>
                              Pulihkan
                            </Menu.Item>
                          ) : (
                            <Menu.Item icon={<IconArchive size={14} />} onClick={() => archive.mutate({ id: a.id, archived: true })}>
                              Arsipkan
                            </Menu.Item>
                          ))}
                        {(a.status === 'DRAFT' || a.status === 'ARCHIVED') && (
                          <Menu.Item color="red" icon={<IconTrash size={14} />} onClick={() => setToDelete(a)}>
                            Hapus
                          </Menu.Item>
                        )}
                      </Menu.Dropdown>
                    </Menu>
                  </Group>
                  <Text weight={700} mt={4} lineClamp={2} sx={{ minHeight: 44 }}>
                    {a.title}
                  </Text>
                </Box>
                <Stack spacing={10} p="md" sx={{ flex: 1, flexGrow: '1 !important' }}>
                  <Group spacing={6}>
                    <AssessmentStatusBadge status={a.status} />
                    {a.anonymous && (
                      <Badge color="gray" variant="outline" sx={{ textTransform: 'none' }}>
                        Anonim
                      </Badge>
                    )}
                  </Group>
                  <Text size="xs" color="dimmed">
                    {formatDate(a.schedule.start)} – {formatDate(a.schedule.end)} · {a.questions.length} pertanyaan
                  </Text>
                  <Group spacing={6} noWrap>
                    <IconUsers size={14} color="#667085" />
                    <Text size="xs" color="dimmed" lineClamp={1}>
                      {targetText(a)}
                    </Text>
                  </Group>
                  {hasResults ? (
                    <Box>
                      <Group position="apart" mb={4}>
                        <Text size="xs" color="dimmed">
                          Tingkat respon
                        </Text>
                        <Text size="xs" weight={600}>
                          {a.responseCount}/{a.targetCount} · {a.responseRate}%
                        </Text>
                      </Group>
                      <Progress value={a.responseRate} color={a.responseRate >= 60 ? 'teal' : a.responseRate >= 30 ? 'yellow' : 'orange'} />
                      <Group spacing="lg" mt="sm">
                        {a.avgRating !== null && (
                          <Group spacing={4}>
                            <IconStarFilled size={14} color="#F79009" />
                            <Text size="sm" weight={700}>
                              {a.avgRating}
                            </Text>
                            <Text size="xs" color="dimmed">
                              /5 rata-rata
                            </Text>
                          </Group>
                        )}
                        {a.avgScore !== null && (
                          <Text size="sm">
                            <b>{a.avgScore}</b>
                            <Text component="span" size="xs" color="dimmed">
                              /{a.maxScore} skor rata-rata
                            </Text>
                          </Text>
                        )}
                      </Group>
                    </Box>
                  ) : (
                    <Text size="xs" color="dimmed">
                      Belum diterbitkan. Lanjutkan penyusunan kapan saja.
                    </Text>
                  )}
                  <Group spacing="xs" mt="auto" pt={4}>
                    {hasResults ? (
                      <>
                        <Button size="xs" leftIcon={<IconChartBar size={14} />} onClick={() => setAnalytics(a.id)}>
                          Analitik
                        </Button>
                        <Button size="xs" variant="default" leftIcon={<IconDownload size={14} />} onClick={() => downloadData(a)}>
                          Unduh data
                        </Button>
                      </>
                    ) : (
                      <Button size="xs" onClick={() => navigate(`/crpu/assessment/${a.id}/ubah`)}>
                        Lanjutkan menyusun
                      </Button>
                    )}
                  </Group>
                </Stack>
              </Paper>
            );
          })}
        </SimpleGrid>
      )}

      <AssessmentAnalyticsModal id={analytics} onClose={() => setAnalytics(null)} />
      <Modal opened={!!toDelete} onClose={() => setToDelete(null)} centered title={<Text weight={700}>Hapus assessment?</Text>}>
        <Text size="sm">
          <b>{toDelete?.title}</b> dan semua jawabannya akan dihapus permanen.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setToDelete(null)}>
            Batal
          </Button>
          <Button color="red" loading={del.isLoading} onClick={() => del.mutate({ id: toDelete.id }, { onSuccess: () => setToDelete(null) })}>
            Hapus
          </Button>
        </Group>
      </Modal>
    </>
  );
}
