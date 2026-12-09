import { useEffect, useState } from 'react';
import { Alert, Badge, Box, Button, Checkbox, Group, Loader, Modal, Radio, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconAlertTriangle, IconCheck, IconX } from '@tabler/icons-react';
import { useCopyContent, useCopyTargets } from '@/data/contentCopyHooks';
import { CHAPTER_TYPES, missingChapter, missingTest } from '@/data/rules';
import { formatMinutes } from '@/data/format';

const TEST_NAME = { pre: 'Pre-test', post: 'Post-test' };

// Menyalin satu chapter atau satu tes dari draft editor ke kelas lain di kursus
// yang sama. `item` = { kind: 'chapter', chapter } atau { kind: 'pre' | 'post', test }.
// `videoBusy`: video chapter ini masih diproses, jadi belum bisa ikut disalin.
export default function CopyToClassDialog({ opened, onClose, classId, role, item, videoBusy = false, zIndex = 300 }) {
  const kind = item?.kind || 'chapter';
  const isChapter = kind === 'chapter';
  const targets = useCopyTargets({ classId, role, kind, enabled: opened });
  const copy = useCopyContent();
  const [picked, setPicked] = useState([]);
  const [mode, setMode] = useState('append');
  const [results, setResults] = useState(null);

  useEffect(() => {
    if (opened) {
      setPicked([]);
      setMode('append');
      setResults(null);
    }
  }, [opened]);

  if (!item) return null;
  const list = targets.data || [];
  const eligible = list.filter((t) => t.eligible);
  const chapter = item.chapter;
  const test = item.test;
  const incomplete = isChapter ? missingChapter(chapter).length > 0 : missingTest(test).length > 0;
  const questionCount = isChapter ? (chapter.questions || []).length : (test.questions || []).length;
  const noun = isChapter ? 'chapter' : TEST_NAME[kind].toLowerCase();
  const title = isChapter ? 'Salin chapter ke kelas lain' : `Salin ${noun} ke kelas lain`;
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const liveCount = list.filter((t) => picked.includes(t.id) && t.live).length;

  const run = async () => {
    try {
      setResults(await copy.mutateAsync({ classId, role, kind, chapter, test, targetIds: picked, replace: !isChapter && mode === 'replace' }));
    } catch {
      // galat ditampilkan oleh hook
    }
  };

  const failed = (results || []).filter((r) => !r.ok).length;

  return (
    <Modal opened={opened} onClose={onClose} centered size="lg" zIndex={zIndex} closeOnClickOutside={false} title={<Text weight={700}>{results ? 'Hasil penyalinan' : title}</Text>}>
      {results ? (
        <Stack spacing="sm">
          <Text size="sm">
            {failed === 0 ? `Tersalin ke ${results.length} kelas.` : `${results.length - failed} dari ${results.length} kelas berhasil. Kelas yang gagal tidak berubah.`}
          </Text>
          {results.map((r) => (
            <Group key={r.id} spacing="sm" noWrap align="flex-start">
              <ThemeIcon size={22} radius="xl" color={r.ok ? 'teal' : 'red'} variant="light">
                {r.ok ? <IconCheck size={14} /> : <IconX size={14} />}
              </ThemeIcon>
              <Box>
                <Text size="sm" weight={600}>
                  {r.name}
                </Text>
                <Text size="xs" color={r.ok ? 'dimmed' : 'red'}>
                  {r.ok ? (isChapter ? 'Chapter ditambahkan di urutan paling akhir.' : mode === 'replace' ? 'Soal diganti dengan salinan.' : 'Soal ditambahkan ke yang sudah ada.') : r.message}
                </Text>
              </Box>
            </Group>
          ))}
          <Group position="right" mt="xs">
            <Button onClick={onClose}>Tutup</Button>
          </Group>
        </Stack>
      ) : (
        <Stack spacing="md">
          <Box sx={{ background: '#F8FAFC', borderRadius: 12, padding: 14 }}>
            <Text size="xs" color="dimmed" mb={2}>
              Yang disalin
            </Text>
            <Text size="sm" weight={600}>
              {isChapter ? chapter.title || 'Chapter tanpa nama' : TEST_NAME[kind]}
            </Text>
            <Text size="sm" color="dimmed">
              {isChapter
                ? [CHAPTER_TYPES[chapter.type]?.label, Number(chapter.minutes) > 0 ? formatMinutes(Number(chapter.minutes)) : null, chapter.type === 'kuis' ? `${questionCount} soal kuis` : null, chapter.type === 'video' && chapter.video ? 'berikut videonya' : null]
                    .filter(Boolean)
                    .join(' · ')
                : `${questionCount} soal · durasi ${test.durationMinutes || '-'} menit`}
            </Text>
            <Text size="xs" color="dimmed" mt={6}>
              {isChapter
                ? 'Isi chapter seperti yang sekarang terlihat di halaman ini, termasuk ringkasan dan poin penting. Chapter ditambahkan di urutan paling akhir kelas tujuan.'
                : 'Semua soal seperti yang sekarang terlihat di halaman ini. Batas lulus dan jumlah kesempatan tetap mengikuti pengaturan kelas tujuan.'}
            </Text>
          </Box>

          {incomplete && (
            <Alert color="yellow" icon={<IconAlertTriangle size={18} />} radius="md">
              <Text size="sm">Bagian ini belum lengkap. Kekurangannya ikut tersalin dan perlu dilengkapi di tiap kelas tujuan.</Text>
            </Alert>
          )}
          {videoBusy && (
            <Alert color="yellow" icon={<IconAlertTriangle size={18} />} radius="md">
              <Text size="sm">Video chapter ini masih diproses. Tunggu sampai selesai supaya videonya ikut tersalin.</Text>
            </Alert>
          )}

          <Box>
            <Text size="sm" weight={600} mb={6}>
              Kelas tujuan di kursus ini
            </Text>
            {targets.isLoading ? (
              <Group spacing={8}>
                <Loader size="sm" />
                <Text size="sm" color="dimmed">
                  Memuat daftar kelas…
                </Text>
              </Group>
            ) : list.length === 0 ? (
              <Text size="sm" color="dimmed">
                Kursus ini belum punya kelas lain yang bisa Anda buka.
              </Text>
            ) : (
              <Stack spacing={6}>
                {list.map((t) => (
                  <Box key={t.id} p={10} sx={{ border: '1px solid #E4E8EE', borderRadius: 10, background: t.eligible ? '#fff' : '#F9FAFB' }}>
                    <Group position="apart" noWrap align="flex-start">
                      <Checkbox
                        checked={picked.includes(t.id)}
                        disabled={!t.eligible}
                        onChange={() => toggle(t.id)}
                        label={
                          <Box>
                            <Text size="sm" weight={600}>
                              {t.name}
                            </Text>
                            <Text size="xs" color={t.eligible ? 'dimmed' : 'red'}>
                              {t.eligible
                                ? `${t.chapterCount} chapter${t.questionCount !== null ? ` · ${t.questionCount} soal ${noun}` : ''}${t.live ? ' · sudah dipakai peserta, salinan langsung berlaku' : ''}`
                                : `Tidak bisa disalin: ${t.reason}`}
                            </Text>
                          </Box>
                        }
                      />
                      <Badge color={t.statusColor} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                        {t.statusLabel}
                      </Badge>
                    </Group>
                  </Box>
                ))}
                {eligible.length === 0 && (
                  <Text size="sm" color="dimmed">
                    Belum ada kelas lain yang materinya bisa Anda ubah saat ini.
                  </Text>
                )}
              </Stack>
            )}
          </Box>

          {!isChapter && eligible.length > 0 && (
            <Radio.Group value={mode} onChange={setMode} label="Soal yang sudah ada di kelas tujuan" orientation="vertical" spacing={6}>
              <Radio value="append" label="Tetap ada; soal salinan ditambahkan di bawahnya" />
              <Radio value="replace" label="Diganti dengan soal salinan (durasi tes ikut disalin)" />
            </Radio.Group>
          )}
          {!isChapter && mode === 'replace' && picked.length > 0 && (
            <Alert color="red" icon={<IconAlertTriangle size={18} />} radius="md">
              <Text size="sm">
                Soal {noun} yang sekarang ada di {picked.length} kelas terpilih akan dihapus dan tidak bisa dikembalikan.
              </Text>
            </Alert>
          )}
          {liveCount > 0 && (
            <Alert color="orange" icon={<IconAlertTriangle size={18} />} radius="md">
              <Text size="sm">{liveCount} kelas terpilih materinya sudah dipakai peserta. Salinan langsung terlihat oleh peserta kelas itu.</Text>
            </Alert>
          )}

          <Group position="right">
            <Button variant="default" onClick={onClose}>
              Batal
            </Button>
            <Button color={!isChapter && mode === 'replace' ? 'red' : undefined} disabled={!picked.length || videoBusy} loading={copy.isLoading} onClick={run}>
              {picked.length ? `Salin ke ${picked.length} kelas` : 'Salin'}
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}
