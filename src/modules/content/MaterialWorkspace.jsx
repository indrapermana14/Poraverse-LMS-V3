import { useEffect, useState } from 'react';
import { Box, Button, Group, Menu, Modal, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconCopy, IconPlus } from '@tabler/icons-react';
import { uid } from '@/data/db';
import RevisionNotes from '@/components/RevisionNotes';
import { Surface } from '@/components/ui';
import { ChapterForm, Outline, TestForm, newChapter } from './ContentEditor';
import ImportDialog from './ImportDialog';
import { cloneChapter } from './contentImport';
import { VideoJobsContext, useLessonVideoJobs, withVideo } from './VideoUpload';

const reidTest = (t) => (t ? { ...JSON.parse(JSON.stringify(t)), questions: (t.questions || []).map((q) => ({ ...q, id: uid('q') })) } : t);

// Penyusun materi tanpa simpan sendiri: dipakai di dalam pengajuan (Vendor dan
// Admin). `content` = { chapters, preTest, postTest }; perubahan dikirim lewat onChange.
export default function MaterialWorkspace({
  content,
  onChange,
  cls,
  canEdit = true,
  showErrors,
  notes = [],
  notePrefix,
  copySources = [],
}) {
  const [selected, setSelected] = useState(null);
  const [modalRemove, setModalRemove] = useState(null);
  const [pendingCopy, setPendingCopy] = useState(null);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (!selected) setSelected(content.preTest ? 'pre' : content.chapters[0]?.id || (content.postTest ? 'post' : null));
  }, [content, selected]);

  const setChapters = (chapters) => onChange({ ...content, chapters });
  // Kompres video dipegang di sini supaya tetap berjalan saat pindah chapter.
  const videoJobs = useLessonVideoJobs({
    onDone: (id, video) => setChapters(content.chapters.map((c) => (c.id === id ? withVideo(c, video) : c))),
  });
  const addChapter = () => {
    const c = newChapter();
    setChapters([...content.chapters, c]);
    setSelected(c.id);
  };
  const duplicate = (id) => {
    const idx = content.chapters.findIndex((c) => c.id === id);
    if (idx < 0) return;
    const copy = cloneChapter(content.chapters[idx]);
    setChapters([...content.chapters.slice(0, idx + 1), copy, ...content.chapters.slice(idx + 1)]);
    setSelected(copy.id);
  };
  const importChapters = ({ values, replace }) => {
    if (replace) videoJobs.cancelAll(); // chapter lama diganti semuanya
    setChapters(replace ? values : [...content.chapters, ...values]);
    if (values[0]) setSelected(values[0].id);
  };
  const reorder = (from, to) => {
    const next = [...content.chapters];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setChapters(next);
  };
  const remove = (id) => {
    const idx = content.chapters.findIndex((c) => c.id === id);
    const next = content.chapters.filter((c) => c.id !== id);
    videoJobs.cancel(id);
    setChapters(next);
    setSelected(next[Math.max(0, idx - 1)]?.id || (content.preTest ? 'pre' : 'post'));
    setModalRemove(null);
  };
  const copyFrom = (src) => {
    videoJobs.cancelAll(); // chapter lama diganti semuanya
    onChange({
      chapters: src.content.chapters.map((c) => ({ ...JSON.parse(JSON.stringify(c)), id: uid('ch') })),
      preTest: content.preTest ? reidTest(src.content.preTest) || content.preTest : null,
      postTest: content.postTest ? reidTest(src.content.postTest) || content.postTest : null,
    });
    setSelected(null);
    setPendingCopy(null);
  };
  const hasWork = content.chapters.length > 0 || (content.preTest?.questions || []).length > 0 || (content.postTest?.questions || []).length > 0;
  const askCopy = (src) => (hasWork ? setPendingCopy(src) : copyFrom(src));

  const noteKey = (k) => (k === 'pre' || k === 'post' ? `${notePrefix}:${k}` : `${notePrefix}:ch:${k}`);
  const noteKeys = notePrefix
    ? [content.preTest ? 'pre' : null, ...content.chapters.map((c) => c.id), content.postTest ? 'post' : null]
        .filter(Boolean)
        .filter((k) => notes.some((n) => n.section === noteKey(k) && !n.resolved))
    : [];
  const slot = (k) => (notePrefix ? <RevisionNotes notes={notes} section={noteKey(k)} /> : null);
  const chapterIndex = content.chapters.findIndex((c) => c.id === selected);

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '280px minmax(0, 1fr)', gap: 16, alignItems: 'start', '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
      <Stack spacing="sm">
        <Outline
          draft={content}
          selected={selected}
          onSelect={setSelected}
          onAdd={addChapter}
          onImport={() => setImporting(true)}
          onReorder={reorder}
          canEdit={canEdit}
          showErrors={showErrors}
          noteKeys={noteKeys}
          videoJobs={videoJobs.jobs}
        />
        {canEdit && copySources.length > 0 && (
          <Menu position="bottom-start" width={260} shadow="md">
            <Menu.Target>
              <Button variant="default" size="xs" leftIcon={<IconCopy size={14} />}>
                Salin materi dari kelas lain
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>Menggantikan materi kelas ini</Menu.Label>
              {copySources.map((src) => (
                <Menu.Item key={src.key} onClick={() => askCopy(src)}>
                  {src.name} · {src.content.chapters.length} chapter
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
        )}
      </Stack>
      <Box component="fieldset" disabled={!canEdit} sx={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        {selected === 'pre' && content.preTest && (
          <TestForm
            kind="pre"
            test={content.preTest}
            cls={cls}
            onChange={(preTest) => onChange({ ...content, preTest })}
            showErrors={showErrors}
            notesSlot={slot('pre')}
          />
        )}
        {selected === 'post' && content.postTest && (
          <TestForm
            kind="post"
            test={content.postTest}
            cls={cls}
            onChange={(postTest) => onChange({ ...content, postTest })}
            showErrors={showErrors}
            notesSlot={slot('post')}
          />
        )}
        {chapterIndex >= 0 && (
          <VideoJobsContext.Provider value={videoJobs}>
            <ChapterForm
              key={selected}
              chapter={content.chapters[chapterIndex]}
              index={chapterIndex}
              onChange={(c) => setChapters(content.chapters.map((x, j) => (j === chapterIndex ? c : x)))}
              onRemove={() => (modalRemove === selected ? remove(selected) : setModalRemove(selected))}
              onDuplicate={canEdit ? () => duplicate(selected) : undefined}
              showErrors={showErrors}
              notesSlot={slot(selected)}
            />
          </VideoJobsContext.Provider>
        )}
        {modalRemove && modalRemove === selected && (
          <Text size="xs" color="red" mt={6}>
            Tekan “Hapus chapter” sekali lagi untuk menghapus.
          </Text>
        )}
        {!content.chapters.length && !['pre', 'post'].includes(selected) && (
          <Surface>
            <Stack align="center" py="xl" spacing="sm">
              <ThemeIcon size={44} radius="xl" variant="light">
                <IconPlus size={22} />
              </ThemeIcon>
              <Text weight={600}>Belum ada chapter</Text>
              {canEdit && (
                <Button leftIcon={<IconPlus size={16} />} onClick={addChapter}>
                  Tambah chapter
                </Button>
              )}
            </Stack>
          </Surface>
        )}
      </Box>
      <ImportDialog opened={importing} onClose={() => setImporting(false)} kind="chapter" existingCount={content.chapters.length} onApply={importChapters} />
      <Modal opened={!!pendingCopy} onClose={() => setPendingCopy(null)} centered zIndex={300} title={<Text weight={700}>Salin materi?</Text>}>
        <Text size="sm">
          Chapter dan soal di kelas ini akan diganti dengan salinan dari <b>{pendingCopy?.name}</b>. Materi yang sudah Anda susun di kelas ini akan hilang.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setPendingCopy(null)}>
            Batal
          </Button>
          <Button onClick={() => copyFrom(pendingCopy)}>Ganti dengan salinan</Button>
        </Group>
      </Modal>
    </Box>
  );
}
