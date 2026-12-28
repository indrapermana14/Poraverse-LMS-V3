import { useState } from 'react';
import { Badge, Box, Button, Drawer, Group, SegmentedControl, Select, Stack, Table, Text, TextInput } from '@mantine/core';
import dayjs from 'dayjs';
import { IconExternalLink, IconSearch, IconSquarePlus, IconStarFilled } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useCourses, useCreateSubmission, useScope, useSubmissions } from '@/data/hooks';
import { StartBlocked, useCanStartNew } from '@/components/VendorAccess';
import { isOffline } from '@/data/travelData';
import ClassTravel from '@/modules/travel/ClassTravel';
import { isEval3Class } from '@/data/eval3Data';
import Eval3Results from '@/modules/eval3/Eval3Results';
import ParticipantManager from '@/modules/classops/ParticipantManager';
import AttendancePanel, { confirmLeaveAttendance } from '@/modules/classops/AttendancePanel';
import BillingDownload from '@/modules/classops/BillingDownload';
import { CONTENT_STATUS, METHODS, courseContentReady, seatsText } from '@/data/rules';
import { formatDateRange, formatMinutes, rupiah } from '@/data/format';
import { CoverArt, EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { QubisaTag } from '@/modules/qubisa/QubisaBits';

// Tahap kelas dari jadwalnya.
export const CLASS_PHASE = {
  UPCOMING: { label: 'Akan datang', color: 'blue' },
  RUNNING: { label: 'Berjalan', color: 'teal' },
  DONE: { label: 'Selesai', color: 'gray' },
  SELF: { label: 'Tanpa jadwal', color: 'grape' },
};
export function classPhase(k, today = dayjs().format('YYYY-MM-DD')) {
  if (!k.startDate) return 'SELF';
  if (k.startDate > today) return 'UPCOMING';
  if (!k.noEndDate && k.endDate && k.endDate < today) return 'DONE';
  return 'RUNNING';
}

// `onPeople`, `onEval`, `onTravel` opsional: tanpa itu tombolnya tidak tampil (dipakai juga di Semua Kursus Corpu).
export function CourseClassTable({ course, classes = course.classes, onEval, onTravel, onPeople }) {
  return (
    // Digulir ke samping di layar sempit, bukan membuat halaman melebar.
    <Box sx={{ overflowX: 'auto' }}>
    <Table verticalSpacing={10} horizontalSpacing={14} fontSize="sm" sx={{ minWidth: 820, '& thead th': { color: '#667085', fontWeight: 600 } }}>
      <thead>
        <tr>
          <th>Kelas</th>
          <th>Metode</th>
          <th>Jadwal</th>
          <th>Status</th>
          <th>Terisi</th>
          <th>Harga</th>
          <th>Learning Hours</th>
          <th>Materi</th>
        </tr>
      </thead>
      <tbody>
        {classes.map((k) => (
          <tr key={k.id}>
            <td>
              <Text weight={600}>{k.name}</Text>
              {/* Freeze dari Admin Corpu (catatan user 2026-12-09): Vendor perlu tahu kelasnya ditutup sementara. */}
              {k.frozen && (
                <Badge mt={4} size="xs" color="yellow" variant="light" sx={{ textTransform: 'none' }} title={k.stateReason || undefined}>
                  Freeze: ditutup sementara
                </Badge>
              )}
              {k.frozen && k.stateReason && (
                <Text size="xs" color="dimmed">
                  Alasan: {k.stateReason}
                </Text>
              )}
              {onPeople && (
                <Button size="xs" compact variant="light" mt={4} onClick={() => onPeople(k)}>
                  Peserta dan absensi
                </Button>
              )}
              {onEval && isEval3Class(k) && (
                <Button size="xs" compact variant="light" mt={4} onClick={() => onEval(k)}>
                  Hasil Evaluasi Level 3
                </Button>
              )}
              {onTravel && isOffline(k.method) && k.city && (
                <Button size="xs" compact variant="light" mt={4} onClick={() => onTravel(k)}>
                  Perjalanan dinas
                </Button>
              )}
              <Group spacing={4} mt={2}>
                <Text size="xs" color="dimmed">
                  Batch {k.batch}
                </Text>
                {k.sampleMaterial && (
                  <Badge size="xs" color="gray" variant="outline" sx={{ textTransform: 'none' }}>
                    Materi contoh
                  </Badge>
                )}
                {k.needApproval && (
                  <Badge size="xs" color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                    Perlu persetujuan
                  </Badge>
                )}
              </Group>
            </td>
            <td>{METHODS[k.method]?.label}</td>
            <td>{formatDateRange(k.startDate, k.endDate)}</td>
            <td>
              {k.salesResult?.result === 'CANCELLED' ? (
                <Badge size="sm" color="gray" variant="light" sx={{ textTransform: 'none' }} title={k.salesResult.reason}>
                  Dibatalkan otomatis
                </Badge>
              ) : (
                <Badge size="sm" color={CLASS_PHASE[classPhase(k)].color} variant="light" sx={{ textTransform: 'none' }}>
                  {CLASS_PHASE[classPhase(k)].label}
                </Badge>
              )}
            </td>
            <td>{seatsText(k)}</td>
            <td>{rupiah(k.price)}</td>
            <td>{k.contentStatus === 'READY' ? formatMinutes(k.chapters.reduce((s, c) => s + (Number(c.minutes) || 0), 0)) : '-'}</td>
            <td>
              <Badge size="sm" color={CONTENT_STATUS[k.contentStatus]?.color} variant="light" sx={{ textTransform: 'none' }}>
                {CONTENT_STATUS[k.contentStatus]?.label}
              </Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
    </Box>
  );
}

export default function VendorCourses() {
  const navigate = useNavigate();
  const { data, isLoading } = useCourses();
  const { vendorId } = useScope();
  const subs = useSubmissions({ vendorId });
  const create = useCreateSubmission();
  const canStartNew = useCanStartNew();
  const [evalClass, setEvalClass] = useState(null);
  const [tripClass, setTripClass] = useState(null);
  const [peopleClass, setPeopleClass] = useState(null);
  const [peopleView, setPeopleView] = useState('daftar'); // 'daftar' | 'absensi'
  const [attDirty, setAttDirty] = useState(false); // absensi belum disimpan
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(null);
  const openPeople = (k) => {
    setPeopleView('daftar');
    setPeopleClass(k);
  };
  // Absensi yang belum disimpan ditanyakan dulu sebelum panel ditutup.
  const closePeople = () => confirmLeaveAttendance(attDirty) && setPeopleClass(null);
  if (isLoading || subs.isLoading) return <PageLoader />;
  const mine = data.filter((c) => c.vendorId === vendorId);
  // Satu pengajuan kelas berjalan per kursus: tombol menjadi Buka.
  const pendingByCourse = {};
  (subs.data || [])
    .filter((s) => s.type === 'CLASS' && ['DRAFT', 'IN_REVIEW', 'REVISION'].includes(s.status))
    .forEach((s) => {
      pendingByCourse[s.courseId] = s;
    });
  // Cari nama kursus atau kelas; status menyaring kelas (jadwal, materi) atau kursus (pengajuan berjalan).
  const term = q.trim().toLowerCase();
  const classOk = (k) => {
    if (!status || status === 'pending') return true;
    const [kind, v] = status.split(':');
    return kind === 'phase' ? classPhase(k) === v : k.contentStatus === v;
  };
  const shown = mine
    .filter((c) => status !== 'pending' || pendingByCourse[c.id])
    .map((c) => {
      const titleHit = !term || c.title.toLowerCase().includes(term);
      const classes = c.classes.filter((k) => classOk(k) && (titleHit || k.name.toLowerCase().includes(term)));
      return { c, classes, show: classes.length > 0 || (titleHit && (!status || status === 'pending')) };
    })
    .filter((x) => x.show);
  const filtered = !!(term || status);
  const statusData = [
    ...Object.entries(CLASS_PHASE).map(([v, x]) => ({ value: `phase:${v}`, label: x.label, group: 'Jadwal kelas' })),
    ...Object.entries(CONTENT_STATUS).map(([v, x]) => ({ value: `content:${v}`, label: x.label, group: 'Materi kelas' })),
    { value: 'pending', label: 'Ada pengajuan kelas berjalan', group: 'Pengajuan' },
  ];

  return (
    <>
      <PageHeader title="Kursus Saya" subtitle="Kursus yang sudah terbit dan kelasnya. Ajukan kelas baru dari sini: data kursus diwarisi, cukup isi jadwal kelas." />
      {!canStartNew && <StartBlocked />}
      <Group mb="md" spacing="sm">
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari nama kursus atau nama kelas"
          aria-label="Cari nama kursus atau nama kelas"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ flex: 1, flexGrow: '1 !important', minWidth: 240 }}
        />
        <Select placeholder="Semua status" aria-label="Status" data={statusData} value={status} onChange={setStatus} clearable withinPortal sx={{ width: 280, maxWidth: '100%' }} />
      </Group>
      {filtered && (
        <Group spacing="sm" mb="sm">
          <Text size="sm" color="dimmed">
            {shown.length} kursus · {shown.reduce((n, x) => n + x.classes.length, 0)} kelas cocok
          </Text>
          <Button size="xs" compact variant="subtle" onClick={() => { setQ(''); setStatus(null); }}>
            Hapus saringan
          </Button>
        </Group>
      )}
      {shown.length === 0 && (
        <Surface>
          <EmptyState title="Tidak ada kursus atau kelas yang cocok" body="Ubah kata kunci atau status." />
        </Surface>
      )}
      <Stack spacing="lg">
        {shown.map(({ c, classes }) => (
          <Surface key={c.id}>
            <Group align="flex-start" spacing="lg">
              <Box sx={{ width: 200, flexShrink: 0 }}>
                <CoverArt cover={c.cover} title={c.title} height={110} label={c.category} />
              </Box>
              <Box sx={{ flex: '1 1 280px', flexGrow: '1 !important', minWidth: 0 }}>
                <Group position="apart" align="flex-start">
                  <Box>
                    <Text weight={700} size="lg">
                      {c.title}
                    </Text>
                    {c.source === 'QUBISA' && <QubisaTag sx={{ marginTop: 4 }} />}
                    {!c.frozen && !courseContentReady(c.classes) && (
                      <Badge mt={4} color="orange" variant="light" sx={{ textTransform: 'none' }}>
                        Materi belum siap
                      </Badge>
                    )}
                    {c.frozen && (
                      <Box mt={4}>
                        <Badge color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                          Freeze: ditutup sementara oleh Admin Corpu
                        </Badge>
                        <Text size="xs" color="dimmed" mt={2}>
                          Tidak tampil di katalog dan tidak bisa didaftari; peserta terdaftar tetap belajar. Kelas baru belum bisa diajukan.{c.stateReason ? ` Alasan: ${c.stateReason}` : ''}
                        </Text>
                      </Box>
                    )}
                    <Group spacing={10} mt={4}>
                      <Text size="sm" color="dimmed">
                        {c.level || 'Semua tingkat'} · {c.enrolledCount.toLocaleString('id-ID')} peserta
                      </Text>
                      {c.ratingCount > 0 && (
                        <Group spacing={4}>
                          <IconStarFilled size={14} color="#F79009" />
                          <Text size="sm" weight={600}>
                            {c.rating}
                          </Text>
                        </Group>
                      )}
                    </Group>
                  </Box>
                  <Group spacing="xs">
                    <Button
                      size="xs"
                      variant="default"
                      rightIcon={<IconExternalLink size={14} />}
                      onClick={() => navigate(`/belajar/kursus/${c.id}`)}
                    >
                      Lihat di katalog
                    </Button>
                    {c.source === 'QUBISA' ? (
                      <Button size="xs" variant="light" onClick={() => navigate(`/vendor/qubisa/kursus/${c.id}`)}>
                        Kelola kursus Qubisa
                      </Button>
                    ) : pendingByCourse[c.id] ? (
                      <Group spacing={6} noWrap>
                        <Badge color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                          Ada pengajuan kelas berjalan
                        </Badge>
                        <Button
                          size="xs"
                          variant="light"
                          onClick={() => {
                            const p = pendingByCourse[c.id];
                            navigate(['DRAFT', 'REVISION'].includes(p.status) ? `/vendor/pengajuan/${p.id}/ubah` : `/vendor/pengajuan/${p.id}`);
                          }}
                        >
                          Buka
                        </Button>
                      </Group>
                    ) : (
                      <Button
                        size="xs"
                        leftIcon={<IconSquarePlus size={14} />}
                        loading={create.isLoading && create.variables?.courseId === c.id}
                        disabled={!canStartNew || !!c.frozen}
                        title={c.frozen ? 'Kursus sedang Freeze. Kelas baru bisa diajukan setelah Admin Corpu mengaktifkannya kembali.' : undefined}
                        onClick={() =>
                          create.mutate(
                            { type: 'CLASS', courseId: c.id },
                            { onSuccess: (id) => navigate(`/vendor/pengajuan/${id}/ubah`) },
                          )
                        }
                      >
                        Ajukan kelas baru
                      </Button>
                    )}
                  </Group>
                </Group>
                <Box mt="md">
                  {classes.length > 0 ? (
                    <CourseClassTable course={c} classes={classes} onEval={setEvalClass} onTravel={setTripClass} onPeople={openPeople} />
                  ) : (
                    <Text size="sm" color="dimmed">
                      {c.classes.length ? 'Tidak ada kelas yang cocok dengan saringan.' : 'Belum ada kelas.'}
                    </Text>
                  )}
                  {filtered && classes.length < c.classes.length && classes.length > 0 && (
                    <Text size="xs" color="dimmed" mt={4}>
                      Menampilkan {classes.length} dari {c.classes.length} kelas.
                    </Text>
                  )}
                </Box>
              </Box>
            </Group>
          </Surface>
        ))}
      </Stack>
      <Drawer opened={!!evalClass} onClose={() => setEvalClass(null)} position="right" size="min(980px, 100vw)" padding="lg" title={<Text weight={700}>Evaluasi Level 3 · {evalClass?.name}</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
        {evalClass && <Eval3Results classId={evalClass.id} />}
      </Drawer>
      <Drawer opened={!!tripClass} onClose={() => setTripClass(null)} position="right" size="min(1040px, 100vw)" padding="lg" title={<Text weight={700}>Perjalanan dinas · {tripClass?.name}</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
        {tripClass && <ClassTravel classId={tripClass.id} />}
      </Drawer>
      <Drawer opened={!!peopleClass} onClose={closePeople} position="right" size="min(1100px, 100vw)" padding="lg" title={<Text weight={700}>Peserta dan absensi · {peopleClass?.name}</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
        {peopleClass && (
          <>
            <Group mb="md" spacing="sm">
              <SegmentedControl
                value={peopleView}
                onChange={(v) => confirmLeaveAttendance(attDirty) && setPeopleView(v)}
                data={[
                  { value: 'daftar', label: 'Daftar peserta' },
                  { value: 'absensi', label: 'Absensi' },
                ]}
              />
              <BillingDownload classId={peopleClass.id} unsaved={attDirty} />
            </Group>
            {peopleView === 'absensi' ? <AttendancePanel classId={peopleClass.id} onDirtyChange={setAttDirty} /> : <ParticipantManager classId={peopleClass.id} />}
          </>
        )}
      </Drawer>
    </>
  );
}
