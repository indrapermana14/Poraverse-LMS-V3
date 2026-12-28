import { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Checkbox,
  Group,
  Paper,
  Progress,
  Radio,
  Stack,
  Text,
  Textarea,
  UnstyledButton,
} from '@mantine/core';
import { IconCertificate, IconClock, IconStarFilled } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { categoryLabel, courseCategories } from '@/data/classOptions';
import { CERT_TYPES, METHODS, buildSteps, classTotalMinutes, enrollmentProgress, isManualQuestion, testQuestion } from '@/data/rules';
import { eval3Answered, isRequired, maxPoints, selectRange } from '@/data/eval3Data';
import { formatDate, formatMinutes, rupiah } from '@/data/format';
import { ANSWER_FILE_ACCEPT, ANSWER_FILE_MAX } from '@/data/gradingData';
import { CoverArt } from '@/components/ui';
import { QubisaTag } from '@/modules/qubisa/QubisaBits';

export function courseFacts(course) {
  const classes = course.classes || [];
  const prices = classes.map((k) => k.price);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxMinutes = Math.max(0, ...classes.filter((k) => k.contentStatus === 'READY').map(classTotalMinutes));
  const certs = [...new Set(classes.flatMap((k) => k.certificates))];
  const methods = [...new Set(classes.map((k) => k.method))];
  return { minPrice, maxMinutes, certs, methods, classCount: classes.length };
}

