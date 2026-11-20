import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Drawer,
  Group,
  Modal,
  Progress,
  Select,
  Stack,
  Table,
  Text,
  Timeline,
} from '@mantine/core';
import { IconArchive, IconArrowLeft, IconExternalLink, IconPencil, IconPlus, IconRestore } from '@tabler/icons-react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  useAdminCourse,
  useAllSubcons,
  useCreateSubmission,
  useCurrentUser,
  useSetArchived,
  useUpdateClass,
  useUpdateCourse,
} from '@/data/hooks';
import { CONTENT_STATUS, ENROLLMENT_STATUS, METHODS, missingClassFields, missingCourseFields } from '@/data/rules';
import { formatDateRange, formatDateTime, formatLH, rupiah } from '@/data/format';
import { CourseSummary } from '@/components/SubmissionSummary';
import { EmptyState, PageLoader, SegmentTabs, Surface } from '@/components/ui';
import ClassEditor from '@/modules/vendor/components/ClassEditor';
import { WALLET_PAYMENT_STATUS } from '@/data/opsApi';
import CourseForm from '@/modules/vendor/components/CourseForm';
import ContentTable from '@/modules/content/ContentTable';

// Lebar minimum supaya kolom tidak terhimpit; pembungkus menggulir ke samping.
const tableSx = {
  minWidth: 880,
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

function ClassDrawer({ cls, course, onClose }) {
  const update = useUpdateClass();
  const subcons = useAllSubcons();
  const [value, setValue] = useState(null);
  const [showErrors, setShowErrors] = useState(false);
  useEffect(() => {
    if (cls) setValue({ ...cls, key: cls.id, hasPreTest: !!cls.preTest, hasPostTest: !!cls.postTest });
    setShowErrors(false);
  }, [cls]);
  const missing = value ? missingClassFields(value) : [];
  const save = () => {
    setShowErrors(true);
    if (!missing.length) update.mutate({ id: cls.id, patch: value }, { onSuccess: onClose });
  };
  const subconOptions = (subcons.data?.subcons || [])
    .filter((x) => x.status === 'ACTIVE' || x.id === cls?.subconId)
    .filter((x) => course.organizerType !== 'vendor' || x.vendorId === course.vendorId)
    .map((x) => ({ value: x.id, label: `${x.name} · ${x.vendorName}` }));

  return (
    <Drawer opened={!!cls} onClose={onClose} position="right" size={820} padding="lg" title={<Text weight={700}>Ubah kelas</Text>}>
      {value && (
        <>
          <Box sx={{ height: 'calc(100vh - 140px)', overflowY: 'auto', paddingRight: 8 }}>
            <Stack spacing="md">
              {cls.walletPayment?.status === 'REJECTED' && (
                <Alert color="red" radius="md" title="Pembayaran dari wallet ditolak approver">
                  {cls.walletPayment.note ? `Alasan: ${cls.walletPayment.note}. ` : ''}Pilih wallet pembayar lain lalu simpan; permintaan pembayaran baru dikirim ke approver dan pendaftaran peserta target dibuka kembali setelah disetujui atau selama menunggu.
                </Alert>
              )}
              {cls.walletPayment?.status === 'PENDING' && (
                <Alert color="yellow" radius="md">
                  Pembayaran Harga Vendor dari wallet sedang menunggu persetujuan approver. Mengganti wallet pembayar akan membatalkan permintaan ini dan mengajukan yang baru.
                </Alert>
              )}
              <ClassEditor value={value} index={0} onChange={setValue} canRemove={false} showErrors={showErrors} requireDetail={false} vendorId={course.organizerType === 'vendor' ? course.vendorId : null} />
              <Surface>
                <Select
                  label="Subcon penyusun materi"
                  description={
                    value.contentStatus === 'READY'
                      ? 'Materi kelas ini sudah siap. Mengganti Subcon tidak mengubah materi yang ada.'
                      : 'Kosongkan bila materi disusun Vendor atau Admin Corpu.'
                  }
                  placeholder="Tanpa Subcon"
                  data={subconOptions}
                  value={value.subconId || null}
                  onChange={(v) => setValue((x) => ({ ...x, subconId: v || '' }))}
                  clearable
                />
                <Text size="xs" color="dimmed" mt="sm">
                  Pengaturan pre-test dan post-test diubah lewat Materi Kelas.
                </Text>
              </Surface>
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

export default function AdminCourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const user = useCurrentUser();
  const { data: course, isLoading } = useAdminCourse(id);
  const create = useCreateSubmission();
  const archive = useSetArchived();
  const [editCourse, setEditCourse] = useState(false);
  const [editClass, setEditClass] = useState(null);
  const [confirm, setConfirm] = useState(null); // {kind, id, archived, name}
  const [classFilter, setClassFilter] = useState(null);
  const tab = params.get('tab') || 'kelas';

  if (isLoading) return <PageLoader />;
  if (!course) return <Navigate to="/crpu/kursus" replace />;
  const activeClasses = course.classes.filter((k) => !k.archived);
  const peopleClass = course.classes.find((k) => k.id === classFilter) || activeClasses[0] || course.classes[0];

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
          <Box sx={{ minWidth: 0, flex: 1, flexGrow: '1 !important' }}>
            <Group spacing={8} mb={4}>
              <Badge variant="outline" sx={{ textTransform: 'none' }}>
                {course.entityName}
              </Badge>
              {course.archived && (
                <Badge color="gray" sx={{ textTransform: 'none' }}>
                  Diarsipkan
                </Badge>
              )}
            </Group>
            <Text weight={700} sx={{ fontSize: 24 }}>
              {course.title}
            </Text>
            <Text size="sm" color="dimmed">
              Penyelenggara: {course.vendorName} · {activeClasses.length} kelas aktif
            </Text>
          </Box>
          <Group spacing="xs">
            <Button variant="default" leftIcon={<IconPencil size={16} />} onClick={() => setEditCourse(true)}>
              Ubah info
            </Button>
            <Button variant="default" leftIcon={<IconPlus size={16} />} onClick={addClass} loading={create.isLoading}>
              Tambah kelas
            </Button>
            <Button
              variant="default"
              color={course.archived ? 'teal' : 'red'}
              leftIcon={course.archived ? <IconRestore size={16} /> : <IconArchive size={16} />}
              onClick={() => setConfirm({ kind: 'course', id: course.id, archived: !course.archived, name: course.title })}
            >
              {course.archived ? 'Pulihkan' : 'Arsipkan'}
            </Button>
            {!course.archived && (
              <Button variant="subtle" rightIcon={<IconExternalLink size={16} />} onClick={() => navigate(`/belajar/kursus/${course.id}`)}>
                Lihat di katalog
              </Button>
            )}
          </Group>
        </Group>
      </Surface>

      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={(v) => setParams({ tab: v }, { replace: true })}
          items={[
            { value: 'info', label: 'Informasi' },
            { value: 'kelas', label: 'Kelas', count: course.classes.length },
            { value: 'peserta', label: 'Peserta', count: course.classes.reduce((s, k) => s + k.participants.length, 0) },
            { value: 'materi', label: 'Materi', count: activeClasses.filter((k) => k.contentStatus !== 'READY').length || undefined },
            { value: 'riwayat', label: 'Riwayat' },
          ]}
        />
      </Box>

      {tab === 'info' && (
        <Surface>
          <CourseSummary course={course} />
        </Surface>
      )}

      {tab === 'kelas' && (
        <Surface p={0} sx={{ overflowX: 'auto' }}>
          <Table verticalSpacing={12} horizontalSpacing={18} sx={tableSx}>
            <thead>
              <tr>
                <th>Kelas</th>
                <th>Jadwal</th>
                <th>Terisi</th>
                <th>Harga</th>
                <th>Trainer</th>
                <th>Materi</th>
                <th style={{ width: 190 }} />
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
                      {k.archived ? ' · diarsipkan' : ''}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm">{formatDateRange(k.startDate, k.endDate)}</Text>
                  </td>
                  <td>
                    {k.seatsTaken}/{k.quota}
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
                      <Button size="xs" variant="default" onClick={() => setEditClass(k)}>
                        Ubah
                      </Button>
                      <Button
                        size="xs"
                        variant="subtle"
                        color={k.archived ? 'teal' : 'red'}
                        onClick={() => setConfirm({ kind: 'class', id: k.id, archived: !k.archived, name: k.name })}
                      >
                        {k.archived ? 'Pulihkan' : 'Arsipkan'}
                      </Button>
                    </Group>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Surface>
      )}

      {tab === 'peserta' && (
        <>
          <Group mb="md">
            <Select
              data={course.classes.map((k) => ({ value: k.id, label: `${k.name} (${k.participants.length} peserta)` }))}
              value={peopleClass?.id || null}
              onChange={setClassFilter}
              sx={{ width: 380 }}
            />
          </Group>
          <Surface p={0} sx={{ overflowX: 'auto' }}>
            {!peopleClass?.participants.length ? (
              <EmptyState title="Belum ada peserta di kelas ini" />
            ) : (
              <Table verticalSpacing={12} horizontalSpacing={18} sx={tableSx}>
                <thead>
                  <tr>
                    <th>Peserta</th>
                    <th>Status</th>
                    <th style={{ width: 220 }}>Progres chapter</th>
                    <th>Learning Hours</th>
                    <th>Sertifikat</th>
                  </tr>
                </thead>
                <tbody>
                  {peopleClass.participants.map((e) => {
                    const total = peopleClass.chapters.length || 1;
                    return (
                      <tr key={e.id}>
                        <td>
                          <Text size="sm" weight={600}>
                            {e.person.name}
                          </Text>
                          <Text size="xs" color="dimmed">
                            {e.person.nipp} · {e.person.org}
                          </Text>
                        </td>
                        <td>
                          <Badge color={ENROLLMENT_STATUS[e.status].color} variant="light" sx={{ textTransform: 'none' }}>
                            {ENROLLMENT_STATUS[e.status].label}
                          </Badge>
                        </td>
                        <td>
                          <Progress value={(e.chaptersDone / total) * 100} radius="xl" />
                          <Text size="xs" color="dimmed" mt={4}>
                            {e.chaptersDone} dari {peopleClass.chapters.length} chapter
                          </Text>
                        </td>
                        <td>{formatLH(e.learningSeconds)}</td>
                        <td>{e.certificates.length ? `${e.certificates.length} terbit` : '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            )}
          </Surface>
        </>
      )}

      {tab === 'materi' && <ContentTable rows={activeClasses} role="admin" emptyTitle="Tidak ada kelas aktif" />}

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
                    {h.actor} · {formatDateTime(h.at)}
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
      <ClassDrawer cls={editClass} course={course} onClose={() => setEditClass(null)} />

      <Modal
        opened={!!confirm}
        onClose={() => setConfirm(null)}
        centered
        title={<Text weight={700}>{confirm?.archived ? 'Arsipkan' : 'Pulihkan'} “{confirm?.name}”?</Text>}
      >
        <Text size="sm">
          {confirm?.archived
            ? 'Tidak tampil lagi di katalog dan tidak bisa didaftari. Peserta yang sudah terdaftar tetap bisa menyelesaikan kelasnya. Bisa dipulihkan kapan saja.'
            : 'Tampil kembali di katalog dan bisa didaftari peserta.'}
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(null)}>
            Batal
          </Button>
          <Button
            color={confirm?.archived ? 'red' : 'teal'}
            loading={archive.isLoading}
            onClick={() => archive.mutate(confirm, { onSuccess: () => setConfirm(null) })}
          >
            {confirm?.archived ? 'Arsipkan' : 'Pulihkan'}
          </Button>
        </Group>
      </Modal>
    </>
  );
}
