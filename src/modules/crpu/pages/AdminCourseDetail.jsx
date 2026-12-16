import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Drawer,
  Group,
  Image,
  Modal,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Timeline,
} from '@mantine/core';
import { IconArrowLeft, IconExternalLink, IconPencil, IconPlayerPause, IconPlus, IconUsers } from '@tabler/icons-react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  useAdminCourse,
  useCreateSubmission,
  useCuration,
  useCurrentUser,
  useUpdateClass,
  useUpdateCourse,
} from '@/data/hooks';
import { CONTENT_STATUS, METHODS, STATUS, classContentReady, courseContentReady, missingClassFields, missingCourseFields, publishState, seatsText } from '@/data/rules';
import { STATE_ACTIONS, StateDialog, StateMenu, actionsFor } from '@/components/PublishState';
import ClassEditor from '@/modules/vendor/components/ClassEditor';
import { hasTarget } from '@/data/classOptions';
import { formatDateRange, formatDateTime, rupiah } from '@/data/format';
import CourseFacts, { PublishStatus, hoursText, outcomeText, periodText } from '@/components/CourseFacts';
import { ClassSummary, CourseSummary } from '@/components/SubmissionSummary';
import ForumPanel from '@/modules/forum/ForumPanel';
import { CoverArt, EmptyState, PageLoader, SectionLabel, StatusBadge, SegmentTabs, Surface } from '@/components/ui';
import TargetPeople from '@/components/TargetPeople';
import { WalletPicker } from '@/modules/vendor/components/ClassAttributeInputs';
import { WALLET_PAYMENT_STATUS } from '@/data/opsApi';
import { isEval3Class } from '@/data/eval3Data';
import { isOffline } from '@/data/travelData';
import ClassTravel from '@/modules/travel/ClassTravel';
import Eval3Course from '@/modules/eval3/Eval3Course';
import { ItemModal } from './Recommendations';
import { CURATION_LISTS } from '@/data/curationApi';
import CourseForm from '@/modules/vendor/components/CourseForm';
import ContentTable from '@/modules/content/ContentTable';
import ParticipantManager from '@/modules/classops/ParticipantManager';
import AttendancePanel, { confirmLeaveAttendance } from '@/modules/classops/AttendancePanel';
import { QubisaChangesPanel, QubisaClassTable, QubisaParticipants } from '@/modules/qubisa/QubisaCoursePanel';
import { QubisaTag } from '@/modules/qubisa/QubisaBits';

// Lebar minimum supaya kolom tidak terhimpit; pembungkus menggulir ke samping.
const tableSx = {
  minWidth: 1080,
  '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
};

function CourseDrawer({ course, opened, onClose }) {
  const update = useUpdateCourse();
  const [value, setValue] = useState(course);
  const [showErrors, setShowErrors] = useState(false);
  useEffect(() => {
    setValue(course);
    setShowErrors(false);
  }, [course, opened]);
  const missing = missingCourseFields(value);
  const save = () => {
    setShowErrors(true);
    if (!missing.length) update.mutate({ id: course.id, patch: value }, { onSuccess: onClose });
  };
  return (
    <Drawer opened={opened} onClose={onClose} position="right" size={760} padding="lg" title={<Text weight={700}>Ubah info kursus</Text>}>
      <Box sx={{ height: 'calc(100vh - 140px)', overflowY: 'auto', paddingRight: 8 }}>
        <CourseForm value={value} onChange={setValue} notes={[]} showErrors={showErrors} />
      </Box>
      <Group position="right" mt="md">
        {showErrors && missing.length > 0 && (
          <Text size="sm" color="red" sx={{ flex: 1, flexGrow: '1 !important' }}>
            Lengkapi dulu: {missing.map((m) => m.label).join(', ')}
          </Text>
        )}
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button loading={update.isLoading} onClick={save}>
          Simpan perubahan
        </Button>
      </Group>
    </Drawer>
  );
}