// Banner kartu: gambar pertama dari batch terdekat yang belum berakhir.
export function courseBanner(course) {
  const today = dayjs().format('YYYY-MM-DD');
  const sorted = [...(course.classes || [])].sort((a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999'));
  const k = sorted.find((x) => !x.startDate || x.startDate >= today) || sorted.find((x) => x.noEndDate || (x.endDate || '') >= today) || sorted[0];
  return k?.images?.[0]?.dataUrl;
}

// `note` = alasan kursus muncul di kategori beranda (mis. "Ditugaskan atasan");
// `status` = { label, color } bila peserta sudah terdaftar.
export function CourseCard({ course, onClick, compact, note, status, tags = [], showCategory = false }) {
  const navigate = useNavigate();
  const f = courseFacts(course);
  const image = courseBanner(course);
  const qb = course.source === 'QUBISA';
  const categories = showCategory ? courseCategories(course).map(categoryLabel).join(' · ') : '';
  return (
    <UnstyledButton
      onClick={onClick || (() => navigate(`/belajar/kursus/${course.id}`))}
      sx={{
        background: '#fff',
        border: '1px solid #E4E8EE',
        borderRadius: 16,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        transition: 'transform 140ms ease, box-shadow 140ms ease',
        '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 24px rgba(16,24,40,0.08)' },
      }}
    >
      <CoverArt cover={course.cover} image={image} title={image ? undefined : course.title} height={compact ? 120 : 140} radius={0} label={course.category} />
      <Stack spacing={8} p="md" sx={{ flex: 1, flexGrow: '1 !important' }}>
        {(status || tags.length > 0 || qb) && (
          <Group spacing={6}>
            {qb && <QubisaTag />}
            {[...tags, status].filter(Boolean).map((b) => (
              <Badge key={b.label} size="sm" color={b.color} variant="light" sx={{ textTransform: 'none' }}>
                {b.label}
              </Badge>
            ))}
          </Group>
        )}
        <Text weight={700} size="sm" lineClamp={2} sx={{ minHeight: 40 }}>
          {course.title}
        </Text>
        {note && (
          <Text size="xs" color="pelindo.7" weight={500} lineClamp={1} mt={-4}>
            {note}
          </Text>
        )}
        {categories && (
          <Text size="xs" color="dimmed" lineClamp={1} mt={-4} title={categories}>
            {categories}
          </Text>
        )}
        <Group spacing={10}>
          {course.ratingCount > 0 && (
            <Group spacing={4}>
              <IconStarFilled size={14} color="#F79009" />
              <Text size="xs" weight={600}>
                {course.rating}
              </Text>
              <Text size="xs" color="dimmed">
                ({course.ratingCount})
              </Text>
            </Group>
          )}
          <Text size="xs" color="dimmed">
            {course.level || 'Semua tingkat'}
          </Text>
        </Group>
        <Group spacing={10}>
          <Group spacing={4}>
            <IconClock size={14} color="#667085" />
            <Text size="xs" color="dimmed">
              {qb ? 'LH dari Qubisa' : f.maxMinutes ? `${formatMinutes(f.maxMinutes)} LH` : 'LH menyusul'}
            </Text>
          </Group>
          <Group spacing={4}>
            <IconCertificate size={14} color="#667085" />
            <Text size="xs" color="dimmed">
              {qb ? 'Sertifikat Qubisa' : `${f.certs.length} sertifikat`}
            </Text>
          </Group>
        </Group>
        <Group position="apart" mt="auto" pt={6}>
          <Text weight={700} size="sm" color={f.minPrice === 0 ? 'teal' : undefined}>
            {f.classCount > 1 && f.minPrice > 0 ? 'Mulai ' : ''}
            {rupiah(f.minPrice)}
          </Text>
          <Badge size="xs" variant="light" color="gray" sx={{ textTransform: 'none' }}>
            {f.methods.map((m) => METHODS[m]?.label).join(' · ')}
          </Badge>
        </Group>
      </Stack>
    </UnstyledButton>
  );
}

export function ContinueCard({ enr }) {
  const navigate = useNavigate();
  const pr = enrollmentProgress(enr, enr.cls);
  const next = buildSteps(enr, enr.cls).find((s) => s.status === 'current');
  return (
    <Paper
      p="md"
      sx={{ border: '1px solid #E4E8EE', borderRadius: 16, display: 'flex', gap: 16, alignItems: 'stretch' }}
    >
      <Box sx={{ width: 140, flexShrink: 0 }}>
        <CoverArt cover={enr.course.cover} height={110} image={enr.cls.images?.[0]?.dataUrl} />
      </Box>
      <Stack spacing={6} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
        <Group spacing={6} noWrap>
          {enr.course.source === 'QUBISA' && <QubisaTag size="xs" />}
          <Text size="xs" color="dimmed" lineClamp={1}>
            {enr.cls.name}
          </Text>
        </Group>
        <Text weight={700} lineClamp={1}>
          {enr.course.title}
        </Text>
        <Group spacing={8} noWrap>
          <Progress value={pr.pct} sx={{ flex: 1, flexGrow: '1 !important' }} radius="xl" size="md" />
          <Text size="xs" weight={600}>
            {pr.pct}%
          </Text>
        </Group>
        <Group position="apart" mt="auto" noWrap>
          <Text size="xs" color="dimmed" lineClamp={1}>
            Berikutnya: {next ? next.title : 'Sertifikat'}
          </Text>
          <Button size="xs" onClick={() => navigate(`/belajar/kelas/${enr.id}`)}>
            Lanjutkan
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}

export function CertBadges({ types, size = 'sm' }) {
  return (
    <Group spacing={6}>
      {types.map((t) => (
        <Badge key={t} size={size} variant="light" leftSection={<IconCertificate size={12} />} sx={{ textTransform: 'none' }}>
          {CERT_TYPES[t].short}
        </Badge>
      ))}
    </Group>
  );
}

// Pratinjau sertifikat. Unduhan PDF tidak dibuat di prototype.
export function CertificateArt({ type, number, name, courseTitle, className, issuedAt, size = 'md' }) {
  const isCompletion = type === 'completion';
  const big = size === 'lg';
  return (
    <Box
      sx={{
        position: 'relative',
        background: '#FFFDF8',
        border: `${big ? 10 : 6}px solid ${isCompletion ? '#0B5FA5' : '#0E7C66'}`,
        outline: `1px solid ${isCompletion ? '#A8CDEC' : '#9FE1CB'}`,
        outlineOffset: big ? -18 : -12,
        borderRadius: 8,
        padding: big ? '40px 48px' : '18px 18px',
        textAlign: 'center',
      }}
    >
      <Text size="xs" weight={700} sx={{ letterSpacing: 2, color: '#667085' }}>
        PORTAVERSE LEARNING · PELINDO
      </Text>
      <Text weight={800} mt={big ? 14 : 6} sx={{ fontSize: big ? 30 : 16, color: isCompletion ? '#0B5FA5' : '#0E7C66' }}>
        {CERT_TYPES[type].label}
      </Text>
      {big && (
        <Text size="sm" color="dimmed" mt={18}>
          Diberikan kepada
        </Text>
      )}
      <Text weight={700} mt={big ? 4 : 8} sx={{ fontSize: big ? 26 : 14 }}>
        {name}
      </Text>
      <Text size={big ? 'md' : 'xs'} color="dimmed" mt={big ? 10 : 4}>
        {isCompletion ? 'telah menyelesaikan dan lulus' : 'telah menyelesaikan'}
      </Text>
      <Text weight={600} size={big ? 'lg' : 'xs'} mt={4} lineClamp={2}>
        {courseTitle}
      </Text>
      {big && (
        <Text size="sm" color="dimmed">
          {className}
        </Text>
      )}
      <Group position="apart" mt={big ? 32 : 12}>
        <Text size="xs" color="dimmed">
          {number}
        </Text>
        <Text size="xs" color="dimmed">
          {formatDate(issuedAt)}
        </Text>
      </Group>
    </Box>
  );
}

// Lembar soal: pilihan ganda, pilihan lebih dari satu, essay, dan unggah file.
// `onSubmit(answers, files)`: `files` memuat berkas yang dipilih per id soal unggah
// (jawabannya sendiri berisi nama berkas).
export function TestRunner({ test, onSubmit, loading, submitLabel = 'Kirim jawaban' }) {
  const [answers, setAnswers] = useState({});
  const [files, setFiles] = useState({});
  const [error, setError] = useState('');
  const qs = test.questions.map(testQuestion);
  const has = (q) => answers[q.id] !== undefined;
  // Wajib harus terjawab sah; tidak wajib boleh kosong, tapi bila diisi harus sah (batas centang).
  const bad = (q) => (isRequired(q) ? !eval3Answered(q, answers[q.id]) : has(q) && !eval3Answered(q, answers[q.id]));
  const required = qs.filter(isRequired);
  const answered = required.filter((q) => eval3Answered(q, answers[q.id])).length;
  const setAnswer = (q, v) => {
    setAnswers((a) => {
      const next = { ...a };
      if (v === undefined || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'string' && !v.trim())) delete next[q.id];
      else next[q.id] = v;
      return next;
    });
    setError('');
  };

  const submit = () => {
    const wrong = qs.filter(bad);
    if (wrong.length) {
      setError(`Lengkapi jawaban terlebih dulu (${wrong.length} soal belum sesuai). Soal ${qs.indexOf(wrong[0]) + 1}, dst.`);
      return;
    }
    setError('');
    onSubmit(answers, files);
  };

  return (
    <Stack spacing="md">
      {qs.map((q, i) => (
        <Paper key={q.id} p="md" sx={{ border: `1px solid ${error && bad(q) ? '#FDA29B' : '#E4E8EE'}`, borderRadius: 12 }}>
          <Text weight={600} size="sm" mb="sm">
            {i + 1}. {q.text}
            {!isRequired(q) && (
              <Text component="span" size="xs" color="dimmed" weight={400}>
                {' '}(tidak wajib)
              </Text>
            )}
          </Text>
          {q.type === 'checkbox' && (
            <>
              <Text size="xs" color="dimmed" mt={-6} mb="xs">
                {(({ min, max }) => (min === max ? `Pilih ${min} jawaban.` : `Pilih ${min} sampai ${max} jawaban.`))(selectRange(q))}
              </Text>
              <Stack spacing="xs">
                {q.options.map((opt, j) =>
                  opt && opt.trim() ? (
                    <Checkbox
                      key={j}
                      label={opt}
                      checked={(answers[q.id] || []).includes(j)}
                      disabled={!(answers[q.id] || []).includes(j) && (answers[q.id] || []).length >= selectRange(q).max}
                      onChange={(e) => {
                        const cur = answers[q.id] || [];
                        setAnswer(q, e.currentTarget.checked ? [...cur, j].sort((a, b) => a - b) : cur.filter((x) => x !== j));
                      }}
                    />
                  ) : null,
                )}
              </Stack>
            </>
          )}
          {q.type === 'mc' && (
            <Radio.Group
              value={answers[q.id] !== undefined ? String(answers[q.id]) : null}
              onChange={(v) => {
                setAnswers((a) => ({ ...a, [q.id]: Number(v) }));
                setError('');
              }}
              orientation="vertical"
              spacing="xs"
            >
              {q.options.filter((o) => o && o.trim()).map((opt, j) => (
                <Radio key={j} value={String(q.options.indexOf(opt))} label={opt} />
              ))}
            </Radio.Group>
          )}
          {q.type === 'essay' && (
            <Textarea
              placeholder="Tulis jawaban Anda"
              autosize
              minRows={3}
              value={answers[q.id] || ''}
              onChange={(e) => {
                const v = e.currentTarget.value;
                setAnswers((a) => {
                  const next = { ...a };
                  if (v.trim()) next[q.id] = v;
                  else delete next[q.id];
                  return next;
                });
                setError('');
              }}
            />
          )}
          {q.type === 'upload' && (
            <Group spacing="sm">
              <Button component="label" variant="default" size="sm">
                {answers[q.id] ? 'Ganti berkas' : 'Pilih berkas'}
                <input
                  type="file"
                  hidden
                  accept={ANSWER_FILE_ACCEPT}
                  onChange={(e) => {
                    const f = e.currentTarget.files?.[0];
                    e.currentTarget.value = '';
                    if (!f) return;
                    if (f.size > ANSWER_FILE_MAX) {
                      setError(`Berkas "${f.name}" terlalu besar. Maksimal 10 MB.`);
                      return;
                    }
                    setAnswers((a) => ({ ...a, [q.id]: f.name }));
                    setFiles((x) => ({ ...x, [q.id]: f }));
                    setError('');
                  }}
                />
              </Button>
              <Text size="sm" color="dimmed">
                {answers[q.id] || 'PDF, JPG, atau PNG, maksimal 10 MB'}
              </Text>
            </Group>
          )}
          {(q.type === 'essay' || q.type === 'upload') && (
            <Text size="xs" color="dimmed" mt={6}>
              {isManualQuestion(q) ? `Dinilai oleh penyelenggara kelas setelah jawaban dikirim (maksimal ${maxPoints(q)} poin).` : 'Tidak berpoin; cukup dikerjakan.'}
            </Text>
          )}
        </Paper>
      ))}
      <Group position="apart">
        <Text size="sm" color={error ? 'red' : 'dimmed'}>
          {error || `${answered} dari ${required.length} soal wajib dijawab`}
        </Text>
        <Button onClick={submit} loading={loading}>
          {submitLabel}
        </Button>
      </Group>
    </Stack>
  );
}
