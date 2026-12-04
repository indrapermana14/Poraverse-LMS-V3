import { useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  Divider,
  Group,
  List,
  Modal,
  Stack,
  Text,
  Textarea,
  TextInput,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import dayjs from 'dayjs';
import { showNotification } from '@mantine/notifications';
import {
  IconArrowLeft,
  IconCircleCheck,
  IconMessagePlus,
  IconRotate,
  IconX,
} from '@tabler/icons-react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useReviewDecision, useScope, useSubmission } from '@/data/hooks';
import { SUBMISSION_TYPES, draftContent, entityName, missingForSubmission, classDisplayName } from '@/data/rules';
import { formatDateRange, formatDateTime } from '@/data/format';
import SubmissionSummary, { CourseSummary } from '@/components/SubmissionSummary';
import { InfoRow, PageLoader, SectionLabel, StatusBadge, Surface } from '@/components/ui';
import { HistoryCard, StatusPanel } from '@/modules/vendor/pages/SubmissionDetail';

// Satu layar "Setujui dan terbitkan": menggantikan review pengajuan + publikasi
// 3 langkah di flow lama (keduanya memeriksa data yang sama).
export default function ReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: sub, isLoading } = useSubmission(id);
  const decide = useReviewDecision();
  const [notes, setNotes] = useState({});
  const [openNote, setOpenNote] = useState({});
  const [modal, setModal] = useState(null); // 'publish' | 'revise' | 'reject'
  const [reason, setReason] = useState('');
  const scope = useScope();
  // Kelas Fundamental dipilih saat terbit (catatan user 2026-12-03).
  const [fund, setFund] = useState({ classIndexes: [], note: 'Pelatihan dasar untuk seluruh pekerja', due: null });

  if (isLoading) return <PageLoader />;
  if (!sub) return <Navigate to="/crpu/review" replace />;
  if (sub.status === 'DRAFT') return <Navigate to="/crpu/review" replace />;

  const reviewable = sub.status === 'IN_REVIEW';
  const labels = {};
  if (sub.type === 'COURSE') labels.course = 'Tentang kursus';
  sub.classes.forEach((c, i) => {
    const name = classDisplayName(sub.classes, i);
    labels[`class:${i}`] = name;
    if (c.materialMode === 'self') {
      const content = draftContent(c);
      if (content.preTest) labels[`class:${i}:pre`] = `${name} · Pre-test`;
      if (content.postTest) labels[`class:${i}:post`] = `${name} · Post-test`;
      content.chapters.forEach((ch, j) => {
        labels[`class:${i}:ch:${ch.id}`] = `${name} · Chapter ${j + 1}`;
      });
    }
  });
  const written = Object.entries(notes)
    .filter(([, t]) => t?.trim())
    .map(([section, text]) => ({ section, sectionLabel: labels[section], text }));
  const missing = missingForSubmission(sub);
  // Catatan putaran revisi sebelumnya, supaya Admin bisa mencocokkan perbaikannya.
  const prevNotes = (sub.notes || []).filter((n) => n.resolved);

  const run = (action) => {
    decide.mutate(
      { id, action, notes: written, reason, scope, fundamental: action === 'publish' ? { ...fund, from: dayjs().format('YYYY-MM-DD') } : null },
      {
        onSuccess: (status) => {
          setModal(null);
          const msg = {
            PUBLISHED: 'Pengajuan diterbitkan. Kelas langsung tampil di katalog peserta.',
            REVISION: 'Catatan revisi terkirim ke Vendor.',
            REJECTED: 'Pengajuan ditolak. Vendor mendapat notifikasi beserta alasannya.',
          }[status];
          showNotification({ color: status === 'REJECTED' ? 'red' : 'teal', message: msg });
          navigate('/crpu/review');
        },
      },
    );
  };

  const renderAside = reviewable
    ? (key) =>
        openNote[key] || notes[key] ? (
          <Box>
            <Textarea
              label="Catatan untuk Vendor"
              placeholder="Tulis apa yang perlu diperbaiki di bagian ini"
              autosize
              minRows={2}
              value={notes[key] || ''}
              onChange={(e) => {
                const text = e.currentTarget.value;
                setNotes((n) => ({ ...n, [key]: text }));
              }}
              autoFocus={!notes[key]}
            />
            <Group position="right" mt={6}>
              <Button
                size="xs"
                variant="subtle"
                color="gray"
                onClick={() => {
                  setNotes((n) => ({ ...n, [key]: '' }));
                  setOpenNote((o) => ({ ...o, [key]: false }));
                }}
              >
                Hapus catatan
              </Button>
            </Group>
          </Box>
        ) : (
          <Button
            size="xs"
            variant="default"
            leftIcon={<IconMessagePlus size={14} />}
            onClick={() => setOpenNote((o) => ({ ...o, [key]: true }))}
          >
            Beri catatan
          </Button>
        )
    : undefined;

  return (
    <>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate('/crpu/review')}>
        Antrean Review
      </Button>
      <Group position="apart" align="flex-end" mb="lg">
        <Box>
          <Group spacing={8} mb={6}>
            <Badge radius="sm" variant="outline" color={sub.type === 'CLASS' ? 'violet' : 'pelindo'}>
              {SUBMISSION_TYPES[sub.type]}
            </Badge>
            <Text size="sm" color="dimmed">
              {sub.id} · {sub.vendorName} · ke {entityName(sub.targetEntityId)}
            </Text>
          </Group>
          <Text sx={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.3 }}>{sub.title}</Text>
        </Box>
      </Group>

      {!reviewable && (
        <Box mb="lg">
          <StatusPanel sub={sub} viewer="crpu" />
        </Box>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px', gap: 20, alignItems: 'start', '@media (max-width: 1280px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Stack spacing="md">
          {sub.type === 'CLASS' && sub.baseCourse && (
            <Surface sx={{ background: '#F8FAFC' }}>
              <Group position="apart" mb="md">
                <Box>
                  <Text size="xs" weight={700} color="dimmed" sx={{ letterSpacing: 0.6, textTransform: 'uppercase' }}>
                    Konteks kursus
                  </Text>
                  <Text weight={700} size="lg">
                    {sub.baseCourse.title}
                  </Text>
                </Box>
                <Badge color="teal" variant="light" size="lg" sx={{ textTransform: 'none' }}>
                  Sudah disetujui, tidak perlu diperiksa ulang
                </Badge>
              </Group>
              <CourseSummary course={sub.baseCourse} compact />
              <Text size="sm" color="dimmed" mt="md">
                Kelas yang sudah terbit:{' '}
                {sub.baseCourse.classes.map((k) => `${k.name} (${formatDateRange(k.startDate, k.endDate)})`).join(' · ')}
              </Text>
            </Surface>
          )}
          <SubmissionSummary
            sub={sub}
            renderAside={renderAside}
            renderItemAside={renderAside}
            highlightSection={(key) => Object.keys(notes).some((k) => (k === key || k.startsWith(`${key}:`)) && notes[k]?.trim())}
          />
        </Stack>

        <Box sx={{ position: 'sticky', top: 112, '@media (max-width: 1280px)': { position: 'static', order: -1 } }}>
          <Stack spacing="md">
            <Surface>
              <SectionLabel>Ringkasan</SectionLabel>
              <InfoRow label="Status">
                <StatusBadge status={sub.status} />
              </InfoRow>
              <InfoRow label="Diajukan oleh">{sub.vendorName}</InfoRow>
              <InfoRow label="Dikirim">{formatDateTime(sub.submittedAt)}</InfoRow>
              <InfoRow label="Jumlah kelas">{sub.classes.length}</InfoRow>
              {missing.total > 0 && (
                <Alert color="yellow" mt="sm" radius="md">
                  <Text size="xs" weight={600}>
                    {missing.total} isian wajib belum lengkap, jadi belum bisa diterbitkan.
                  </Text>
                  <Text size="xs" mt={4}>
                    {[
                      ...missing.course.map((x) => x.label),
                      ...missing.classes.flatMap((c) => [...c.missing, ...c.material].map((x) => `${c.name}: ${x.label || x}`)),
                    ]
                      .slice(0, 5)
                      .join(' · ')}
                    {missing.total > 5 ? ` · dan ${missing.total - 5} lainnya` : ''}
                  </Text>
                  <Text size="xs" mt={4} color="dimmed">
                    Minta revisi supaya Vendor melengkapinya.
                  </Text>
                </Alert>
              )}
              {reviewable && (
                <>
                  <Divider my="md" />
                  <Text size="sm" color="dimmed" mb="sm">
                    {written.length > 0
                      ? `${written.length} catatan siap dikirim ke Vendor.`
                      : 'Beri catatan di bagian yang perlu diperbaiki, atau terbitkan bila sudah sesuai.'}
                  </Text>
                  <Stack spacing={8}>
                    <Button
                      leftIcon={<IconCircleCheck size={18} />}
                      onClick={() => setModal('publish')}
                      disabled={missing.total > 0}
                    >
                      Setujui dan terbitkan
                    </Button>
                    <Button
                      variant="default"
                      leftIcon={<IconRotate size={18} />}
                      onClick={() => setModal('revise')}
                    >
                      Minta revisi{written.length ? ` (${written.length})` : ''}
                    </Button>
                    <Button variant="subtle" color="red" leftIcon={<IconX size={18} />} onClick={() => setModal('reject')}>
                      Tolak
                    </Button>
                  </Stack>
                </>
              )}
            </Surface>
            {prevNotes.length > 0 && (
              <Surface>
                <SectionLabel>Catatan revisi sebelumnya</SectionLabel>
                <Text size="xs" color="dimmed" mb="sm">
                  {reviewable ? 'Vendor sudah mengirim ulang. Periksa apakah catatan ini sudah diperbaiki.' : 'Catatan yang dikirim ke Vendor di putaran revisi terakhir.'}
                </Text>
                <Stack spacing="sm">
                  {prevNotes.map((n) => (
                    <Box key={n.id} p="sm" sx={{ background: '#FFF4E6', borderRadius: 8 }}>
                      <Text size="sm" weight={600}>
                        {n.sectionLabel}
                      </Text>
                      <Text size="sm">{n.text}</Text>
                      <Text size="xs" color="dimmed" mt={4}>
                        {n.by} · {formatDateTime(n.at)}
                      </Text>
                    </Box>
                  ))}
                </Stack>
              </Surface>
            )}
            <HistoryCard history={sub.history} />
          </Stack>
        </Box>
      </Box>

      <Modal
        opened={modal === 'publish'}
        onClose={() => setModal(null)}
        title={<Text weight={700}>Setujui dan terbitkan?</Text>}
        centered
      >
        <Text size="sm">
          {sub.type === 'COURSE'
            ? `Kursus “${sub.course.title}” beserta ${sub.classes.length} kelasnya langsung tampil di katalog peserta.`
            : `Kelas “${sub.classes[0].name}” langsung tampil di halaman kursus “${sub.baseCourse?.title}”.`}
        </Text>
        {written.length > 0 && (
          <Alert color="yellow" mt="md" radius="md">
            <Text size="sm">{written.length} catatan yang Anda tulis tidak akan dikirim.</Text>
          </Alert>
        )}
        <Box mt="md">
          <Text size="sm" weight={600}>
            Jadikan kelas Fundamental (opsional)
          </Text>
          <Text size="xs" color="dimmed" mb="xs">
            Kelas yang dicentang tampil di daftar Fundamental beranda peserta. Bisa juga diatur nanti dari detail kursus atau Atur Rekomendasi.
          </Text>
          <Stack spacing={6}>
            {sub.classes.map((c, i) => (
              <Checkbox
                key={c.key || i}
                label={classDisplayName(sub.classes, i)}
                checked={fund.classIndexes.includes(i)}
                onChange={(e) => {
                  const on = e.currentTarget.checked;
                  setFund((f) => ({ ...f, classIndexes: on ? [...f.classIndexes, i] : f.classIndexes.filter((x) => x !== i) }));
                }}
              />
            ))}
          </Stack>
          {fund.classIndexes.length > 0 && (
            <Stack spacing="sm" mt="sm">
              <TextInput label="Alasan yang tampil ke peserta" withAsterisk value={fund.note} onChange={(e) => {
                const note = e.currentTarget.value;
                setFund((f) => ({ ...f, note }));
              }} />
              <DatePicker label="Batas waktu" withAsterisk locale="id" inputFormat="D MMM YYYY" minDate={new Date()} value={fund.due ? dayjs(fund.due).toDate() : null} onChange={(d) => setFund((f) => ({ ...f, due: d ? dayjs(d).format('YYYY-MM-DD') : null }))} withinPortal zIndex={400} sx={{ maxWidth: 220 }} />
            </Stack>
          )}
        </Box>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setModal(null)}>
            Batal
          </Button>
          <Button loading={decide.isLoading} onClick={() => run('publish')}>
            Terbitkan
          </Button>
        </Group>
      </Modal>

      <Modal
        opened={modal === 'revise'}
        onClose={() => setModal(null)}
        title={<Text weight={700}>Kirim permintaan revisi?</Text>}
        centered
      >
        {written.length === 0 ? (
          <Text size="sm">
            Belum ada catatan. Tekan <b>Beri catatan</b> di bagian yang perlu diperbaiki supaya Vendor tahu apa yang harus
            diubah.
          </Text>
        ) : (
          <>
            <Text size="sm" mb="sm">
              Vendor akan melihat catatan ini tepat di bagian yang dimaksud:
            </Text>
            <List size="sm" spacing={6}>
              {written.map((n) => (
                <List.Item key={n.section}>
                  <b>{n.sectionLabel}:</b> {n.text}
                </List.Item>
              ))}
            </List>
          </>
        )}
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setModal(null)}>
            {written.length === 0 ? 'Tutup' : 'Batal'}
          </Button>
          {written.length > 0 && (
            <Button loading={decide.isLoading} onClick={() => run('revise')}>
              Kirim ke Vendor
            </Button>
          )}
        </Group>
      </Modal>

      <Modal opened={modal === 'reject'} onClose={() => setModal(null)} title={<Text weight={700}>Tolak pengajuan?</Text>} centered>
        <Text size="sm" mb="sm">
          Pengajuan akan ditutup dan tidak bisa diperbaiki. Gunakan <b>Minta revisi</b> bila masih bisa diperbaiki.
        </Text>
        <Textarea
          label="Alasan penolakan"
          description="Minimal 10 huruf. Dikirim sebagai notifikasi ke Vendor yang mengajukan."
          withAsterisk
          placeholder="Contoh: Materi sudah tersedia di kursus lain dan tidak diperlukan tahun ini."
          autosize
          minRows={3}
          value={reason}
          onChange={(e) => setReason(e.currentTarget.value)}
        />
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setModal(null)}>
            Batal
          </Button>
          <Button color="red" loading={decide.isLoading} disabled={reason.trim().length < 10} onClick={() => run('reject')}>
            Tolak pengajuan
          </Button>
        </Group>
      </Modal>
    </>
  );
}
