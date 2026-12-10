import { RichTextView } from '@/components/RichText';
import { Accordion, Badge, Box, Divider, Group, Image, List, SimpleGrid, Stack, Text } from '@mantine/core';
import { useAllSubcons, useCertTemplates, useLmsWallets, useTrainers } from '@/data/hooks';
import { CLASS_CATEGORIES, CLASS_TYPES, DIFFICULTIES, PAYMENT_METHODS, hasTarget, labelOf, targetCount } from '@/data/classOptions';
import { CERT_TYPES, CHAPTER_TYPES, METHODS, QUESTION_TYPES, classDisplayName, classTrainerIds, draftContent, quotaText, resolveTemplate, testQuestion } from '@/data/rules';
import { evalQuestionsOf, isRequired, maxPoints, optionPoints } from '@/data/eval3Data';
import { courseFunctions } from '@/data/orgData';
import ShownIn from './ShownIn';
import { formatDateRange, formatMinutes, rupiah } from '@/data/format';
import { CoverArt, SectionLabel, Surface } from './ui';
import { formatDuration } from '@/data/videoStore';

const OUTCOME_LABELS = { skill: 'Keterampilan', knowledge: 'Pengetahuan', behaviour: 'Perilaku' };

function Field({ label, children, span }) {
  const empty = children === null || children === undefined || children === '' || children === '-';
  return (
    <Box sx={span ? { gridColumn: '1 / -1' } : undefined}>
      <Text size="xs" color="dimmed" weight={500} mb={2}>
        {label}
      </Text>
      <Text size="sm" sx={{ whiteSpace: 'pre-line' }} color={empty ? 'dimmed' : undefined}>
        {empty ? 'Belum diisi' : children}
      </Text>
    </Box>
  );
}

export function CourseSummary({ course, classes = course.classes, extra, compact }) {
  const outcomes = Object.entries(course.outcomes || {})
    .filter(([, v]) => v)
    .map(([k]) => OUTCOME_LABELS[k])
    .join(', ');
  return (
    <Stack spacing="md">
      <Group align="flex-start" spacing="lg">
        <Box sx={{ width: 220, flexShrink: 0 }}>
          <CoverArt cover={course.cover} title={course.title || 'Kursus tanpa nama'} height={110} label={course.category} />
        </Box>
        <SimpleGrid cols={2} spacing="md" sx={{ flex: '1 1 260px', flexGrow: '1 !important', minWidth: 0 }} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <Field label="Nama kursus">{course.title}</Field>
          <Field label="Rumpun jabatan">{course.category}</Field>
          <Field label="Fungsi jabatan">{courseFunctions({ ...course, classes: [] }).join(', ') || '-'}</Field>
          <Field label="Hasil yang diharapkan">{outcomes}</Field>
          <Field label="Tingkat">{course.level}</Field>
        </SimpleGrid>
      </Group>
      {!compact && (
        <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <Field label="Dasar pembuatan kursus">{course.fundamental}</Field>
          <Field label="Tujuan kursus">{course.objective}</Field>
          <Field label="Deskripsi pembelajaran" span>
            <RichTextView value={course.description} size="sm" />
          </Field>
          <Field label="Outline kursus" span>
            <RichTextView value={course.outline} size="sm" />
          </Field>
          {course.procurementNote && (
            <Field label="Catatan pengadaan" span>
              {course.procurementNote}
            </Field>
          )}
        </SimpleGrid>
      )}
      {!compact && <ShownIn course={course} classes={classes} />}
      {extra}
    </Stack>
  );
}

