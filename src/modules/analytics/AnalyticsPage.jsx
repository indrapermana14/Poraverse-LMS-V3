// Learning Analytics (Admin Corpu: cakupan entitas; Vendor: kursus yang ia
// selenggarakan). Acuan: modul Analytics lms-v2-frontend — ringkasan pengguna,
// kursus per tipe, daftar kursus/kelas/peserta, analisis penilaian.
import { useMemo, useState } from 'react';
import { Alert, Badge, Box, Button, Drawer, Group, Progress, ScrollArea, SimpleGrid, Stack, Table, Text, TextInput } from '@mantine/core';
import { DateRangePicker } from '@mantine/dates';
import { IconAward, IconBook2, IconCertificate, IconClock, IconDownload, IconInfoCircle, IconSchool, IconSearch, IconStar, IconUsers } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Link, useLocation } from 'react-router-dom';
import { useClassAnalytics, useLearningAnalytics, useScope } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SectionLabel, SegmentTabs, StatCard, Surface } from '@/components/ui';
import { DistributionBars, DonutChart } from '@/modules/assessment/AssessmentBits';

const PHASE = { UPCOMING: { label: 'Akan datang', color: 'gray' }, RUNNING: { label: 'Berjalan', color: 'blue' }, DONE: { label: 'Selesai', color: 'teal' } };
const num = (v) => (v === null || v === undefined ? '-' : Number(v).toLocaleString('id-ID'));

