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
  Progress,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Timeline,
} from '@mantine/core';
import { IconArchive, IconArrowLeft, IconExternalLink, IconPencil, IconPlus, IconRestore, IconUsers } from '@tabler/icons-react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  useAdminCourse,
  useCreateSubmission,
  useCuration,
  useCurrentUser,
  useSetArchived,
  useUpdateClass,
  useUpdateCourse,
} from '@/data/hooks';
import { CONTENT_STATUS, ENROLLMENT_STATUS, METHODS, STATUS, missingCourseFields, seatsText } from '@/data/rules';
import { formatDateRange, formatDateTime, formatLH, rupiah } from '@/data/format';
import CourseFacts, { PublishStatus, hoursText, outcomeText, periodText } from '@/components/CourseFacts';
import { ClassSummary, CourseSummary } from '@/components/SubmissionSummary';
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
          <CourseFacts archived={cls.archived} facts={cls.facts} />
          <Text size="xs" color="dimmed">
            Kelas sudah terbit, jadi isiannya tidak bisa diubah lagi.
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
  const { data: course, isLoading } = useAdminCourse(id);
  const create = useCreateSubmission();
  const archive = useSetArchived();
  const [editCourse, setEditCourse] = useState(false);
  const [walletClass, setWalletClass] = useState(null);
  const [viewClass, setViewClass] = useState(null);
  const [fundClass, setFundClass] = useState(null);
  const { data: curation } = useCuration();
  const [confirm, setConfirm] = useState(null); // {kind, id, archived, name}
  const [classFilter, setClassFilter] = useState(null);
  const tab = params.get('tab') || 'kelas';

  if (isLoading) return <PageLoader />;
  if (!course) return <Navigate to="/crpu/kursus" replace />;
  const activeClasses = course.classes.filter((k) => !k.archived);
  const tripClasses = course.classes.filter((k) => isOffline(k.method) && k.city);
  const tripClass = tripClasses.find((k) => k.id === params.get('kelas')) || tripClasses[0];
  const evalClasses = course.classes.filter(isEval3Class);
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
          <Box sx={{ minWidth: 0, flex: '1 1 320px', flexGrow: '1 !important' }}>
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
              Penyelenggara: {course.vendorName} · {activeClasses.length} kelas aktif · {periodText(course.facts)} · {hoursText(course.facts)} LH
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
            ...(evalClasses.length ? [{ value: 'evaluasi', label: 'Evaluasi Level 3' }] : []),
            ...(tripClasses.length ? [{ value: 'perjalanan', label: 'Perjalanan dinas' }] : []),
            { value: 'materi', label: 'Materi', count: activeClasses.filter((k) => k.contentStatus !== 'READY').length || undefined },
            { value: 'riwayat', label: 'Riwayat' },
          ]}
        />
      </Box>

      {tab === 'info' && (
        <Surface>
          <SectionLabel>Status dan riwayat terbit</SectionLabel>
          <Box mb="xl">
            <CourseFacts archived={course.archived} facts={course.facts} />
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

      {tab === 'kelas' && (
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
                      {k.archived ? ' · diarsipkan' : ''}
                    </Text>
                    {(curation?.lists.fundamental || []).some((r) => r.classId === k.id && r.status !== 'ENDED') && (
                      <Badge mt={4} size="xs" color="teal" variant="light" sx={{ textTransform: 'none' }}>
                        Fundamental
                      </Badge>
                    )}
                  </td>
                  <td>
                    <PublishStatus archived={k.archived} facts={k.facts} />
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

      {tab === 'peserta' && (
        <>
          <Group mb="md">
            <Select
              data={course.classes.map((k) => ({ value: k.id, label: `${k.name} (${k.participants.length} peserta)` }))}
              value={peopleClass?.id || null}
              onChange={setClassFilter}
              sx={{ width: 380, maxWidth: '100%' }}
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