export function ClassSummary({ cls, vendorId = null }) {
  const method = METHODS[cls.method];
  const trainers = useTrainers();
  const templates = useCertTemplates();
  const ids = classTrainerIds(cls);
  const trainerNames = (cls.qid ? cls.qubisaTrainers || [] : (trainers.data || []).filter((t) => ids.includes(t.id))).map((t) => t.name);
  const subcons = useAllSubcons();
  const subcon = (subcons.data?.subcons || []).find((s) => s.id === cls.subconId);
  const wallets = useLmsWallets();
  const wallet = (wallets.data || []).find((w) => w.id === cls.walletId);
  return (
    <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
      {(cls.images || []).length > 0 && (
        <Box sx={{ gridColumn: '1 / -1' }}>
          <Group spacing="sm">
            {cls.images.map((img) => (
              <Image key={img.id} src={img.dataUrl} width={120} height={70} fit="cover" radius="sm" alt={img.name} />
            ))}
          </Group>
        </Box>
      )}
      <Field label="Kategori dan tipe">{[labelOf(CLASS_CATEGORIES, cls.category), labelOf(CLASS_TYPES, cls.classType)].filter(Boolean).join(' · ')}</Field>
      <Field label="Tingkat kesulitan">{labelOf(DIFFICULTIES, cls.difficulty)}</Field>
      <Field label="Metode">{method ? method.label : ''}</Field>
      <Field label="Jadwal">
        {cls.startDate || cls.endDate ? `${formatDateRange(cls.startDate, cls.endDate, !!cls.noEndDate)}${cls.startTime ? ` · ${cls.noEndDate ? `mulai ${cls.startTime}` : `${cls.startTime}–${cls.endTime || '?'}`}` : ''}` : ''}
      </Field>
      {['off', 'hyb'].includes(cls.method) && <Field label="Kota pelaksanaan">{cls.city}</Field>}
      <Field label="Lokasi atau tautan">{cls.method === 'osl' || cls.method === 'hyb' ? 'Tidak perlu' : cls.location}</Field>
      <Field label="Peserta">{cls.unlimitedQuota || (cls.quota !== '' && cls.quota !== null) ? quotaText(cls) : ''}</Field>
      <Field label="Target Wajib Kelas">{hasTarget(cls) ? `${targetCount(cls.target)} orang` : 'Tidak ada'}</Field>
      <Field label="Akses publik">{cls.isPublic === true ? 'Ya' : cls.isPublic === false ? 'Tidak' : ''}</Field>
      <Field label="Metode pembayaran">
        {[PAYMENT_METHODS[cls.paymentMethod]?.label, wallet ? `${wallet.name} (saldo ${rupiah(wallet.balance)})` : null].filter(Boolean).join(' · ')}
      </Field>
      <Field label="Harga katalog">{cls.price !== '' && cls.price !== null ? rupiah(cls.price) : ''}</Field>
      <Field label={cls.qid ? 'Harga Qubisa' : 'Harga Subcon / Vendor'}>
        {cls.qid ? `${rupiah(cls.qubisaPrice)} / peserta${cls.priceVendor ? ` · ditahan dari wallet ${rupiah(cls.priceVendor)}` : ''}` : [cls.priceSubcon !== '' && cls.priceSubcon != null ? `${rupiah(cls.priceSubcon)}${cls.subconLumpsum ? ' (lumpsum)' : ' / peserta'}` : null, cls.priceVendor ? rupiah(cls.priceVendor) : null]
          .filter(Boolean)
          .join(' / ') || '-'}
      </Field>
      <Field label="Level evaluasi">
        {cls.evaluationLevel ? `Level ${cls.evaluationLevel}${cls.evaluationLevel === '3' ? ` · ${cls.evalStages || '?'} tahap, ${cls.evalPeriod || '?'} bulan · ${evalQuestionsOf(cls).length} pernyataan${cls.evalQuestions ? '' : ' bawaan'}` : ''}` : 'Tidak ada'}
      </Field>
      <Field label="Contact person">{cls.contactPerson || '-'}</Field>
      {/* Kelas Qubisa: dokumen pendukung terkunci kosong, jadi tidak ditampilkan. */}
      {!cls.qid && <Field label="Dokumen pendukung">{(cls.documents || []).length ? cls.documents.map((d) => d.name).join(', ') : '-'}</Field>}
      <Field label="Trainer">{trainerNames.length ? trainerNames.join(', ') : '-'}</Field>
      <Field label="Materi">
        {cls.qid ? 'Dikelola Qubisa' : cls.materialMode === 'self' ? 'Disusun sendiri' : cls.materialMode === 'subcon' ? `Diserahkan ke ${subcon?.name || 'Subcon'}` : ''}
      </Field>
      <Box sx={{ gridColumn: '1 / -1' }}>
        <Text size="xs" color="dimmed" weight={500} mb={6}>
          Sertifikat dan tes
        </Text>
        <Group spacing={6}>
          {(cls.certificates || []).map((c) => (
            <Badge key={c} radius="sm" variant="light" sx={{ textTransform: 'none' }}>
              {CERT_TYPES[c].label}
              {templates.data ? ` · ${resolveTemplate(templates.data, cls, c, vendorId)?.title || 'tanpa template'}` : ''}
            </Badge>
          ))}
          {!cls.qid && (
            <>
              <Badge radius="sm" color={cls.hasPreTest ? 'teal' : 'gray'} variant="light" sx={{ textTransform: 'none' }}>
                {cls.hasPreTest ? 'Ada pre-test' : 'Tanpa pre-test'}
              </Badge>
              <Badge radius="sm" color={cls.hasPostTest ? 'teal' : 'gray'} variant="light" sx={{ textTransform: 'none' }}>
                {cls.hasPostTest ? `Post-test · lulus ≥ ${cls.passingGrade || '?'}` : 'Tanpa post-test'}
              </Badge>
            </>
          )}
          {cls.needApproval && (
            <Badge radius="sm" color="yellow" variant="light" sx={{ textTransform: 'none' }}>
              Pendaftaran perlu persetujuan
            </Badge>
          )}
          {cls.needBast && (
            <Badge radius="sm" color="gray" variant="light" sx={{ textTransform: 'none' }}>
              Perlu BAST
            </Badge>
          )}
        </Group>
      </Box>
      {cls.specificInfo && (
        <Field label="Keterangan spesifik" span>
          {cls.specificInfo}
        </Field>
      )}
      {cls.specificGoal && (
        <Field label="Tujuan spesifik" span>
          {cls.specificGoal}
        </Field>
      )}
      {cls.description && (
        <Field label="Deskripsi kelas" span>
          {cls.description}
        </Field>
      )}
      {cls.qid && (cls.competencies || []).length > 0 && (
        <Field label="Kompetensi" span>
          {cls.competencies.join(', ')}
        </Field>
      )}
      {cls.qid && cls.adminNote && (
        <Field label="Catatan administrasi" span>
          {cls.adminNote}
        </Field>
      )}
    </SimpleGrid>
  );
}

