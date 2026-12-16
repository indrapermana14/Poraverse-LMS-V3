// Editor tutorial satu halaman. Draf tersimpan otomatis; terbit setelah lengkap.
import { useEffect, useRef, useState } from 'react';
import { ActionIcon, Alert, Autocomplete, Badge, Box, Button, Group, Image, Modal, MultiSelect, Select, SimpleGrid, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconArrowDown, IconArrowLeft, IconArrowUp, IconEye, IconPhoto, IconPlus, IconTrash } from '@tabler/icons-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCurrentUser, useHelpAdmin, useSaveTutorial } from '@/data/hooks';
import { HELP_ROLES, TUTORIAL_GROUPS, emptyTutorial, tutorialProblems } from '@/data/helpApi';
import { uid } from '@/data/db';
import { putVideo } from '@/data/videoStore';
import { ROLE_LABELS } from '@/data/seed';
import { isPusatRole } from '@/data/rules';
import BlobImage from '@/components/BlobImage';
import { PageHeader, PageLoader, Surface } from '@/components/ui';
import { Extra } from './GuidePage';
import SwimLane from './SwimLane';
import { PUSAT_ONLY } from './TutorialPage';

const ACTORS = ['Anda', 'Peserta', 'Atasan', 'Vendor', 'Subcon', 'Admin', 'Superadmin', 'Sistem'];
const IMAGE_MAX = 5 * 1024 * 1024;
const swap = (list, i, j) => {
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
};
const put = (list, i, x) => list.map((y, n) => (n === i ? x : y));

function RowTools({ name, i, n, onMove, onRemove }) {
  return (
    <Group spacing={2} noWrap>
      <ActionIcon aria-label={`Naikkan ${name} ${i + 1}`} disabled={i === 0} onClick={() => onMove(i - 1)}>
        <IconArrowUp size={16} />
      </ActionIcon>
      <ActionIcon aria-label={`Turunkan ${name} ${i + 1}`} disabled={i === n - 1} onClick={() => onMove(i + 1)}>
        <IconArrowDown size={16} />
      </ActionIcon>
      <ActionIcon color="red" aria-label={`Hapus ${name} ${i + 1}`} onClick={onRemove}>
        <IconTrash size={16} />
      </ActionIcon>
    </Group>
  );
}
function StepImage({ image, title, onChange }) {
  const input = useRef(null);
  const pick = async (f) => {
    if (!f) return;
    const bad = !/^image\/(png|jpeg|webp)$/.test(f.type) ? 'Gambar harus PNG, JPG, atau WEBP.' : f.size > IMAGE_MAX ? 'Ukuran gambar maksimal 5 MB.' : '';
    if (bad) return showNotification({ color: 'red', title: 'Gambar tidak bisa dipakai', message: bad });
    try {
      const id = uid('img');
      await putVideo(id, f);
      onChange({ id, name: f.name });
    } catch (e) {
      showNotification({ color: 'red', title: 'Gambar gagal disimpan', message: e.message });
    }
    return null;
  };
  return (
    <Box>
      <input ref={input} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
      <Group spacing="xs">
        <Button size="xs" variant="default" leftIcon={<IconPhoto size={14} />} onClick={() => input.current.click()}>
          {image ? 'Ganti gambar' : 'Tambah gambar'}
        </Button>
        {image && (
          <Button size="xs" variant="subtle" color="red" onClick={() => onChange(null)}>
            Hapus gambar
          </Button>
        )}
        <Text size="xs" color="dimmed">
          PNG, JPG, atau WEBP, maksimal 5 MB
        </Text>
      </Group>
      {image && <BlobImage id={image.id} alt={`Gambar ${title}`} />}
    </Box>
  );
}
const Part = ({ title, desc, children, error }) => (
  <Surface>
    <Text weight={700}>{title}</Text>
    {desc && (
      <Text size="sm" color="dimmed">
        {desc}
      </Text>
    )}
    <Box mt="md">{children}</Box>
    {error && (
      <Text size="sm" color="red" mt="xs">
        {error}
      </Text>
    )}
  </Surface>
);

