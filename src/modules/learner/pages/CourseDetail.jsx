import { useEffect, useRef, useState } from 'react';
import dayjs from 'dayjs';
import {
  Alert,
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Group,
  List,
  Modal,
  NumberInput,
  Paper,
  Select,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import {
  IconArticle,
  IconCertificate,
  IconCheck,
  IconClock,
  IconFileText,
  IconHourglass,
  IconInfoCircle,
  IconListNumbers,
  IconMapPin,
  IconPlayerPlay,
  IconStarFilled,
  IconUsers,
  IconWallet,
} from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import { RelatedCourses } from '../components/HomeRows';
import { courseFunctions, courseRumpun } from '@/data/orgData';
import { useCourse, useEnroll, useMyEnrollments, useRequestTopup, useWallets } from '@/data/hooks';
import { CERT_TYPES, ENROLLMENT_STATUS, METHODS, approvalEditable, classFull, classNotStarted, classTotalMinutes, enrollmentWaitingStart, salesState } from '@/data/rules';
import { PAYMENT_METHODS, categoryLabel, needsEnrollApproval } from '@/data/classOptions';
import { formatDate, formatDateRange, formatMinutes, rupiah, rupiahPlain } from '@/data/format';
import ClassBanner from '../components/ClassBanner';
import CourseReviews from '../components/CourseReviews';
import ForumPanel from '@/modules/forum/ForumPanel';
import { useCourseReviewSummary } from '@/data/reviewHooks';
import { RichTextView } from '@/components/RichText';
import { richLines } from '@/data/richText';
import { PageLoader, SectionLabel, Surface } from '@/components/ui';
import { QubisaTag } from '@/modules/qubisa/QubisaBits';
import CancelEnrollment from '../components/CancelEnrollment';
import BackLink from '@/components/BackLink';
import { cancelNote } from '@/data/enrollCancelApi';
import { closingText } from '@/data/bookClosing';

const CHAPTER_ICON = { video: IconPlayerPlay, artikel: IconArticle, dokumen: IconFileText };

// Top up hanya untuk Individual Wallet (catatan user 2026-12-16), disetujui dua tahap.
function TopupModal({ opened, onClose, balance, shortfall }) {
  const req = useRequestTopup();
  const [amount, setAmount] = useState(shortfall);
  const [note, setNote] = useState('');
  useEffect(() => {
    setAmount(shortfall);
  }, [shortfall, opened]);

  return (
    <Modal opened={opened} onClose={onClose} title={<Text weight={700}>Minta top up Individual Wallet</Text>} centered>
      <Stack spacing="md">
        <Text size="sm" color="dimmed">
          Saldo sekarang {rupiahPlain(balance)}. Disetujui dua tahap: DH/GH atau atasan Anda, lalu Admin Corpu. Setelah keduanya menyetujui, saldo bertambah dan Anda bisa mendaftar.
        </Text>
        <NumberInput
          label="Jumlah"
          min={1}
          step={50000}
          value={amount}
          onChange={(v) => setAmount(v || 0)}
          parser={(v) => String(v).replace(/\D/g, '')}
          formatter={(v) => (v ? `Rp ${String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}` : '')}
          hideControls
        />
        <Textarea label="Keterangan (opsional)" autosize minRows={2} value={note} onChange={(e) => setNote(e.currentTarget.value)} />
        <Group position="right">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button
            loading={req.isLoading}
            onClick={() => req.mutate({ wallet: 'personal', amount, note }, { onSuccess: onClose })}
          >
            Kirim permintaan
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

function EnrollPanel({ course, cls, existing }) {
  const navigate = useNavigate();
  const wallets = useWallets();
  const enroll = useEnroll();
  const [payWith, setPayWith] = useState('personal');
  const [topupOpen, setTopupOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // Klik ganda dalam satu saat belum terlihat di enroll.isLoading.
  const sending = useRef(false);

  if (!cls) return null;
  const minutes = cls.contentStatus === 'READY' ? classTotalMinutes(cls) : 0;
  // Kursus penugasan (MOM rapat 2026-12-01): pegawai di luar Target Wajib Kelas
  // hanya bisa melihat kelas ini (akses publik Ya), tidak bisa membeli atau ikut.
  const outside = cls.outsideSeats !== null && cls.outsideSeats !== undefined && !cls.assignedToMe;
  const full = classFull(cls);
  // Penjualan dibuka sejak terbit sampai tanggal tutup; kurang peserta → batal otomatis.
  const sale = salesState(cls);
  const closed = course.archived || cls.archived || course.frozen || cls.frozen || sale !== 'OPEN';
  const enrolledCount = Number(cls.seatsTaken) || 0;
  const companyPaid = ['CW', 'GW', 'EW'].includes(cls.paymentMethod);
  const paid = cls.price > 0 && !companyPaid;
  // Tutup buku: kelas berbayar tidak bisa didaftari lagi tahun ini; kelas gratis tetap terbuka.
  const shut = paid || companyPaid ? closingText(wallets.data?.policy?.closing, paid ? ['PURCHASE', 'IW'] : ['PURCHASE'], 'pendaftaran kelas berbayar') : null;
  const w = wallets.data?.wallets || {};
  const balance = w[payWith]?.balance ?? 0;
  const enough = !paid || balance >= cls.price;
  const pendingTopup = (wallets.data?.topups || []).find((t) => t.status === 'PENDING' && t.wallet === payWith);

  const doEnroll = () => {
    if (sending.current) return;
    sending.current = true;
    enroll.mutate(
      { classId: cls.id, payWith },
      {
        onError: () => setConfirmOpen(false),
        onSettled: () => {
          sending.current = false;
        },
        onSuccess: (e) => {
          setConfirmOpen(false);
          if (e.status === 'ONGOING' && classNotStarted(cls)) {
            showNotification({ color: 'teal', title: 'Anda terdaftar', message: `Ruang belajar dibuka saat kelas dimulai pada ${formatDate(cls.startDate)}.` });
          } else if (e.status === 'ONGOING') {
            showNotification({
              color: 'teal',
              title: 'Anda terdaftar',
              message: cls.qubisa ? 'Buka kelas untuk mulai belajar di situs Qubisa.' : cls.contentStatus === 'READY' ? 'Ruang belajar sudah terbuka.' : 'Materi sedang disiapkan. Ruang belajar terbuka setelah materi siap.',
            });
            navigate(`/belajar/kelas/${e.id}`);
          } else {
            showNotification({
              color: 'yellow',
              title: 'Pendaftaran terkirim',
              message: 'Kelas ini perlu persetujuan Admin Corpu. Statusnya tampil di beranda, bagian Lanjutkan belajar.',
            });
          }
        },
      },
    );
  };

  return (
    <Surface p="lg">
      <Text weight={700} mb={4} sx={{ '@media (min-width: 901px)': { display: 'none' } }}>
        {course.title}
      </Text>
      <Text size="sm" color="dimmed">
        {cls.name}
      </Text>
      <Text weight={800} sx={{ fontSize: 28 }} color={paid ? undefined : 'teal'}>
        {outside ? 'Kelas penugasan' : companyPaid ? 'Ditanggung perusahaan' : rupiah(cls.price)}
      </Text>
      {companyPaid && !outside && (
        <Text size="sm" color="dimmed">
          {cls.payer}
        </Text>
      )}
      {outside && (
        <Badge mt={4} color="gray" variant="light" sx={{ textTransform: 'none' }}>
          Khusus peserta penugasan
        </Badge>
      )}
      {cls.assignedToMe && (
        <Badge mt={4} color="orange" variant="light" sx={{ textTransform: 'none' }}>
          Kelas wajib untuk Anda{companyPaid ? ` · dibayar ${PAYMENT_METHODS[cls.paymentMethod]?.label || 'wallet perusahaan'}` : ''}
        </Badge>
      )}

      {existing?.autoEnrolled && !['REJECTED', 'CANCELLED'].includes(existing.status) && (
        <Text size="xs" color="teal" mt={6}>
          Anda terdaftar otomatis sebagai peserta target. Tidak perlu membeli kelas ini.
        </Text>
      )}
      {existing && !['REJECTED', 'CANCELLED'].includes(existing.status) ? (
        <Stack spacing="sm" mt="md">
          <Badge size="lg" color={enrollmentWaitingStart(existing, cls) ? 'cyan' : ENROLLMENT_STATUS[existing.status].color} variant="light" sx={{ textTransform: 'none' }}>
            {enrollmentWaitingStart(existing, cls) ? 'Terdaftar · belum dimulai' : ENROLLMENT_STATUS[existing.status].label}
          </Badge>
          {existing.status === 'PENDING_TRAVEL' ? (
            <Text size="sm" color="dimmed">
              Kelas ini di {cls.city}, berbeda dengan kota kantor Anda. Ruang belajar terbuka setelah atasan mengizinkan perjalanan dinas.
            </Text>
          ) : existing.status === 'PENDING_APPROVAL' ? (
            <Text size="sm" color="dimmed">
              Pendaftaran Anda sedang menunggu persetujuan Admin CRPU. Ruang belajar terbuka setelah disetujui.
            </Text>
          ) : enrollmentWaitingStart(existing, cls) ? (
            <Text size="sm" color="dimmed">
              Ruang belajar, termasuk pre-test, dibuka saat kelas dimulai pada {formatDate(cls.startDate)}.
            </Text>
          ) : (
            <Button size="md" onClick={() => navigate(`/belajar/kelas/${existing.id}`)}>
              {existing.status === 'COMPLETED' ? 'Lihat hasil belajar' : 'Masuk ruang belajar'}
            </Button>
          )}
          <CancelEnrollment enr={existing} />
        </Stack>
      ) : (
        <>
          {paid && sale === 'OPEN' && !shut && (
            <Box mt="md">
              <SectionLabel>Bayar dengan</SectionLabel>
              <Stack spacing={8}>
                {/* Kelas IW hanya dibayar dari wallet pribadi; CW/GW ditanggung perusahaan. */}
                {Object.entries(w).filter(([key]) => key === 'personal').map(([key, wal]) => {
                  const active = payWith === key;
                  return (
                    <UnstyledButton
                      key={key}
                      onClick={() => setPayWith(key)}
                      sx={(t) => ({
                        border: `1px solid ${active ? t.colors.pelindo[6] : '#E4E8EE'}`,
                        background: active ? t.colors.pelindo[0] : '#fff',
                        borderRadius: 10,
                        padding: '10px 12px',
                      })}
                    >
                      <Group noWrap spacing={10}>
                        <IconWallet size={18} />
                        <Text size="sm" sx={{ flex: 1, flexGrow: '1 !important' }}>
                          {wal.label}
                        </Text>
                        <Text size="sm" weight={600} color={wal.balance < cls.price ? 'red' : undefined}>
                          {rupiahPlain(wal.balance)}
                        </Text>
                      </Group>
                    </UnstyledButton>
                  );
                })}
              </Stack>
              {enough ? (
                <Text size="xs" color="dimmed" mt={6}>
                  Sisa saldo setelah bayar: {rupiahPlain(balance - cls.price)}
                </Text>
              ) : (
                <Alert color="yellow" mt="sm" radius="md" p="sm">
                  <Text size="sm">Saldo kurang {rupiahPlain(cls.price - balance)}.</Text>
                  {pendingTopup ? (
                    <Text size="xs" color="dimmed" mt={4}>
                      Permintaan top up {rupiahPlain(pendingTopup.amount)} sedang menunggu {pendingTopup.approval?.label || 'Admin Corpu'}.
                    </Text>
                  ) : (
                    <Button size="xs" variant="white" mt={6} px={0} onClick={() => setTopupOpen(true)}>
                      Minta top up
                    </Button>
                  )}
                </Alert>
              )}
            </Box>
          )}

          <Box mt="md">
            <SectionLabel>Yang Anda dapat</SectionLabel>
            <Stack spacing={6}>
              <Group spacing={8} noWrap>
                <IconClock size={16} color="#667085" />
                <Text size="sm">{cls.qubisa ? 'Learning Hours dikirim Qubisa setelah Anda selesai' : minutes ? `${formatMinutes(minutes)} Learning Hours` : 'Learning Hours diumumkan setelah materi siap'}</Text>
              </Group>
              {cls.qubisa && (
                <Group spacing={8} noWrap align="flex-start">
                  <IconCertificate size={16} color="#667085" style={{ marginTop: 2 }} />
                  <Box>
                    <Text size="sm">Sertifikat dari Qubisa</Text>
                    <Text size="xs" color="dimmed">
                      Diterbitkan Qubisa saat Anda menyelesaikan kursus, lalu tersimpan di Sertifikat Saya.
                    </Text>
                  </Box>
                </Group>
              )}
              {cls.certificates.map((c) => (
                <Group key={c} spacing={8} noWrap align="flex-start">
                  <IconCertificate size={16} color="#667085" style={{ marginTop: 2 }} />
                  <Box>
                    <Text size="sm">{CERT_TYPES[c].label}</Text>
                    <Text size="xs" color="dimmed">
                      {c === 'completion' && cls.qubisa ? 'Didapat setelah Qubisa menyatakan Anda lulus.' : c === 'completion' ? `Lulus semua tes dengan nilai minimal ${cls.passingGrade}.` : CERT_TYPES[c].rule}
                    </Text>
                  </Box>
                </Group>
              ))}
            </Stack>
          </Box>

          {shut && !outside && !closed && (
            <Alert color="orange" mt="md" radius="md" p="sm" title="Pendaftaran ditutup, tutup buku">
              <Text size="xs">{shut} Kursus gratis tetap bisa diikuti.</Text>
            </Alert>
          )}
          {sale === 'CANCELLED' && (
            <Alert color="gray" mt="md" radius="md" p="sm" icon={<IconInfoCircle size={18} />}>
              <Text size="xs">
                Kelas ini dibatalkan otomatis karena pendaftar kurang dari minimum. {existing?.status === 'CANCELLED' ? 'Pendaftaran Anda dibatalkan dan saldo yang terpakai sudah dikembalikan ke Individual Wallet.' : 'Pilih batch lain bila ada.'}
              </Text>
            </Alert>
          )}
          {sale === 'OPEN' && !outside && cls.salesCloseDate && (
            <Text size="xs" color="dimmed" mt="md">
              Dijual sampai {formatDate(cls.salesCloseDate)}
              {cls.paymentMethod === 'IW' ? ` · butuh minimal ${cls.minParticipants} peserta, saat ini ${enrolledCount}. Bila sehari sebelum mulai masih kurang, kelas batal otomatis dan saldo dikembalikan.` : '.'}
            </Text>
          )}
          {cls.unlimitedQuota && (
            <Text size="xs" color="dimmed" mt="md">
              Tanpa batas maksimum peserta.
            </Text>
          )}
          {outside && (
            <Alert color="blue" mt="md" radius="md" p="sm" icon={<IconInfoCircle size={18} />}>
              <Text size="xs">
                Kelas ini penugasan untuk pegawai tertentu dan dibiayai {cls.payer || 'perusahaan'}, jadi tidak dijual ke pegawai lain. Bila Anda atau tim Anda membutuhkan kelas serupa, sampaikan ke Admin Corpu entitas Anda supaya bisa diminta ke penyelenggaranya.
              </Text>
            </Alert>
          )}

          <Button
            size="md"
            fullWidth
            mt="lg"
            disabled={outside || closed || !!shut || full || !enough || !!cls.entityOnly}
            loading={enroll.isLoading}
            onClick={paid ? () => setConfirmOpen(true) : doEnroll}
          >
            {outside ? 'Khusus peserta penugasan' : sale === 'CANCELLED' ? 'Kelas dibatalkan' : closed || shut ? 'Pendaftaran ditutup' : cls.entityOnly ? 'Khusus pegawai entitas lain' : full ? 'Kuota penuh' : needsEnrollApproval(cls.paymentMethod) ? 'Ajukan pendaftaran' : approvalEditable(cls) && cls.needApproval ? (paid ? 'Ajukan dan bayar' : 'Ajukan pendaftaran') : paid ? 'Daftar dan bayar' : 'Daftar gratis'}
          </Button>
          {needsEnrollApproval(cls.paymentMethod) && !outside && !closed && (
            <Text size="xs" color="dimmed" mt={6}>
              {cls.entityOnly
                ? `Kelas ini dibayar Entitas Wallet ${cls.entityOnly}, jadi hanya pegawai entitas itu yang bisa mendaftar.`
                : `Biaya ditanggung ${cls.payer || PAYMENT_METHODS[cls.paymentMethod]?.label}. Perlu persetujuan ${cls.approvalNote || 'Admin Corpu'}.`}
            </Text>
          )}
          {approvalEditable(cls) && cls.needApproval && !closed && (
            <Text size="xs" color="dimmed" mt={6}>
              Perlu persetujuan Admin Corpu. Bila ditolak, saldo Anda dikembalikan.
            </Text>
          )}
          {existing?.status === 'REJECTED' && !outside && (
            <Text size="xs" color="red" mt={6}>
              Pendaftaran sebelumnya ditolak{existing.rejectReason ? `: ${existing.rejectReason}` : ''}. Anda bisa mendaftar lagi.
            </Text>
          )}
          {cancelNote(existing) && !outside && (
            <Text size="xs" color="dimmed" mt={6}>
              {cancelNote(existing)}
              {sale === 'OPEN' && !closed ? ' Anda bisa mendaftar lagi selama pendaftaran dibuka.' : ''}
            </Text>
          )}
        </>
      )}

      {/* Hanya kursus berbayar: saldo langsung dipotong setelah ini. */}
      <Modal opened={confirmOpen && paid} onClose={() => !enroll.isLoading && setConfirmOpen(false)} centered title={<Text weight={700}>Bayar dan daftar kursus ini?</Text>}>
        <Text weight={600}>{course.title}</Text>
        <Text size="sm" color="dimmed">
          {cls.name} · {formatDateRange(cls.startDate, cls.endDate, cls.noEndDate)}
        </Text>
        <Stack spacing={6} my="md" p="sm" sx={{ background: '#F8FAFC', borderRadius: 10 }}>
          {[
            ['Dibayar dari', w[payWith]?.label],
            ['Saldo sekarang', rupiahPlain(balance)],
            ['Harga kursus', rupiahPlain(cls.price)],
            ['Sisa saldo', rupiahPlain(balance - cls.price)],
          ].map(([label, value]) => (
            <Group key={label} position="apart" noWrap>
              <Text size="sm" color="dimmed">
                {label}
              </Text>
              <Text size="sm" weight={700} align="right">
                {value}
              </Text>
            </Group>
          ))}
        </Stack>
        <Text size="sm" color="dimmed">
          {approvalEditable(cls) && cls.needApproval ? 'Saldo langsung dipotong, lalu pendaftaran menunggu persetujuan Admin Corpu. Bila ditolak, saldo dikembalikan.' : 'Saldo langsung dipotong dan Anda langsung terdaftar.'}
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" disabled={enroll.isLoading} onClick={() => setConfirmOpen(false)}>
            Batal
          </Button>
          <Button loading={enroll.isLoading} disabled={closed || full || !enough} onClick={doEnroll}>
            Ya, bayar {rupiahPlain(cls.price)}
          </Button>
        </Group>
      </Modal>

      {wallets.data && (
        <TopupModal
          opened={topupOpen}
          onClose={() => setTopupOpen(false)}
          balance={w.personal?.balance ?? 0}
          shortfall={Math.max(0, cls.price - balance)}
        />
      )}
    </Surface>
  );
}

function BatchOption({ k, active, mine, onClick, featured }) {
  const penugasan = !k.assignedToMe && k.outsideSeats !== null && k.outsideSeats !== undefined;
  const left = k.unlimitedQuota ? Infinity : k.quota - k.seatsTaken;
  const sale = salesState(k);
  return (
    <UnstyledButton
      onClick={onClick}
      sx={(t) => ({
        background: '#fff',
        border: `${active ? 2 : 1}px solid ${active ? t.colors.pelindo[7] : '#E4E8EE'}`,
        borderRadius: 14,
        padding: active ? '13px 17px' : '14px 18px',
      })}
    >
      <Group position="apart" noWrap align="flex-start">
        <Box sx={{ minWidth: 0 }}>
          <Group spacing={8}>
            <Text weight={700}>{formatDateRange(k.startDate, k.endDate)}</Text>
            <Badge size="sm" variant="light" color="gray" sx={{ textTransform: 'none' }}>
              {METHODS[k.method]?.label}
            </Badge>
            <Badge size="sm" variant="outline" color="gray" sx={{ textTransform: 'none' }}>
              {categoryLabel(k.category)}
            </Badge>
            {featured && (
              <Badge size="sm" variant="light" color="pelindo" sx={{ textTransform: 'none' }}>
                {mine ? 'Batch Anda' : 'Terdekat'}
              </Badge>
            )}
            {mine && (
              <Badge size="sm" color={enrollmentWaitingStart(mine, k) ? 'cyan' : ENROLLMENT_STATUS[mine.status].color} sx={{ textTransform: 'none' }}>
                {mine.autoEnrolled ? 'Terdaftar otomatis' : enrollmentWaitingStart(mine, k) ? 'Belum dimulai' : ENROLLMENT_STATUS[mine.status].label}
              </Badge>
            )}
          </Group>
          <Group spacing={14} mt={4}>
            <Text size="sm" color="dimmed">
              {k.name}
            </Text>
            {k.location && (
              <Group spacing={4} noWrap>
                <IconMapPin size={14} color="#667085" />
                <Text size="sm" color="dimmed" lineClamp={1}>
                  {k.location}
                </Text>
              </Group>
            )}
          </Group>
        </Box>
        <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
          <Text weight={700}>{k.assignedToMe ? 'Kelas wajib Anda' : penugasan ? 'Kelas penugasan' : k.payer ? 'Ditanggung perusahaan' : rupiah(k.price)}</Text>
          <Text size="xs" color={!penugasan && left <= 5 ? 'red' : 'dimmed'}>
            {penugasan ? 'Khusus peserta wajib' : sale === 'CANCELLED' ? 'Dibatalkan' : sale === 'CLOSED' ? 'Penjualan ditutup' : k.unlimitedQuota ? 'Tanpa batas peserta' : left > 0 ? `Sisa ${left} kursi` : 'Penuh'}
          </Text>
        </Box>
      </Group>
    </UnstyledButton>
  );
}

export default function CourseDetail() {
  const { id } = useParams();
  const { data: course, isLoading } = useCourse(id);
  const enr = useMyEnrollments();
  // Angka di kepala halaman diambil dari daftar ulasan supaya keduanya selalu sama.
  const reviews = useCourseReviewSummary(id);
  const [selectedId, setSelectedId] = useState(null);

  // Catatan user: kursus bisa punya banyak batch. Urutkan per tanggal; batch
  // milik peserta atau batch terdekat yang masih dibuka tampil lebih dulu.
  const today = dayjs().format('YYYY-MM-DD');
  const sorted = [...(course?.classes || [])].sort((a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999'));
  const mineCls = enr.data?.find((e) => e.courseId === course?.id && !['REJECTED', 'CANCELLED'].includes(e.status))?.classId;
  const featured = sorted.find((k) => k.id === mineCls) || sorted.find((k) => (!k.startDate || k.startDate >= today) && !classFull(k) && salesState(k) === 'OPEN') || sorted[0];

  useEffect(() => {
    if (course && !selectedId && featured) setSelectedId(featured.id);
  }, [course, featured, selectedId]);

  if (isLoading || enr.isLoading) return <PageLoader />;
  if (!course) return null;
  const qb = course.source === 'QUBISA';
  // Sampai 3 batch: semua tampil. Lebih dari itu: batch terdekat (+ yang dipilih), sisanya di dropdown per bulan.
  const many = sorted.length > 3;
  const shown = many ? sorted.filter((k) => k.id === featured?.id || k.id === selectedId) : sorted;
  const others = many ? sorted.filter((k) => !shown.includes(k)) : [];
  const cls = course.classes.find((k) => k.id === selectedId) || course.classes[0];
  const existing = enr.data.find((e) => e.classId === cls?.id);
  const outline = richLines(course.outline);
  const rating = reviews.data ? { value: reviews.data.average, count: reviews.data.count } : { value: course.rating, count: course.ratingCount };

  return (
    <Container size={1440}>
      <Box mb="sm">
        <BackLink />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 380px', gap: 28, alignItems: 'start', '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Stack spacing="xl">
          <Box>
            <ClassBanner key={cls?.id} course={course} cls={cls} />
            <Group spacing="lg" mt="lg">
              {rating.count > 0 && (
                <UnstyledButton aria-label={`Nilai ${rating.value} dari 5, ${rating.count} ulasan. Lihat ulasan peserta`} onClick={() => document.getElementById('ulasan')?.scrollIntoView({ behavior: 'smooth' })} sx={{ '&:hover .jumlah-ulasan': { textDecoration: 'underline' } }}>
                  <Group spacing={4}>
                    <IconStarFilled size={16} color="#F79009" />
                    <Text weight={700}>{rating.value}</Text>
                    <Text size="sm" color="dimmed" className="jumlah-ulasan">
                      ({rating.count.toLocaleString('id-ID')} ulasan)
                    </Text>
                  </Group>
                </UnstyledButton>
              )}
              <Group spacing={6}>
                <IconUsers size={16} color="#667085" />
                <Text size="sm" color="dimmed">
                  {course.enrolledCount.toLocaleString('id-ID')} peserta
                </Text>
              </Group>
              <Text size="sm" color="dimmed">
                {course.level || 'Semua tingkat'} · oleh {course.vendorName || course.organizer}
              </Text>
            </Group>
            {/* Penggolongan seperti data Portaverse: rumpun, fungsi, organisasi. */}
            <Group spacing={6} mt="sm">
              {qb && <QubisaTag size="md" />}
              {courseRumpun(course).map((r) => (
                <Badge key={r} variant="light" sx={{ textTransform: 'none' }}>
                  Rumpun {r}
                </Badge>
              ))}
              {courseFunctions(course).map((f) => (
                <Badge key={f} variant="light" color="teal" sx={{ textTransform: 'none' }}>
                  Fungsi {f}
                </Badge>
              ))}
              {course.organizer && (
                <Badge variant="light" color="gray" sx={{ textTransform: 'none' }}>
                  {course.organizer}
                </Badge>
              )}
            </Group>
          </Box>

          <Surface p="lg">
            <Text weight={700} size="lg" mb={6}>
              Tentang kursus
            </Text>
            <RichTextView value={course.description} />
            <Text size="sm" color="dimmed" mt="sm">
              <b>Tujuan:</b> {course.objective}
            </Text>
            {outline.length > 0 && (
              <>
                <Divider my="lg" color="#EEF1F5" />
                <Text weight={700} size="lg" mb={6}>
                  Yang akan Anda pelajari
                </Text>
                <List spacing={6} icon={<ThemeIcon size={20} radius="xl" color="teal" variant="light"><IconCheck size={13} /></ThemeIcon>}>
                  {outline.map((o) => (
                    <List.Item key={o}>{o}</List.Item>
                  ))}
                </List>
              </>
            )}
          </Surface>

          <Box>
            <Text weight={700} size="lg">
              Pilih batch
            </Text>
            <Text size="sm" color="dimmed" mb="sm">
              {course.classes.length > 1 ? `${course.classes.length} batch tersedia. Batch terdekat yang masih dibuka ditampilkan lebih dulu.` : 'Satu batch tersedia.'}
            </Text>
            <Stack spacing="sm">
              {shown.map((k) => (
                <BatchOption key={k.id} k={k} active={k.id === cls?.id} mine={enr.data.find((e) => e.classId === k.id && !['REJECTED', 'CANCELLED'].includes(e.status))} onClick={() => setSelectedId(k.id)} featured={k.id === featured?.id && course.classes.length > 1} />
              ))}
              {others.length > 0 && (
                <Select
                  label={`Batch lain (${others.length})`}
                  placeholder="Pilih batch lain"
                  data={others.map((k) => ({ value: k.id, label: `${formatDateRange(k.startDate, k.endDate)} · ${k.name} · ${METHODS[k.method]?.label || ''} · ${categoryLabel(k.category)}`, group: k.startDate ? dayjs(k.startDate).format('MMMM YYYY') : 'Tanpa jadwal' }))}
                  value={others.some((k) => k.id === cls?.id) ? cls.id : null}
                  onChange={setSelectedId}
                  searchable
                  withinPortal
                />
              )}
            </Stack>
          </Box>

          {qb && (
            <Alert color="violet" radius="md" icon={<IconInfoCircle size={18} />} title="Belajar di situs Qubisa">
              <Text size="sm">
                Kursus ini dibuat oleh Qubisa. Setelah terdaftar, buka kelas lalu pilih <b>Belajar di Qubisa</b>. Materi dan tes ada di Qubisa; sertifikat dan learning hour dikirim Qubisa ke Portaverse setelah Anda selesai.
              </Text>
            </Alert>
          )}

          {cls && !qb && (
            <Box>
              <Group position="apart" mb="sm">
                <Text weight={700} size="lg">
                  Isi kelas
                </Text>
                <Text size="sm" color="dimmed">
                  {cls.contentStatus === 'READY'
                    ? `${cls.chapters.length} chapter · ${formatMinutes(classTotalMinutes(cls))}`
                    : 'Materi sedang disiapkan'}
                </Text>
              </Group>
              {cls.contentStatus !== 'READY' && (
                <Alert color="blue" radius="md" mb="sm" icon={<IconInfoCircle size={18} />}>
                  <Text size="sm">
                    Materi kelas ini sedang disusun. Anda tetap bisa mendaftar sekarang; ruang belajar terbuka setelah materi
                    siap, sebelum kelas dimulai.
                  </Text>
                </Alert>
              )}
              <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 14, overflow: 'hidden' }}>
                {cls.preTest && (
                  <Group px="md" py={12} sx={{ borderBottom: '1px solid #EEF1F5' }} noWrap>
                    <IconListNumbers size={18} color="#667085" />
                    <Text size="sm" sx={{ flex: 1, flexGrow: '1 !important' }}>
                      Pre-test · {cls.preTest.questions.length} soal
                    </Text>
                  </Group>
                )}
                {cls.chapters.map((c, i) => {
                  const Icon = CHAPTER_ICON[c.type] || IconArticle;
                  return (
                    <Group key={c.id} px="md" py={12} sx={{ borderBottom: '1px solid #EEF1F5' }} noWrap>
                      <Icon size={18} color="#667085" />
                      <Text size="sm" sx={{ flex: 1, flexGrow: '1 !important' }}>
                        {i + 1}. {c.title}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {formatMinutes(c.minutes)}
                      </Text>
                    </Group>
                  );
                })}
                {cls.postTest && (
                  <Group px="md" py={12} noWrap>
                    <IconListNumbers size={18} color="#667085" />
                    <Text size="sm" sx={{ flex: 1, flexGrow: '1 !important' }}>
                      Post-test · {cls.postTest.questions.length} soal · lulus minimal {cls.passingGrade}
                    </Text>
                  </Group>
                )}
              </Paper>

            </Box>
          )}

          {/* Catatan user 2026-12-09: daftar ulasan dan forum kursus. */}
          <CourseReviews key={course.id} courseId={course.id} />
          {!qb && <ForumPanel level="course" courseId={course.id} />}
        </Stack>

        <Box sx={{ position: 'sticky', top: 92, '@media (max-width: 900px)': { position: 'static', order: -1 } }}>
          <EnrollPanel course={course} cls={cls} existing={existing} />
          {existing?.status === 'PENDING_APPROVAL' && (
            <Group spacing={8} mt="sm" px={4}>
              <IconHourglass size={16} color="#B54708" />
              <Text size="xs" color="dimmed">
                Anda akan bisa mulai belajar setelah disetujui.
              </Text>
            </Group>
          )}
          <Divider my="md" />
          <Text size="xs" color="dimmed" px={4}>
            Pembayaran memakai wallet Portaverse. Saldo kurang bisa diajukan top up dari panel ini.
          </Text>
        </Box>
      </Box>
      {/* Catatan user: rekomendasi kursus lanjutan dan terkait, sama seperti di ruang belajar. */}
      <Box mt={48}>
        <RelatedCourses course={course} title="Kursus lanjutan dan terkait" />
      </Box>
    </Container>
  );
}