function QuestionList({ test, quiz }) {
  return (
    <List size="sm" spacing={4} type="ordered" mt={6}>
      {(test.questions || []).map((q) => (
        <List.Item key={q.id}>
          {q.text || '(pertanyaan kosong)'}{' '}
          <Text component="span" size="xs" color="dimmed">
            · {QUESTION_TYPES[q.type || 'mc']}
            {quiz && q.options?.[q.answer] ? ` · jawaban: ${q.options[q.answer]}` : ''}
            {!quiz && (() => {
              const t = testQuestion(q);
              const best = (t.options || []).filter((o, i) => o?.trim() && optionPoints(t)[i] > 0);
              return `${best.length ? ` · berpoin: ${best.join(', ')}` : ''} · maks ${maxPoints(t)} poin${isRequired(t) ? '' : ' · tidak wajib'}`;
            })()}
          </Text>
        </List.Item>
      ))}
    </List>
  );
}

// Materi kelas di dalam pengajuan: daftar chapter dan soal yang bisa dibuka,
// dengan slot catatan per item (dipakai saat review Corpu).
export function MaterialSummary({ cls, index, classes, renderItemAside }) {
  const content = draftContent(cls);
  const label = classes ? classDisplayName(classes, index) : cls.name || `Kelas ${index + 1}`;
  const total = content.chapters.reduce((sum, c) => sum + (Number(c.minutes) || 0), 0);
  const items = [
    content.preTest && { key: `class:${index}:pre`, title: 'Pre-test', meta: `${content.preTest.questions.length} soal · ${content.preTest.durationMinutes || '-'} menit`, test: content.preTest },
    ...content.chapters.map((c, i) => ({
      key: `class:${index}:ch:${c.id}`,
      title: `${i + 1}. ${c.title || 'Tanpa nama'}`,
      meta: `${CHAPTER_TYPES[c.type]?.label || '-'} · ${formatMinutes(c.minutes)} LH`,
      chapter: c,
    })),
    content.postTest && { key: `class:${index}:post`, title: 'Post-test', meta: `${content.postTest.questions.length} soal · ${content.postTest.durationMinutes || '-'} menit`, test: content.postTest },
  ].filter(Boolean);

  return (
    <Box mt="md">
      <Group position="apart" mb={6}>
        <Text size="xs" color="dimmed" weight={500}>
          Materi kelas · {content.chapters.length} chapter · {formatMinutes(total)} Learning Hours
        </Text>
      </Group>
      <Accordion variant="separated" radius="md" chevronPosition="left">
        {items.map((it) => (
          <Accordion.Item key={it.key} value={it.key}>
            <Accordion.Control>
              <Group position="apart" noWrap>
                <Text size="sm" weight={600} lineClamp={1}>
                  {it.title}
                </Text>
                <Text size="xs" color="dimmed" sx={{ flexShrink: 0 }}>
                  {it.meta}
                </Text>
              </Group>
            </Accordion.Control>
            <Accordion.Panel>
              {it.chapter && (
                <Stack spacing={6}>
                  {it.chapter.video && (
                    <Text size="sm">
                      Video: {it.chapter.video.name}
                      {it.chapter.video.duration ? ` (${formatDuration(it.chapter.video.duration)})` : ''}
                    </Text>
                  )}
                  {it.chapter.url && <Text size="sm">Tautan: {it.chapter.url}</Text>}
                  {it.chapter.fileName && <Text size="sm">Berkas: {it.chapter.fileName}</Text>}
                  {it.chapter.summary && <Text size="sm">{it.chapter.summary}</Text>}
                  {it.chapter.body && (
                    <Text size="sm" color="dimmed" sx={{ whiteSpace: 'pre-line' }} lineClamp={6}>
                      {it.chapter.body}
                    </Text>
                  )}
                  {it.chapter.type === 'kuis' && <QuestionList quiz test={{ questions: it.chapter.questions || [] }} />}
                  {(it.chapter.points || []).filter((x) => x && x.trim()).length > 0 && (
                    <List size="sm" spacing={2}>
                      {it.chapter.points.filter((x) => x && x.trim()).map((x) => (
                        <List.Item key={x}>{x}</List.Item>
                      ))}
                    </List>
                  )}
                </Stack>
              )}
              {it.test && <QuestionList test={it.test} />}
              {renderItemAside && <Box mt="sm">{renderItemAside(it.key, `${label} · ${it.title}`)}</Box>}
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </Box>
  );
}

// Ringkasan lengkap pengajuan, dipakai di detail Vendor, langkah "Periksa dan
// kirim", dan layar review CRPU. `renderAside(sectionKey, label)` menambahkan
// konten di tiap bagian (catatan revisi atau kolom catatan reviewer).
export default function SubmissionSummary({ sub, renderAside, renderItemAside, highlightSection }) {
  const sections = [];
  if (sub.type === 'COURSE') {
    sections.push({ key: 'course', label: 'Tentang kursus', body: <CourseSummary course={sub.course} classes={sub.classes} /> });
  }
  sub.classes.forEach((cls, i) => {
    const label = classDisplayName(sub.classes, i);
    sections.push({
      key: `class:${i}`,
      label,
      sub: `Batch ${cls.batch || 1}`,
      body: (
        <>
          <ClassSummary cls={cls} vendorId={sub.organizerType === 'vendor' || sub.createdBy === 'vendor' ? sub.vendorId : null} />
          {cls.materialMode === 'self' && <MaterialSummary cls={cls} index={i} classes={sub.classes} renderItemAside={renderItemAside} />}
        </>
      ),
    });
  });

  return (
    <Stack spacing="md">
      {sections.map((s) => (
        <Surface
          key={s.key}
          id={`section-${s.key}`}
          sx={
            highlightSection?.(s.key)
              ? { borderColor: '#F79009', boxShadow: '0 0 0 3px rgba(247,144,9,0.12)' }
              : undefined
          }
        >
          <Group position="apart" mb="sm" align="flex-start">
            <Box>
              <SectionLabel>{s.key === 'course' ? 'Bagian kursus' : 'Bagian kelas'}</SectionLabel>
              <Text weight={700} size="lg" mt={-4}>
                {s.label}
              </Text>
              {s.sub && (
                <Text size="xs" color="dimmed">
                  {s.sub}
                </Text>
              )}
            </Box>
          </Group>
          {s.body}
          {renderAside && (
            <>
              <Divider my="md" />
              {renderAside(s.key, s.label)}
            </>
          )}
        </Surface>
      ))}
    </Stack>
  );
}