// Kelas terbit hanya boleh diganti wallet-nya bila pembayarannya ditolak approver.
function WalletModal({ cls, onClose }) {
  const update = useUpdateClass();
  const [walletId, setWalletId] = useState('');
  useEffect(() => setWalletId(''), [cls]);
  return (
    <Modal opened={!!cls} onClose={onClose} centered radius="md" title={<Text weight={700}>Ganti wallet pembayar</Text>}>
      {cls && (
        <Stack spacing="md">
          <Alert color="red" radius="md" title="Pembayaran dari wallet ditolak approver">
            {cls.walletPayment.note ? `Alasan: ${cls.walletPayment.note}. ` : ''}Pilih wallet lain; permintaan pembayaran baru dikirim ke approver. Isian kelas lainnya tetap terkunci.
          </Alert>
          <WalletPicker cls={{ ...cls, walletId }} onChange={(p) => setWalletId(p.walletId)} />
          <Group position="right">
            <Button variant="default" onClick={onClose}>
              Batal
            </Button>
            <Button disabled={!walletId} loading={update.isLoading} onClick={() => update.mutate({ id: cls.id, patch: { walletId } }, { onSuccess: onClose })}>
              Simpan wallet
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

// Kelas atau kursus yang sedang Freeze boleh diubah datanya (catatan user 2026-12-09):
// data kelas, jadwal, peserta target, dan trainer. Harga dan pembayaran tetap terkunci.
function ClassDrawer({ cls, course, onClose }) {
  const update = useUpdateClass();
  const [value, setValue] = useState(null);
  const [showErrors, setShowErrors] = useState(false);
  useEffect(() => {
    // Kelas lama tanpa metode pembayaran dianggap Individual Wallet.
    setValue(cls ? { ...cls, key: cls.id, paymentMethod: cls.paymentMethod || 'IW', hasPreTest: !!cls.preTest, hasPostTest: !!cls.postTest } : null);
    setShowErrors(false);
  }, [cls]);
  // Kelas yang sudah punya peserta tidak bisa ganti metode pembayaran. Pembayaran wallet
  // yang sudah disetujui boleh diubah: saldonya dikembalikan dulu (dikonfirmasi user
  // 2026-12-09), kecuali kelasnya sudah selesai: saldo tidak dikembalikan, isiannya terkunci.
  const paid = !!cls?.walletPayment?.txId && cls.walletPayment.status === 'PAID';
  const spent = paid && cls?.facts?.phase === 'DONE';
  const frozen = !!(cls?.frozen || course?.frozen);
  const lock = spent ? 'paid' : cls?.participants?.length ? 'method' : false;
  const missing = value
    ? [
        ...missingClassFields(value),
        ...(!value.paymentMethod ? [{ field: 'paymentMethod', label: 'Metode pembayaran' }] : []),
        ...(value.paymentMethod === 'CW' && !hasTarget(value) ? [{ field: 'target', label: 'Target Wajib Kelas (wajib untuk Corporate Wallet)' }] : []),
        ...(['CW', 'GW', 'EW'].includes(value.paymentMethod) && !value.walletId ? [{ field: 'walletId', label: 'Wallet pembayar' }] : []),
      ]
    : [];
  const save = () => {
    setShowErrors(true);
    if (!missing.length) update.mutate({ id: cls.id, patch: value }, { onSuccess: onClose });
  };

  return (
    <Drawer opened={!!cls} onClose={onClose} position="right" size={820} padding="lg" title={<Text weight={700}>Ubah kelas</Text>}>
      {value && (
        <>
          <Box sx={{ height: 'calc(100vh - 140px)', overflowY: 'auto', paddingRight: 8 }}>
            <Stack spacing="md">
              <Alert color={frozen ? 'yellow' : 'blue'} radius="md" icon={frozen ? <IconPlayerPause size={18} /> : <IconPencil size={18} />} title={frozen ? 'Kelas sedang Freeze' : 'Kelas sudah terbit'}>
                {frozen ? '' : 'Perubahan langsung berlaku: kelas tetap tampil di katalog dan bisa didaftari. '}
                {spent
                  ? 'Data kelas, peserta target, trainer, dan harga katalog bisa diubah. Materi diubah lewat tab Materi.'
                  : 'Data kelas, jadwal, peserta target, trainer, harga, dan pembayaran bisa diubah. Materi diubah lewat tab Materi.'}
                {spent
                  ? ' Kelas ini sudah selesai dan pembayarannya sudah dipotong dari wallet: saldo tidak dikembalikan, jadi jadwal, metode pembayaran, wallet pembayar, dan Harga Vendor terkunci.'
                  : lock
                    ? ' Metode pembayaran terkunci karena kelas ini sudah punya peserta; harga baru hanya berlaku untuk pendaftar berikutnya.'
                    : ''}
                {spent
                  ? ''
                  : paid
                  ? ` Pembayaran kelas ini sudah disetujui. Bila ${lock ? 'wallet pembayar atau Harga Vendor' : 'metode pembayaran, wallet pembayar, atau Harga Vendor'} diubah, ${rupiah(cls.walletPayment.amount)} dikembalikan ke wallet lama dan permintaan pembayaran baru dikirim ke approver.`
                  : ['CW', 'GW', 'EW'].includes(value.paymentMethod)
                    ? ' Bila wallet pembayar atau Harga Vendor diubah, permintaan pembayaran lama dibatalkan dan yang baru dikirim ke approver.'
                    : ''}
              </Alert>
              <ClassEditor
                value={value}
                index={0}
                onChange={setValue}
                canRemove={false}
                lockBatch
                lockPayment={lock}
                showErrors={showErrors}
                requireDetail={false}
                vendorId={course.organizerType === 'vendor' ? course.vendorId : null}
                organizerType={course.organizerType}
                maker={course.organizerType === 'vendor' ? 'Vendor' : 'Admin Corpu'}
                courseFunctions={course.jobFunctions ?? [course.jobFunction].filter(Boolean)}
              />
            </Stack>
          </Box>
          <Group position="right" mt="md">
            {showErrors && missing.length > 0 && (
              <Text size="sm" color="red" sx={{ flex: 1, flexGrow: '1 !important' }}>
                Lengkapi dulu: {missing.map((m) => m.label).join(', ')}
              </Text>
            )}
            <Button variant="default" onClick={onClose}>
              Batal
            </Button>
            <Button loading={update.isLoading} onClick={save}>
              Simpan perubahan
            </Button>
          </Group>
        </>
      )}
    </Drawer>
  );
}

function ClassDetailDrawer({ cls, course, onClose }) {
  const [peopleOpen, setPeopleOpen] = useState(false);
  useEffect(() => setPeopleOpen(false), [cls]);
  return (
    <Drawer opened={!!cls} onClose={onClose} position="right" size={760} padding="lg" title={<Text weight={700}>Detail kelas</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
      {cls && (
        <Stack spacing="lg">
          <Box>
            <Text weight={700} size="lg">
              {cls.name}
            </Text>
            <Text size="sm" color="dimmed">
              {course.title} · Batch {cls.batch}
            </Text>
          </Box>
          <Box>
            <SectionLabel>Gambar kelas</SectionLabel>
            {cls.images?.length ? (
              <SimpleGrid cols={Math.min(cls.images.length, 3)} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
                {cls.images.map((img, i) => (
                  <Box key={img.id}>
                    <Image src={img.dataUrl} height={cls.images.length === 1 ? 260 : 150} fit="cover" radius="md" alt={img.name} />
                    <Text size="xs" color="dimmed" mt={4} lineClamp={1}>
                      {i === 0 ? 'Banner utama · ' : ''}
                      {img.name}
                    </Text>
                  </Box>
                ))}
              </SimpleGrid>
            ) : (
              <>
                {/* Sama dengan yang dilihat peserta: tanpa gambar, sampul kursus yang tampil. */}
                <CoverArt cover={course.cover} title={course.title} label={course.category} height={220} />
                <Text size="xs" color="dimmed" mt={4}>
                  Sampul kursus, karena kelas ini belum memiliki gambar.
                </Text>
              </>
            )}
          </Box>
          <CourseFacts archived={cls.archived} frozen={cls.frozen || course.frozen} contentReady={classContentReady(cls)} facts={cls.facts} />
          <Text size="xs" color="dimmed">
            {!cls.archived && !course.archived
              ? 'Isian kelas bisa diubah lewat tombol Ubah di daftar kelas.'
              : 'Kelas atau kursusnya diarsipkan, jadi isiannya tidak bisa diubah. Pulihkan dulu bila datanya perlu diubah.'}
          </Text>
          {cls.targetInfo && (
            <Group position="apart" p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
              <Box>
                <Text size="sm" weight={700}>
                  Target Wajib Kelas · {cls.targetInfo.total} orang
                </Text>
                <Text size="xs" color="dimmed">
                  {cls.targetInfo.sources.join(' · ')}
                </Text>
              </Box>
              <Button size="xs" variant="light" leftIcon={<IconUsers size={16} />} onClick={() => setPeopleOpen(true)}>
                Lihat daftar peserta
              </Button>
              <TargetPeople opened={peopleOpen} onClose={() => setPeopleOpen(false)} cls={cls} />
            </Group>
          )}
          <Box>
            <SectionLabel>Data kelas</SectionLabel>
            <ClassSummary cls={{ ...cls, images: [], hasPreTest: !!cls.preTest, hasPostTest: !!cls.postTest, materialMode: cls.materialMode || (cls.subconId ? 'subcon' : 'self') }} vendorId={course.organizerType === 'vendor' ? course.vendorId : null} />
          </Box>
          <Box>
            <SectionLabel>Diwarisi dari kursus</SectionLabel>
            <Stack spacing="sm">
              {[
                ['Dasar pembuatan kursus', course.fundamental],
                ['Hasil yang diharapkan', outcomeText(course.outcomes)],
                ['Tujuan kursus', course.objective],
                ['Catatan procurement', course.procurementNote],
              ].map(([label, v]) => (
                <Box key={label}>
                  <Text size="xs" color="dimmed" weight={500}>
                    {label}
                  </Text>
                  <Text size="sm" sx={{ whiteSpace: 'pre-line' }}>
                    {v || '-'}
                  </Text>
                </Box>
              ))}
            </Stack>
          </Box>
        </Stack>
      )}
    </Drawer>
  );
}

export default function AdminCourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const user = useCurrentUser();
  const { data: course, isLoading, error } = useAdminCourse(id);
  const create = useCreateSubmission();
  const [editCourse, setEditCourse] = useState(false);
  const [editClass, setEditClass] = useState(null);
  const [walletClass, setWalletClass] = useState(null);
  const [viewClass, setViewClass] = useState(null);
  const [fundClass, setFundClass] = useState(null);
  const { data: curation } = useCuration();
  const [confirm, setConfirm] = useState(null); // {kind, id, name, action}
  const [classFilter, setClassFilter] = useState(null);
  const [peopleView, setPeopleView] = useState('daftar'); // 'daftar' | 'absensi'
  const [attDirty, setAttDirty] = useState(false); // absensi belum disimpan
  const tab = params.get('tab') || 'kelas';

  if (isLoading) return <PageLoader />;
  // Kursus entitas lain (Admin Corpu Entitas) atau kursus yang tidak ada: jelaskan, jangan diam-diam pindah halaman.
  if (error)
    return (
      <EmptyState
        title="Kursus tidak bisa dibuka"
        body={error.message}
        action={
          <Button component={Link} to="/crpu/kursus" variant="default">
            Kembali ke Semua Kursus
          </Button>
        }
      />
    );
  if (!course) return <Navigate to="/crpu/kursus" replace />;
  const activeClasses = course.classes.filter((k) => !k.archived);
  const state = publishState(course);
  const contentReady = courseContentReady(course.classes);
  // Freeze di kursus berlaku untuk semua kelasnya; Freeze di kelas hanya untuk kelas itu.
  // Kelas terbit bisa diubah tanpa Freeze (dikonfirmasi user 2026-12-09); yang diarsipkan tidak.
  const editable = (k) => !k.archived && !course.archived;
  const tripClasses = course.classes.filter((k) => isOffline(k.method) && k.city);
  const tripClass = tripClasses.find((k) => k.id === params.get('kelas')) || tripClasses[0];
  const evalClasses = course.classes.filter(isEval3Class);
  const peopleClass = course.classes.find((k) => k.id === (classFilter || params.get('kelas'))) || activeClasses[0] || course.classes[0];
  // Kursus Qubisa: materi, tes, forum, dan info kursus dikelola Qubisa (keputusan user 2026-12-10).
  const qb = course.source === 'QUBISA';

  const addClass = () =>
    create.mutate(
      { type: 'CLASS', courseId: course.id, actor: 'admin', adminRole: user.role, entityId: user.entityId },
      { onSuccess: (sid) => navigate(`/crpu/buat/${sid}`) },
    );

  return (
    <>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate('/crpu/kursus')}>
        Semua Kursus
      </Button>
      <Surface mb="lg">
        <Group position="apart" align="flex-start">
          <Box sx={{ minWidth: 0, flex: '1 1 320px', flexGrow: '1 !important' }}>
            <Group spacing={8} mb={4}>
              <Badge variant="outline" sx={{ textTransform: 'none' }}>
                {course.entityName}
              </Badge>
              {qb && <QubisaTag />}
              {course.archived && (
                <Badge color="gray" sx={{ textTransform: 'none' }}>
                  Diarsipkan
                </Badge>
              )}
              {state === 'ACTIVE' && !contentReady && (
                <Badge color="orange" sx={{ textTransform: 'none' }}>
                  Materi belum siap
                </Badge>
              )}
              {state === 'FROZEN' && (
                <Badge color="yellow" sx={{ textTransform: 'none' }}>
                  Freeze
                </Badge>
              )}
            </Group>
            <Text weight={700} sx={{ fontSize: 24 }}>
              {course.title}
            </Text>
            <Text size="sm" color="dimmed">
              Penyelenggara: {course.vendorName} · {activeClasses.length} kelas aktif · {periodText(course.facts)} · {hoursText(course.facts)} LH
            </Text>
          </Box>
          <Group spacing="xs">
            {!qb && (
            <Button variant="default" leftIcon={<IconPencil size={16} />} onClick={() => setEditCourse(true)}>
              Ubah info
            </Button>
            )}
            {!qb && (
            <Button
              variant="default"
              leftIcon={<IconPlus size={16} />}
              onClick={addClass}
              loading={create.isLoading}
              disabled={state === 'FROZEN'}
              title={state === 'FROZEN' ? 'Kursus sedang Freeze. Aktifkan kembali kursusnya sebelum menambah kelas.' : undefined}
            >
              Tambah kelas
            </Button>
            )}
            {actionsFor(state).map((key) => {
              const a = STATE_ACTIONS[key];
              return (
                <Button key={key} variant="default" leftIcon={<a.icon size={16} />} onClick={() => setConfirm({ kind: 'course', id: course.id, name: course.title, action: key })}>
                  {a.label}
                </Button>
              );
            })}
            {state === 'ACTIVE' && (
              <Button variant="subtle" rightIcon={<IconExternalLink size={16} />} onClick={() => navigate(`/belajar/kursus/${course.id}`)}>
                Lihat di katalog
              </Button>
            )}
          </Group>
        </Group>
      </Surface>

      {state !== 'ACTIVE' && (
        <Alert mb="lg" radius="md" color={state === 'FROZEN' ? 'yellow' : 'gray'} icon={state === 'FROZEN' ? <IconPlayerPause size={18} /> : undefined} title={state === 'FROZEN' ? 'Kursus sedang Freeze' : 'Kursus diarsipkan'}>
          {state === 'FROZEN'
            ? 'Tidak tampil di katalog dan tidak bisa didaftari; peserta terdaftar tetap belajar. Data semua kelasnya bisa diubah lewat tombol Ubah di tab Kelas. Kelas baru belum bisa ditambah atau diterbitkan.'
            : 'Tidak tampil di katalog dan tidak bisa didaftari; peserta terdaftar tetap bisa menyelesaikan kelasnya.'}
          {course.stateReason ? ` Alasan: ${course.stateReason}` : ''}
          {state === 'FROZEN' && course.frozenAt ? ` (${course.frozenBy || 'Admin Corpu'}, ${formatDateTime(course.frozenAt)})` : ''}
        </Alert>
      )}

      {qb && <QubisaChangesPanel courseId={course.id} />}

      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={(v) => confirmLeaveAttendance(attDirty) && setParams({ tab: v }, { replace: true })}
          items={[
            { value: 'info', label: 'Informasi' },
            { value: 'kelas', label: 'Kelas', count: course.classes.length },
            { value: 'peserta', label: 'Peserta', count: course.classes.reduce((s, k) => s + k.participants.length, 0) },
            ...(evalClasses.length ? [{ value: 'evaluasi', label: 'Evaluasi Level 3' }] : []),
            ...(tripClasses.length ? [{ value: 'perjalanan', label: 'Perjalanan dinas' }] : []),
            ...(qb
              ? []
              : [
                  { value: 'materi', label: 'Materi', count: activeClasses.filter((k) => k.contentStatus !== 'READY').length || undefined },
                  { value: 'forum', label: 'Forum' },
                ]),
            { value: 'riwayat', label: 'Riwayat' },
          ]}
        />
      </Box>

      {tab === 'info' && (
        <Surface>
          <SectionLabel>Status dan riwayat terbit</SectionLabel>
          <Box mb="xl">
            <CourseFacts archived={course.archived} frozen={course.frozen} contentReady={contentReady} facts={course.facts} />
          </Box>
          <SectionLabel>Data kursus</SectionLabel>
          <CourseSummary course={{ ...course, procurementNote: course.procurementNote || '-' }} />
        </Surface>
      )}

      {tab === 'kelas' && course.pending.length > 0 && (
        <Surface mb="lg">
          <SectionLabel>Kelas belum terbit</SectionLabel>
          <Stack spacing="sm">
            {course.pending.map((p) => (
              <Group key={p.id} position="apart" p="sm" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
                <Box>
                  <Group spacing={8}>
                    <Text size="sm" weight={600}>
                      {p.cls?.name || 'Kelas baru'}
                    </Text>
                    <StatusBadge status={p.status} />
                  </Group>
                  <Text size="xs" color="dimmed">
                    {p.id} · {p.byVendor ? p.vendorName : 'Admin Corpu'} · {formatDateRange(p.cls?.startDate, p.cls?.endDate, !!p.cls?.noEndDate)} · menunggu {p.byVendor ? STATUS[p.status].waiting : 'Admin Corpu'}
                  </Text>
                </Box>
                <Button size="xs" variant="default" onClick={() => navigate(p.byVendor ? `/crpu/review/${p.id}` : `/crpu/buat/${p.id}`)}>
                  {p.byVendor ? (p.status === 'IN_REVIEW' ? 'Review' : 'Lihat') : 'Ubah'}
                </Button>
              </Group>
            ))}
          </Stack>
        </Surface>
      )}

      {tab === 'kelas' && qb && <QubisaClassTable courseId={course.id} />}

      {tab === 'kelas' && !qb && (
        <Surface p={0} sx={{ overflowX: 'auto' }}>
          <Table verticalSpacing={12} horizontalSpacing={18} sx={tableSx}>
            <thead>
              <tr>
                <th>Kelas</th>
                <th>Status</th>
                <th>Periode pelaksanaan</th>
                <th>Learning Hour</th>
                <th>Terisi</th>
                <th>Harga</th>
                <th>Trainer</th>
                <th>Materi</th>
                <th style={{ width: 260 }} />
              </tr>
            </thead>
            <tbody>
              {course.classes.map((k) => (
                <tr key={k.id} style={k.archived ? { opacity: 0.6 } : undefined}>
                  <td>
                    <Text size="sm" weight={600}>
                      {k.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      Batch {k.batch} · {METHODS[k.method]?.label}
                      {k.archived ? ' · diarsipkan' : k.frozen ? ' · freeze' : ''}
                    </Text>
                    {!k.archived && k.frozen && k.stateReason && (
                      <Text size="xs" color="dimmed" lineClamp={2} title={k.stateReason}>
                        Alasan: {k.stateReason}
                      </Text>
                    )}
                    {(curation?.lists.fundamental || []).some((r) => r.classId === k.id && r.status !== 'ENDED') && (
                      <Badge mt={4} size="xs" color="teal" variant="light" sx={{ textTransform: 'none' }}>
                        Fundamental
                      </Badge>
                    )}
                  </td>
                  <td>
                    <PublishStatus archived={k.archived} frozen={k.frozen || course.frozen} contentReady={classContentReady(k)} facts={k.facts} />
                  </td>
                  <td>
                    <Text size="sm">{periodText(k.facts)}</Text>
                  </td>
                  <td>{hoursText(k.facts)}</td>
                  <td>
                    {k.salesResult?.result === 'CANCELLED' ? (
                      <Badge size="xs" color="gray" variant="light" sx={{ textTransform: 'none' }} title={k.salesResult.reason}>
                        Dibatalkan otomatis
                      </Badge>
                    ) : (
                      seatsText(k)
                    )}
                  </td>
                  <td>{rupiah(k.price)}</td>
                  <td>
                    <Text size="sm">{(k.trainers || []).map((t) => t.name).join(', ') || '-'}</Text>
                  </td>
                  <td>
                    <Badge color={CONTENT_STATUS[k.contentStatus].color} variant="light" sx={{ textTransform: 'none' }}>
                      {CONTENT_STATUS[k.contentStatus].label}
                    </Badge>
                    {k.walletPayment && WALLET_PAYMENT_STATUS[k.walletPayment.status] && (
                      <Badge mt={4} display="block" color={WALLET_PAYMENT_STATUS[k.walletPayment.status].color} variant="light" sx={{ textTransform: 'none', width: 'fit-content' }}>
                        {WALLET_PAYMENT_STATUS[k.walletPayment.status].label}
                      </Badge>
                    )}
                  </td>
                  <td>
                    <Group spacing={6} position="right" noWrap>
                      <Button size="xs" variant="light" onClick={() => setViewClass(k)}>
                        Detail
                      </Button>
                      {course.status === 'PUBLISHED' && !k.archived && !(curation?.lists.fundamental || []).some((r) => r.classId === k.id && r.status !== 'ENDED') && (
                        <Button size="xs" variant="default" onClick={() => setFundClass({ courseId: course.id, classId: k.id, note: 'Pelatihan dasar untuk seluruh pekerja' })}>
                          Jadikan Fundamental
                        </Button>
                      )}
                      {k.walletPayment?.status === 'REJECTED' && (
                        <Button size="xs" variant="default" onClick={() => setWalletClass(k)}>
                          Ganti wallet
                        </Button>
                      )}
                      {editable(k) && (
                        <Button size="xs" variant="default" leftIcon={<IconPencil size={14} />} onClick={() => setEditClass(k)}>
                          Ubah
                        </Button>
                      )}
                      <StateMenu state={publishState(k)} label={`Aksi status ${k.name}`} onPick={(key) => setConfirm({ kind: 'class', id: k.id, name: k.name, action: key })} />
                    </Group>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Surface>
      )}

      {fundClass && (
        <ItemModal
          list={CURATION_LISTS.find((l) => l.key === 'fundamental')}
          value={fundClass}
          courses={[{ value: course.id, label: course.title }]}
          classes={activeClasses.map((x) => ({ value: x.id, label: x.name, courseId: course.id }))}
          lockCourse
          onClose={() => setFundClass(null)}
        />
      )}

      {tab === 'evaluasi' && evalClasses.length > 0 && <Eval3Course courseId={course.id} classId={params.get('kelas')} onClass={(v) => setParams(v ? { tab: 'evaluasi', kelas: v } : { tab: 'evaluasi' })} />}

      {tab === 'perjalanan' && tripClass && (
        <>
          <Select label="Kelas" mb="md" data={tripClasses.map((k) => ({ value: k.id, label: `${k.name} · ${k.city}` }))} value={tripClass.id} onChange={(v) => setParams({ tab: 'perjalanan', kelas: v }, { replace: true })} sx={{ width: 420, maxWidth: '100%' }} />
          <ClassTravel key={tripClass.id} classId={tripClass.id} />
        </>
      )}

      {tab === 'peserta' && qb && <QubisaParticipants courseId={course.id} classId={params.get('kelas')} />}

      {tab === 'peserta' && !qb && (
        <>
          <Group mb="md" spacing="sm">
            <Select
              aria-label="Kelas"
              data={course.classes.map((k) => ({ value: k.id, label: `${k.name} (${k.participants.length} peserta)` }))}
              value={peopleClass?.id || null}
              onChange={(v) => v && confirmLeaveAttendance(attDirty) && setClassFilter(v)}
              sx={{ width: 380, maxWidth: '100%' }}
            />
            <SegmentedControl
              value={peopleView}
              onChange={(v) => confirmLeaveAttendance(attDirty) && setPeopleView(v)}
              data={[
                { value: 'daftar', label: 'Daftar peserta' },
                { value: 'absensi', label: 'Absensi' },
              ]}
            />
          </Group>
          {!peopleClass ? (
            <Surface>
              <EmptyState title="Kursus ini belum punya kelas" />
            </Surface>
          ) : peopleView === 'absensi' ? (
            <AttendancePanel key={peopleClass.id} classId={peopleClass.id} onDirtyChange={setAttDirty} />
          ) : (
            <ParticipantManager classId={peopleClass.id} />
          )}
        </>
      )}

      {tab === 'materi' && !qb && <ContentTable rows={activeClasses} role="admin" emptyTitle="Tidak ada kelas aktif" />}

      {tab === 'forum' && !qb && <CourseForumTab course={course} />}

      {tab === 'riwayat' && (
        <Surface>
          {(course.changeLog || []).length === 0 ? (
            <Text size="sm" color="dimmed">
              Belum ada perubahan sejak kursus diterbitkan.
            </Text>
          ) : (
            <Timeline active={course.changeLog.length - 1} bulletSize={14} lineWidth={2}>
              {[...course.changeLog].reverse().map((h, i) => (
                <Timeline.Item key={i} title={<Text size="sm" weight={600}>{h.action}</Text>}>
                  <Text size="xs" color="dimmed">
                    {h.by || h.actor} · {formatDateTime(h.at)}
                  </Text>
                  {h.note && <Text size="xs">{h.note}</Text>}
                </Timeline.Item>
              ))}
            </Timeline>
          )}
          <Text size="xs" color="dimmed" mt="md">
            Riwayat ini juga terlihat oleh Vendor penyelenggara.
          </Text>
        </Surface>
      )}

      <CourseDrawer course={course} opened={editCourse} onClose={() => setEditCourse(false)} />
      <ClassDetailDrawer
        cls={viewClass}
        course={course}
        onClose={() => setViewClass(null)}
      />
      <WalletModal cls={walletClass} onClose={() => setWalletClass(null)} />
      <ClassDrawer cls={editClass} course={course} onClose={() => setEditClass(null)} />
      <StateDialog target={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}


// Forum kursus dan forum tiap kelas; Admin menulis sebagai Penyelenggara.
function CourseForumTab({ course }) {
  const [where, setWhere] = useState('course');
  return (
    <Surface p="lg">
      <Select
        aria-label="Forum"
        mb="md"
        data={[{ value: 'course', label: 'Forum kursus' }, ...course.classes.map((k) => ({ value: k.id, label: `Forum kelas · ${k.name}` }))]}
        value={where}
        onChange={(v) => v && setWhere(v)}
        sx={{ width: 380, maxWidth: '100%' }}
      />
      {where === 'course' ? <ForumPanel key="course" level="course" courseId={course.id} withTitle={false} /> : <ForumPanel key={where} level="class" classId={where} withTitle={false} />}
    </Surface>
  );
}
