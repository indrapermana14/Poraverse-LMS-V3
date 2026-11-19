import { useEffect, useState } from 'react';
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
  Radio,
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
import { courseFunctions, courseRumpun } from '../growth';
import { useCourse, useEnroll, useMyEnrollments, useRequestTopup, useWallets } from '@/data/hooks';
import { CERT_TYPES, ENROLLMENT_STATUS, METHODS, classTotalMinutes } from '@/data/rules';
import { formatDate, formatDateRange, formatMinutes, rupiah, rupiahPlain } from '@/data/format';
import { CoverArt, PageLoader, SectionLabel, Surface } from '@/components/ui';

const CHAPTER_ICON = { video: IconPlayerPlay, artikel: IconArticle, dokumen: IconFileText };

function TopupModal({ opened, onClose, wallets, defaultWallet, shortfall }) {
  const req = useRequestTopup();
  const [wallet, setWallet] = useState(defaultWallet);
  const [amount, setAmount] = useState(shortfall);
  const [note, setNote] = useState('');
  useEffect(() => {
    setWallet(defaultWallet);
    setAmount(shortfall);
  }, [defaultWallet, shortfall, opened]);

  return (
    <Modal opened={opened} onClose={onClose} title={<Text weight={700}>Minta top up wallet</Text>} centered>
      <Stack spacing="md">
        <Text size="sm" color="dimmed">
          Permintaan dikirim ke Admin CRPU. Setelah disetujui, saldo bertambah dan Anda bisa mendaftar.
        </Text>
        <Radio.Group label="Wallet" value={wallet} onChange={setWallet} orientation="vertical" spacing="xs">
          {Object.entries(wallets).map(([key, w]) => (
            <Radio key={key} value={key} label={`${w.label} · saldo ${rupiahPlain(w.balance)}`} />
          ))}
        </Radio.Group>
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
            onClick={() => req.mutate({ wallet, amount, note }, { onSuccess: onClose })}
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

  if (!cls) return null;
  const minutes = cls.contentStatus === 'READY' ? classTotalMinutes(cls) : 0;
  const full = cls.seatsTaken >= cls.quota;
  // Kelas Target Wajib Kelas dengan Corporate/Group Wallet: dibayar perusahaan.
  const companyPaid = cls.assignedToMe && ['CW', 'GW'].includes(cls.paymentMethod);
  const paid = cls.price > 0 && !companyPaid;
  const w = wallets.data?.wallets || {};
  const balance = w[payWith]?.balance ?? 0;
  const enough = !paid || balance >= cls.price;
  const pendingTopup = (wallets.data?.topups || []).find((t) => t.status === 'PENDING' && t.wallet === payWith);

  const doEnroll = () =>
    enroll.mutate(
      { classId: cls.id, payWith },
      {
        onSuccess: (e) => {
          if (e.status === 'ONGOING') {
            showNotification({
              color: 'teal',
              title: 'Anda terdaftar',
              message: cls.contentStatus === 'READY' ? 'Ruang belajar sudah terbuka.' : `Materi sedang disiapkan. Ruang belajar terbuka sebelum kelas dimulai ${formatDate(cls.startDate)}.`,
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

  return (
    <Surface p="lg">
      <Text weight={700} mb={4} sx={{ '@media (min-width: 901px)': { display: 'none' } }}>
        {course.title}
      </Text>
      <Text size="sm" color="dimmed">
        {cls.name}
      </Text>
      <Text weight={800} sx={{ fontSize: 28 }} color={paid ? undefined : 'teal'}>
        {companyPaid ? 'Ditanggung perusahaan' : rupiah(cls.price)}
      </Text>
      {companyPaid && cls.walletPayment?.status === 'REJECTED' && (
        <Text size="xs" color="red" mt={4}>
          Pembayaran kelas dari wallet perusahaan belum disetujui. Pendaftaran dibuka kembali setelah Admin Corpu memperbaikinya.
        </Text>
      )}
      {cls.assignedToMe && (
        <Badge mt={4} color="orange" variant="light" sx={{ textTransform: 'none' }}>
          Kelas wajib untuk Anda{companyPaid ? ` · dibayar ${cls.paymentMethod === 'CW' ? 'Corporate Wallet' : 'Group Wallet'}` : ''}
        </Badge>
      )}

      {existing?.autoEnrolled && existing.status !== 'REJECTED' && (
        <Text size="xs" color="teal" mt={6}>
          Anda terdaftar otomatis sebagai peserta target. Tidak perlu membeli kelas ini.
        </Text>
      )}
      {companyPaid && !existing && cls.walletPayment?.status === 'PENDING' ? (
        <Alert color="blue" mt="md" radius="md" p="sm" icon={<IconHourglass size={18} />}>
          <Text size="sm" weight={600}>
            Menunggu persetujuan pembayaran perusahaan
          </Text>
          <Text size="xs" color="dimmed" mt={2}>
            Anda termasuk peserta target. Kelas ini otomatis masuk ke daftar kursus Anda setelah pembayaran dari{' '}
            {cls.paymentMethod === 'CW' ? 'Corporate Wallet' : 'Group Wallet'} disetujui. Tidak perlu mendaftar.
          </Text>
        </Alert>
      ) : existing && existing.status !== 'REJECTED' ? (
        <Stack spacing="sm" mt="md">
          <Badge size="lg" color={ENROLLMENT_STATUS[existing.status].color} variant="light" sx={{ textTransform: 'none' }}>
            {ENROLLMENT_STATUS[existing.status].label}
          </Badge>
          {existing.status === 'PENDING_APPROVAL' ? (
            <Text size="sm" color="dimmed">
              Pendaftaran Anda sedang menunggu persetujuan Admin CRPU. Ruang belajar terbuka setelah disetujui.
            </Text>
          ) : (
            <Button size="md" onClick={() => navigate(`/belajar/kelas/${existing.id}`)}>
              {existing.status === 'COMPLETED' ? 'Lihat hasil belajar' : 'Masuk ruang belajar'}
            </Button>
          )}
        </Stack>
      ) : (
        <>
          {paid && (
            <Box mt="md">
              <SectionLabel>Bayar dengan</SectionLabel>
              <Stack spacing={8}>
                {Object.entries(w).map(([key, wal]) => {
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
                      Permintaan top up {rupiahPlain(pendingTopup.amount)} sedang menunggu Admin CRPU.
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
                <Text size="sm">{minutes ? `${formatMinutes(minutes)} Learning Hours` : 'Learning Hours diumumkan setelah materi siap'}</Text>
              </Group>
              {cls.certificates.map((c) => (
                <Group key={c} spacing={8} noWrap align="flex-start">
                  <IconCertificate size={16} color="#667085" style={{ marginTop: 2 }} />
                  <Box>
                    <Text size="sm">{CERT_TYPES[c].label}</Text>
                    <Text size="xs" color="dimmed">
                      {c === 'completion' ? `Lulus semua tes dengan nilai minimal ${cls.passingGrade}.` : CERT_TYPES[c].rule}
                    </Text>
                  </Box>
                </Group>
              ))}
            </Stack>
          </Box>

          {cls.needApproval && (
            <Alert color="blue" mt="md" radius="md" p="sm" icon={<IconInfoCircle size={18} />}>
              <Text size="xs">
                Kelas ini perlu persetujuan Admin CRPU. Biaya dikembalikan bila pendaftaran ditolak.
              </Text>
            </Alert>
          )}

          <Button
            size="md"
            fullWidth
            mt="lg"
            disabled={full || !enough}
            loading={enroll.isLoading}
            onClick={doEnroll}
          >
            {full ? 'Kuota penuh' : paid ? 'Daftar dan bayar' : 'Daftar gratis'}
          </Button>
          {existing?.status === 'REJECTED' && (
            <Text size="xs" color="red" mt={6}>
              Pendaftaran sebelumnya ditolak. Anda bisa mendaftar lagi.
            </Text>
          )}
        </>
      )}

      {wallets.data && (
        <TopupModal
          opened={topupOpen}
          onClose={() => setTopupOpen(false)}
          wallets={w}
          defaultWallet={payWith}
          shortfall={Math.max(0, cls.price - balance)}
        />
      )}
    </Surface>
  );
}

function BatchOption({ k, active, mine, onClick, featured }) {
  const left = k.quota - k.seatsTaken;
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
            {featured && (
              <Badge size="sm" variant="light" color="pelindo" sx={{ textTransform: 'none' }}>
                {mine ? 'Batch Anda' : 'Terdekat'}
              </Badge>
            )}
            {mine && (
              <Badge size="sm" color={ENROLLMENT_STATUS[mine.status].color} sx={{ textTransform: 'none' }}>
                {mine.autoEnrolled ? 'Terdaftar otomatis' : ENROLLMENT_STATUS[mine.status].label}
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
          <Text weight={700}>{k.assignedToMe ? 'Kelas wajib Anda' : rupiah(k.price)}</Text>
          <Text size="xs" color={left <= 5 ? 'red' : 'dimmed'}>
            {left > 0 ? `Sisa ${left} kursi` : 'Penuh'}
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
  const [selectedId, setSelectedId] = useState(null);

  // Catatan user: kursus bisa punya banyak batch. Urutkan per tanggal; batch
  // milik peserta atau batch terdekat yang masih dibuka tampil lebih dulu.
  const today = dayjs().format('YYYY-MM-DD');
  const sorted = [...(course?.classes || [])].sort((a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999'));
  const mineCls = enr.data?.find((e) => e.courseId === course?.id && e.status !== 'REJECTED')?.classId;
  const featured = sorted.find((k) => k.id === mineCls) || sorted.find((k) => (!k.startDate || k.startDate >= today) && k.seatsTaken < k.quota) || sorted[0];

  useEffect(() => {
    if (course && !selectedId && featured) setSelectedId(featured.id);
  }, [course, featured, selectedId]);

  if (isLoading || enr.isLoading) return <PageLoader />;
  if (!course) return null;
  // Sampai 3 batch: semua tampil. Lebih dari itu: batch terdekat (+ yang dipilih), sisanya di dropdown per bulan.
  const many = sorted.length > 3;
  const shown = many ? sorted.filter((k) => k.id === featured?.id || k.id === selectedId) : sorted;
  const others = many ? sorted.filter((k) => !shown.includes(k)) : [];
  const cls = course.classes.find((k) => k.id === selectedId) || course.classes[0];
  const existing = enr.data.find((e) => e.classId === cls?.id);
  const outline = (course.outline || '').split('\n').filter(Boolean);

  return (
    <Container size={1280}>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 380px', gap: 28, alignItems: 'start', '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Stack spacing="xl">
          <Box>
            <CoverArt cover={course.cover} title={course.title} height={220} radius={20} label={course.category} />
            <Group spacing="lg" mt="lg">
              {course.ratingCount > 0 && (
                <Group spacing={4}>
                  <IconStarFilled size={16} color="#F79009" />
                  <Text weight={700}>{course.rating}</Text>
                  <Text size="sm" color="dimmed">
                    ({course.ratingCount} ulasan)
                  </Text>
                </Group>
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

          <Box>
            <Text weight={700} size="lg" mb={6}>
              Tentang kursus
            </Text>
            <Text sx={{ lineHeight: 1.7 }}>{course.description}</Text>
            <Text size="sm" color="dimmed" mt="sm">
              <b>Tujuan:</b> {course.objective}
            </Text>
          </Box>

          {outline.length > 0 && (
            <Box>
              <Text weight={700} size="lg" mb={6}>
                Yang akan Anda pelajari
              </Text>
              <List spacing={6} icon={<ThemeIcon size={20} radius="xl" color="teal" variant="light"><IconCheck size={13} /></ThemeIcon>}>
                {outline.map((o) => (
                  <List.Item key={o}>{o}</List.Item>
                ))}
              </List>
            </Box>
          )}

          <Box>
            <Text weight={700} size="lg">
              Pilih batch
            </Text>
            <Text size="sm" color="dimmed" mb="sm">
              {course.classes.length > 1 ? `${course.classes.length} batch tersedia. Batch terdekat yang masih dibuka ditampilkan lebih dulu.` : 'Satu batch tersedia.'}
            </Text>
            <Stack spacing="sm">
              {shown.map((k) => (
                <BatchOption key={k.id} k={k} active={k.id === cls?.id} mine={enr.data.find((e) => e.classId === k.id && e.status !== 'REJECTED')} onClick={() => setSelectedId(k.id)} featured={k.id === featured?.id && course.classes.length > 1} />
              ))}
              {others.length > 0 && (
                <Select
                  label={`Batch lain (${others.length})`}
                  placeholder="Pilih batch lain"
                  data={others.map((k) => ({ value: k.id, label: `${formatDateRange(k.startDate, k.endDate)} · ${k.name} · ${METHODS[k.method]?.label || ''}`, group: k.startDate ? dayjs(k.startDate).format('MMMM YYYY') : 'Tanpa jadwal' }))}
                  value={others.some((k) => k.id === cls?.id) ? cls.id : null}
                  onChange={setSelectedId}
                  searchable
                  withinPortal
                />
              )}
            </Stack>
          </Box>

          {cls && (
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
            Pembayaran memakai wallet Portaverse. Saldo kurang bisa diajukan top up ke Admin CRPU dari panel ini.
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