function TrendChart({ data }) {
  const w = 520;
  const h = 200;
  const pad = 28;
  const max = Math.max(1, ...data.flatMap((d) => [d.enrolled, d.completed]));
  const bw = (w - pad * 2) / data.length;
  return (
    <Box>
      <svg viewBox={`0 0 ${w} ${h + 24}`} width="100%" role="img" aria-label="Tren pendaftaran dan penyelesaian 6 bulan">
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={pad} x2={w - pad} y1={pad / 2 + (h - pad) * (1 - t)} y2={pad / 2 + (h - pad) * (1 - t)} stroke="#EEF1F4" />
            <text x={pad - 6} y={pad / 2 + (h - pad) * (1 - t) + 4} fontSize="10" textAnchor="end" fill="#98A2B3">
              {Math.round(max * t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad + i * bw + bw * 0.18;
          const bar = (v) => ((h - pad) * v) / max;
          return (
            <g key={d.label}>
              <rect x={x} y={pad / 2 + (h - pad) - bar(d.enrolled)} width={bw * 0.3} height={bar(d.enrolled)} rx={3} fill="#228BE6">
                <title>{`${d.label}: ${d.enrolled} pendaftaran`}</title>
              </rect>
              <rect x={x + bw * 0.34} y={pad / 2 + (h - pad) - bar(d.completed)} width={bw * 0.3} height={bar(d.completed)} rx={3} fill="#12B886">
                <title>{`${d.label}: ${d.completed} selesai`}</title>
              </rect>
              <text x={x + bw * 0.32} y={h + 14} fontSize="11" textAnchor="middle" fill="#667085">
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
      <Group spacing="lg" mt={4}>
        <Group spacing={6}>
          <Box sx={{ width: 10, height: 10, borderRadius: 2, background: '#228BE6' }} />
          <Text size="xs">Pendaftaran</Text>
        </Group>
        <Group spacing={6}>
          <Box sx={{ width: 10, height: 10, borderRadius: 2, background: '#12B886' }} />
          <Text size="xs">Selesai</Text>
        </Group>
      </Group>
    </Box>
  );
}

function ClassDrawer({ id, onClose }) {
  const { data, isLoading } = useClassAnalytics(id);
  return (
    <Drawer opened={!!id} onClose={onClose} position="right" size={900} padding="lg" title={<Text weight={700}>Detail kelas</Text>}>
      {isLoading || !data ? (
        <PageLoader />
      ) : (
        <ScrollArea sx={{ height: 'calc(100vh - 90px)' }} offsetScrollbars>
          <Text weight={700} size="lg">
            {data.courseTitle}
          </Text>
          <Text size="sm" color="dimmed" mb="md">
            {data.name} · {data.method} · {formatDate(data.startDate)} – {formatDate(data.endDate)} · kuota {data.quota}
          </Text>
          <SimpleGrid cols={4} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
            <StatCard label="Peserta" value={data.participants.length} color="blue" />
            <StatCard label="Selesai" value={data.participants.filter((p) => p.status === 'COMPLETED').length} color="teal" />
            <StatCard
              label="Rata-rata post-test"
              value={(() => {
                const s = data.participants.filter((p) => p.postTest !== null);
                return s.length ? Math.round(s.reduce((a, p) => a + p.postTest, 0) / s.length) : '-';
              })()}
            />
            <StatCard label="Sertifikat" value={data.participants.reduce((s, p) => s + p.certificates.length, 0)} color="yellow" />
          </SimpleGrid>
          <ScrollArea>
            <Table verticalSpacing={8} horizontalSpacing={12} fontSize="sm" highlightOnHover sx={{ minWidth: 820 }}>
              <thead>
                <tr>
                  <th>Peserta</th>
                  <th>Entitas</th>
                  <th>Status</th>
                  <th style={{ width: 150 }}>Progres</th>
                  <th>Pre</th>
                  <th>Post</th>
                  <th>LH</th>
                  <th>Eval. L1</th>
                  <th>Sertifikat</th>
                </tr>
              </thead>
              <tbody>
                {data.participants.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Text size="sm" weight={600}>
                        {p.name}
                        {p.sample && (
                          <Badge size="xs" ml={6} color="gray" variant="outline" sx={{ textTransform: 'none' }}>
                            contoh
                          </Badge>
                        )}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {p.nipp}
                      </Text>
                    </td>
                    <td>{p.entityName}</td>
                    <td>
                      <Badge color={p.status === 'COMPLETED' ? 'teal' : 'blue'} variant="light" sx={{ textTransform: 'none' }}>
                        {p.status === 'COMPLETED' ? 'Selesai' : p.status === 'PENDING_APPROVAL' ? 'Menunggu' : 'Berjalan'}
                      </Badge>
                    </td>
                    <td>
                      <Group spacing={6} noWrap>
                        <Progress value={p.progress} size="sm" sx={{ flex: 1 }} color={p.progress === 100 ? 'teal' : 'blue'} />
                        <Text size="xs">{p.progress}%</Text>
                      </Group>
                    </td>
                    <td>{p.preTest ?? '-'}</td>
                    <td>
                      {p.postTest ?? '-'}
                      {p.passed !== null && (
                        <Text size="xs" color={p.passed ? 'teal' : 'red'}>
                          {p.passed ? 'lulus' : 'belum lulus'}
                        </Text>
                      )}
                    </td>
                    <td>{p.learningHours}</td>
                    <td>{p.rating ?? '-'}</td>
                    <td>{p.certificateLabels.join(', ') || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </ScrollArea>
          {!data.participants.length && <EmptyState icon={<IconUsers size={26} />} title="Belum ada peserta" body="Kelas ini belum memiliki peserta." />}
        </ScrollArea>
      )}
    </Drawer>
  );
}

export default function AnalyticsPage() {
  const scope = useScope();
  const { pathname } = useLocation();
  const base = `/${pathname.split('/')[1]}`;
  const [range, setRange] = useState([null, null]);
  const period = useMemo(() => ({ from: range[0] ? dayjs(range[0]).format('YYYY-MM-DD') : null, to: range[1] ? dayjs(range[1]).format('YYYY-MM-DD') : null }), [range]);
  const { data, isLoading } = useLearningAnalytics(period.from && period.to ? period : {});
  const [tab, setTab] = useState('courses');
  const [q, setQ] = useState('');
  const [courseFilter, setCourseFilter] = useState(null);
  const [classId, setClassId] = useState(null);

  if (isLoading || !data) return <PageLoader />;
  const s = data.summary;
  const ql = q.trim().toLowerCase();
  const courses = data.courses.filter((c) => !ql || c.title.toLowerCase().includes(ql));
  const classes = data.classes.filter((k) => (!courseFilter || k.courseId === courseFilter) && (!ql || `${k.courseTitle} ${k.name}`.toLowerCase().includes(ql)));

  return (
    <>
      <PageHeader
        title="Learning Analytics"
        subtitle={scope.kind === 'vendor' ? 'Kinerja kursus dan kelas yang Anda selenggarakan' : 'Kinerja pembelajaran di entitas dalam cakupan Anda'}
        actions={
          <>
            <DateRangePicker
              placeholder="Semua periode"
              locale="id"
              inputFormat="D MMM YYYY"
              value={range}
              onChange={setRange}
              clearable
              sx={{ width: 260 }}
              aria-label="Periode kelas"
            />
            <Button variant="default" leftIcon={<IconDownload size={16} />} component={Link} to={`${base}/unduhan`}>
              Unduh laporan
            </Button>
          </>
        }
      />
      {data.hasSample && (
        <Alert color="blue" radius="md" mb="lg" icon={<IconInfoCircle size={18} />}>
          Prototype: selain pendaftaran nyata, peserta kelas dilengkapi data contoh sesuai jumlah kursi terisi supaya grafik terisi. Peserta contoh ditandai "contoh" di detail kelas.
        </Alert>
      )}
      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
        <StatCard label="Kursus terbit" value={num(s.courses)} foot={`${num(s.classes)} kelas · ${num(s.runningClasses)} berjalan`} color="blue" icon={<IconBook2 size={20} />} />
        <StatCard label="Peserta" value={num(s.participants)} foot={`${num(s.enrollments)} pendaftaran`} color="teal" icon={<IconUsers size={20} />} />
        <StatCard label="Tingkat penyelesaian" value={`${s.completionRate}%`} foot={`${num(s.completed)} selesai`} color="yellow" icon={<IconSchool size={20} />} />
        <StatCard label="Total Learning Hours" value={`${num(s.learningHours)} jam`} color="gray" icon={<IconClock size={20} />} />
        <StatCard label="Sertifikat terbit" value={num(s.certificates)} color="yellow" icon={<IconCertificate size={20} />} />
        <StatCard label="Rata-rata post-test" value={s.avgScore ?? '-'} foot={s.passRate !== null ? `${s.passRate}% lulus` : 'belum ada nilai'} color="blue" icon={<IconAward size={20} />} />
        <StatCard
          label="Evaluasi Level 1"
          value={data.l1 ? `${Math.round(((data.l1.materi + data.l1.trainer + data.l1.penyelenggaraan) / 3) * 10) / 10} / 5` : '-'}
          foot={data.l1 ? `${data.l1.responses} responden` : 'belum ada evaluasi'}
          color="teal"
          icon={<IconStar size={20} />}
        />
        {data.users ? (
          <StatCard label="Pegawai pernah ikut kursus" value={`${data.users.learned} / ${data.users.total}`} foot={`${data.users.notLearned} belum pernah`} />
        ) : (
          <StatCard label="Kelas berjalan" value={num(s.runningClasses)} />
        )}
      </SimpleGrid>

      <SimpleGrid cols={2} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Surface>
          <SectionLabel>Tren 6 bulan terakhir</SectionLabel>
          <TrendChart data={data.trend} />
        </Surface>
        <Surface>
          <SectionLabel>Status kelas</SectionLabel>
          <DonutChart rows={data.byPhase.map((r) => ({ label: r.label, count: r.value }))} total={s.classes} centerLabel="Kelas" />
        </Surface>
        <Surface>
          <SectionLabel>Kursus per kategori</SectionLabel>
          <DistributionBars rows={data.byCategory.map((r) => ({ label: r.label, count: r.value }))} total={s.courses} />
        </Surface>
        <Surface>
          <SectionLabel>Kelas per metode pembelajaran</SectionLabel>
          <DistributionBars rows={data.byMethod.map((r) => ({ label: r.label, count: r.value }))} total={s.classes} color="teal" />
          {data.l1 && (
            <>
              <SectionLabel mt="lg">Evaluasi Level 1 (skala 5)</SectionLabel>
              <Stack spacing={8}>
                {[
                  ['Materi', data.l1.materi],
                  ['Trainer', data.l1.trainer],
                  ['Penyelenggaraan', data.l1.penyelenggaraan],
                ].map(([label, v]) => (
                  <Box key={label}>
                    <Group position="apart" mb={2}>
                      <Text size="sm">{label}</Text>
                      <Text size="sm" weight={600}>
                        {v}
                      </Text>
                    </Group>
                    <Progress value={(v / 5) * 100} size="lg" radius="xl" color="yellow" />
                  </Box>
                ))}
              </Stack>
            </>
          )}
        </Surface>
      </SimpleGrid>

      <Box mb="md">
        <SegmentTabs
          value={tab}
          onChange={(v) => {
            setTab(v);
            if (v === 'courses') setCourseFilter(null);
          }}
          items={[
            { value: 'courses', label: 'Daftar kursus', count: data.courses.length },
            { value: 'classes', label: 'Daftar kelas', count: data.classes.length },
          ]}
        />
      </Box>
      <Surface p={0}>
        <Group p="md" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder={tab === 'courses' ? 'Cari nama kursus' : 'Cari kursus atau kelas'} value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, minWidth: 220 }} />
          {courseFilter && (
            <Button size="xs" variant="light" onClick={() => setCourseFilter(null)}>
              Kursus: {data.courses.find((c) => c.id === courseFilter)?.title} ✕
            </Button>
          )}
        </Group>
        <ScrollArea>
          {tab === 'courses' ? (
            <Table verticalSpacing={10} horizontalSpacing={16} highlightOnHover sx={{ minWidth: 920 }}>
              <thead>
                <tr>
                  <th>Kursus</th>
                  <th>Kategori</th>
                  <th>Penyelenggara</th>
                  <th>Kelas</th>
                  <th>Peserta</th>
                  <th style={{ width: 170 }}>Penyelesaian</th>
                  <th>LH</th>
                  <th>Nilai</th>
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr
                    key={c.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setCourseFilter(c.id);
                      setTab('classes');
                      setQ('');
                    }}
                  >
                    <td>
                      <Text size="sm" weight={600}>
                        {c.title}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {c.entityName}
                      </Text>
                    </td>
                    <td>{c.category}</td>
                    <td>{c.organizer}</td>
                    <td>{c.classes}</td>
                    <td>{c.participants}</td>
                    <td>
                      <Group spacing={6} noWrap>
                        <Progress value={c.completionRate} size="sm" sx={{ flex: 1 }} color="teal" />
                        <Text size="xs">{c.completionRate}%</Text>
                      </Group>
                    </td>
                    <td>{c.learningHours}</td>
                    <td>{c.avgScore ?? '-'}</td>
                    <td>{c.rating || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <Table verticalSpacing={10} horizontalSpacing={16} highlightOnHover sx={{ minWidth: 980 }}>
              <thead>
                <tr>
                  <th>Kelas</th>
                  <th>Metode</th>
                  <th>Jadwal</th>
                  <th>Status</th>
                  <th>Peserta / kuota</th>
                  <th style={{ width: 160 }}>Penyelesaian</th>
                  <th>LH</th>
                  <th>Nilai</th>
                  <th>Eval. L1</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((k) => (
                  <tr key={k.id} style={{ cursor: 'pointer' }} onClick={() => setClassId(k.id)}>
                    <td>
                      <Text size="sm" weight={600}>
                        {k.courseTitle}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {k.name}
                      </Text>
                    </td>
                    <td>{k.method}</td>
                    <td>
                      <Text size="xs">
                        {formatDate(k.startDate)} – {formatDate(k.endDate)}
                      </Text>
                    </td>
                    <td>
                      <Badge color={PHASE[k.phase].color} variant="light" sx={{ textTransform: 'none' }}>
                        {PHASE[k.phase].label}
                      </Badge>
                    </td>
                    <td>
                      {k.participants} / {k.quota}
                    </td>
                    <td>
                      <Group spacing={6} noWrap>
                        <Progress value={k.completionRate} size="sm" sx={{ flex: 1 }} color="teal" />
                        <Text size="xs">{k.completionRate}%</Text>
                      </Group>
                    </td>
                    <td>{k.learningHours}</td>
                    <td>{k.avgScore ?? '-'}</td>
                    <td>{k.avgRating ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </ScrollArea>
        {((tab === 'courses' && !courses.length) || (tab === 'classes' && !classes.length)) && (
          <EmptyState icon={<IconBook2 size={26} />} title="Tidak ada data" body="Ubah periode atau kata pencarian." />
        )}
      </Surface>
      <ClassDrawer id={classId} onClose={() => setClassId(null)} />
    </>
  );
}