function Editor({ row }) {
  const navigate = useNavigate();
  const save = useSaveTutorial();
  const [c, setC] = useState(() => JSON.parse(JSON.stringify(row?.work || emptyTutorial())));
  const [id, setId] = useState(row?.id || null);
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState('');
  const [preview, setPreview] = useState(false);
  const dirty = useRef(false);
  const busy = useRef(Promise.resolve());
  const idRef = useRef(id);
  const base = !!row?.base;
  const p = tutorialProblems(c, base);
  const err = (k) => (show ? p[k] : null);
  const set = (x) => {
    dirty.current = true;
    setSaved('Belum tersimpan');
    setC((o) => ({ ...o, ...x }));
  };
  // Berurutan, supaya artikel baru tidak tersimpan dua kali.
  const write = (content, publish) => {
    busy.current = busy.current.catch(() => {}).then(async () => {
      const key = await save.mutateAsync({ id: idRef.current, content, publish, silent: true });
      idRef.current = key;
      setId(key);
      return key;
    });
    return busy.current;
  };
  useEffect(() => {
    if (!dirty.current) return undefined;
    const timer = setTimeout(() => {
      dirty.current = false;
      setSaved('Menyimpan…');
      write(c, false).then(() => setSaved('Draf tersimpan'), () => setSaved('Gagal menyimpan'));
    }, 900);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c]);
  const publish = async () => {
    setShow(true);
    if (Object.keys(p).length) return;
    dirty.current = false;
    try {
      await write(c, true);
      navigate('/crpu/tutorial');
    } catch {
      setSaved('Gagal menerbitkan');
    }
  };
  // Keluar sebelum jeda simpan selesai: simpan dulu.
  const leave = async () => {
    if (dirty.current) {
      dirty.current = false;
      await write(c, false).catch(() => {});
    }
    navigate('/crpu/tutorial');
  };
  return (
    <>
      <Button variant="subtle" px={0} mb="xs" leftIcon={<IconArrowLeft size={16} />} onClick={leave}>
        Kelola Tutorial
      </Button>
      <PageHeader
        title={row ? 'Ubah tutorial' : 'Tambah tutorial'}
        subtitle={saved || (row?.draft ? 'Melanjutkan draf' : 'Draf tersimpan otomatis')}
        actions={
          <>
            <Button variant="default" leftIcon={<IconEye size={16} />} onClick={() => setPreview(true)}>
              Pratinjau
            </Button>
            <Button loading={save.isLoading && !dirty.current && saved === ''} onClick={publish}>
              Terbitkan
            </Button>
          </>
        }
      />
      <Stack spacing="lg">
        {show && Object.keys(p).length > 0 && (
          <Alert color="red" radius="md" title={`${Object.keys(p).length} bagian belum lengkap`}>
            {Object.values(p).map((x) => (
              <Text size="sm" key={x}>
                • {x}
              </Text>
            ))}
          </Alert>
        )}
        <Part title="Informasi">
          <Stack spacing="md">
            <TextInput label="Judul" withAsterisk maxLength={100} value={c.title} onChange={(e) => set({ title: e.currentTarget.value })} error={err('title')} />
            <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
              <Select label="Kategori" withAsterisk placeholder="Pilih kategori" disabled={base} data={TUTORIAL_GROUPS} value={c.group || null} onChange={(group) => set({ group })} error={err('group')} withinPortal />
              <MultiSelect label="Peran" withAsterisk placeholder="Pilih peran" disabled={base} data={HELP_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }))} value={c.roles} onChange={(roles) => set({ roles })} error={err('roles')} withinPortal />
            </SimpleGrid>
            {base && (
              <Text size="xs" color="dimmed">
                Kategori dan peran artikel bawaan mengikuti sistem.
              </Text>
            )}
            <TextInput label="Halaman terkait" withAsterisk description="Ikon buku di halaman ini membuka artikel ini; juga dipakai tombol Coba langsung." placeholder="/belajar" value={c.path} onChange={(e) => set({ path: e.currentTarget.value.trim() })} error={err('path')} />
            <Textarea label="Ringkasan" withAsterisk autosize minRows={2} value={c.intro} onChange={(e) => set({ intro: e.currentTarget.value })} error={err('intro')} />
            <TextInput label="Tautan video" description="Opsional, diawali https://" placeholder="https://" value={c.video} onChange={(e) => set({ video: e.currentTarget.value.trim() })} error={err('video')} />
          </Stack>
        </Part>
        <Part title="Diagram alur" desc="Siapa melakukan apa, dari awal sampai selesai. Tampil sebagai diagram dengan satu jalur per pelaku. Bila diubah, diagram artikel memakai alur ini, menggantikan diagram proses bisnis bawaan." error={err('flow')}>
          <Stack spacing="xs">
            {c.flow.map(([who, label], i) => (
              <Group key={i} noWrap spacing="xs" align="flex-end">
                <Autocomplete label={i ? undefined : 'Pelaku'} aria-label={`Pelaku ${i + 1}`} data={ACTORS} value={who} onChange={(v) => set({ flow: put(c.flow, i, [v, label]) })} sx={{ width: 160, flexShrink: 0, '@media (max-width: 600px)': { width: 110 } }} />
                <TextInput label={i ? undefined : 'Tindakan'} aria-label={`Tindakan ${i + 1}`} value={label} onChange={(e) => set({ flow: put(c.flow, i, [who, e.currentTarget.value]) })} sx={{ flexGrow: '1 !important' }} />
                <RowTools name="alur" i={i} n={c.flow.length} onMove={(j) => set({ flow: swap(c.flow, i, j) })} onRemove={() => set({ flow: c.flow.filter((_, n) => n !== i) })} />
              </Group>
            ))}
          </Stack>
          <Button mt="sm" size="xs" variant="light" leftIcon={<IconPlus size={14} />} onClick={() => set({ flow: [...c.flow, ['', '']] })}>
            Tambah alur
          </Button>
        </Part>
        {c.shots.length > 0 && (
          <Part title="Gambar halaman bernomor" desc="Gambar dan nomornya mengikuti sistem; judul dan keterangannya bisa diubah." error={err('shots')}>
            <Stack spacing="xl">
              {c.shots.map((s, i) => (
                <SimpleGrid key={i} cols={2} breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
                  <Image src={`/panduan/${row.id}-${i + 1}.jpg`} alt={`Gambar ${s.title}`} radius="md" withPlaceholder styles={{ image: { border: '1px solid #E4E8EE' } }} />
                  <Stack spacing="xs">
                    <TextInput label="Judul gambar" value={s.title} onChange={(e) => set({ shots: put(c.shots, i, { ...s, title: e.currentTarget.value }) })} />
                    {s.marks.map((m, j) => (
                      <Group key={j} noWrap spacing="xs" align="flex-start">
                        <Badge mt={8} color="orange" variant="filled">
                          {j + 1}
                        </Badge>
                        <TextInput aria-label={`Judul nomor ${j + 1} gambar ${i + 1}`} value={m[1]} onChange={(e) => set({ shots: put(c.shots, i, { ...s, marks: put(s.marks, j, [m[0], e.currentTarget.value, m[2]]) }) })} sx={{ width: 140, flexShrink: 0 }} />
                        <Textarea aria-label={`Keterangan nomor ${j + 1} gambar ${i + 1}`} autosize value={m[2]} onChange={(e) => set({ shots: put(c.shots, i, { ...s, marks: put(s.marks, j, [m[0], m[1], e.currentTarget.value]) }) })} sx={{ flexGrow: '1 !important' }} />
                      </Group>
                    ))}
                  </Stack>
                </SimpleGrid>
              ))}
            </Stack>
          </Part>
        )}
        <Part title="Langkah-langkah" desc={base ? 'Langkah tambahan, opsional.' : 'Langkah beserta gambarnya.'} error={err('steps')}>
          <Stack spacing="md">
            {c.steps.map((s, i) => (
              <Box key={i} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
                <Group position="apart" mb="xs">
                  <Text weight={600} size="sm">
                    Langkah {i + 1}
                  </Text>
                  <RowTools name="langkah" i={i} n={c.steps.length} onMove={(j) => set({ steps: swap(c.steps, i, j) })} onRemove={() => set({ steps: c.steps.filter((_, n) => n !== i) })} />
                </Group>
                <Stack spacing="sm">
                  <TextInput placeholder="Judul langkah" aria-label={`Judul langkah ${i + 1}`} value={s.title} onChange={(e) => set({ steps: put(c.steps, i, { ...s, title: e.currentTarget.value }) })} />
                  <Textarea placeholder="Keterangan" aria-label={`Keterangan langkah ${i + 1}`} autosize minRows={2} value={s.text} onChange={(e) => set({ steps: put(c.steps, i, { ...s, text: e.currentTarget.value }) })} />
                  <StepImage image={s.image} title={s.title} onChange={(image) => set({ steps: put(c.steps, i, { ...s, image }) })} />
                </Stack>
              </Box>
            ))}
          </Stack>
          <Button mt="sm" size="xs" variant="light" leftIcon={<IconPlus size={14} />} onClick={() => set({ steps: [...c.steps, { title: '', text: '', image: null }] })}>
            Tambah langkah
          </Button>
        </Part>
        <Part title="Tips" desc="Opsional." error={err('tips')}>
          <Stack spacing="xs">
            {c.tips.map((t, i) => (
              <Group key={i} noWrap spacing="xs">
                <TextInput aria-label={`Tips ${i + 1}`} value={t} onChange={(e) => set({ tips: put(c.tips, i, e.currentTarget.value) })} sx={{ flexGrow: '1 !important' }} />
                <RowTools name="tips" i={i} n={c.tips.length} onMove={(j) => set({ tips: swap(c.tips, i, j) })} onRemove={() => set({ tips: c.tips.filter((_, n) => n !== i) })} />
              </Group>
            ))}
          </Stack>
          <Button mt="sm" size="xs" variant="light" leftIcon={<IconPlus size={14} />} onClick={() => set({ tips: [...c.tips, ''] })}>
            Tambah tips
          </Button>
        </Part>
        {base && (
          <Text size="sm" color="dimmed">
            Penjelasan isian form, aturan, dan validasi artikel bawaan tidak bisa diubah karena mengikuti sistem.
          </Text>
        )}
      </Stack>
      <Modal opened={preview} onClose={() => setPreview(false)} size={960} title={<Text weight={700}>Pratinjau</Text>}>
        <Text weight={800} sx={{ fontSize: 28 }}>
          {c.title || 'Tanpa judul'}
        </Text>
        <Text size="lg" color="dimmed" mb="md">
          {c.intro}
        </Text>
        <SwimLane steps={(c.flow || []).filter(([who, label]) => who && label).map(([who, label]) => ({ who, label }))} label="Diagram alur" />
        <Extra topic={c} />
        {c.shots.map((s, i) => (
          <Box key={i} mt="lg">
            <Text weight={700} mb="xs">
              {s.title}
            </Text>
            <Image src={`/panduan/${row.id}-${i + 1}.jpg`} alt={s.title} radius="md" withPlaceholder />
            {s.marks.map((m, j) => (
              <Text size="sm" key={j}>
                {j + 1}. <b>{m[1]}</b>: {m[2]}
              </Text>
            ))}
          </Box>
        ))}
        {c.tips.length > 0 && (
          <Box mt="lg" p="md" sx={{ background: '#FFF9DB', borderRadius: 8 }}>
            {c.tips.map((t, i) => (
              <Text size="sm" key={i}>
                • {t}
              </Text>
            ))}
          </Box>
        )}
      </Modal>
    </>
  );
}

export default function TutorialEditor() {
  const { id } = useParams();
  const user = useCurrentUser();
  const { data, isLoading } = useHelpAdmin();
  if (!isPusatRole(user?.role)) return PUSAT_ONLY;
  if (isLoading) return <PageLoader />;
  const row = id === 'baru' ? null : data.tutorials.find((r) => r.id === id);
  if (id !== 'baru' && !row)
    return (
      <Alert color="orange" radius="md">
        Tutorial tidak ditemukan. <Link to="/crpu/tutorial">Kembali ke daftar</Link>
      </Alert>
    );
  return <Editor key={id} row={row} />;
}
