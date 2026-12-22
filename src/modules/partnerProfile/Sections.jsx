// Bagian profil mitra yang punya tambah/hapus sendiri: kontak, galeri, dokumen.
import { useRef, useState } from 'react';
import { ActionIcon, Badge, Box, Button, FileButton, Group, Modal, Select, SimpleGrid, Stack, Text, TextInput, Textarea, Tooltip, UnstyledButton } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconDownload, IconFileText, IconMail, IconPencil, IconPhone, IconPhoto, IconPlus, IconTrash, IconUpload, IconUser } from '@tabler/icons-react';
import {
  useAddGalleryItem,
  useAddPartnerDocument,
  useDeleteGalleryItem,
  useDeletePartnerContact,
  useDeletePartnerDocument,
  useSavePartnerContact,
} from '@/data/partnerProfileHooks';
import { DOCUMENT_ACCEPT, PROFILE_LIMIT, documentProblem } from '@/data/partnerProfileApi';
import { formatDate } from '@/data/format';
import { formatSize } from '@/data/videoStore';
import { CoverArt, EmptyState, Surface } from '@/components/ui';
import { IMAGE_ACCEPT, IMAGE_RULE, MediaImage, downloadMedia, removeMedia, storeFile, storeImage } from './media';

function ConfirmDelete({ opened, title, body, loading, onClose, onConfirm }) {
  return (
    <Modal opened={opened} onClose={onClose} centered size={440} zIndex={320} title={<Text weight={700}>{title}</Text>}>
      <Text size="sm" color="dimmed">
        {body}
      </Text>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose} disabled={loading}>
          Batal
        </Button>
        <Button color="red" onClick={onConfirm} loading={loading}>
          Hapus
        </Button>
      </Group>
    </Modal>
  );
}

// ---------- Kontak ----------
const EMPTY_CONTACT = { id: null, name: '', role: '', email: '', phone: '' };

export function ContactsCard({ kind, data }) {
  const { partner, contacts, can } = data;
  const save = useSavePartnerContact();
  const remove = useDeletePartnerContact();
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const withRole = kind === 'subcon';
  // Nilai dibaca dulu: event sudah kosong saat React menjalankan pembaruan state.
  const set = (key) => (e) => {
    const value = e.currentTarget.value;
    setForm((x) => ({ ...x, [key]: value }));
  };
  const line = (icon, value) =>
    value ? (
      <Group spacing={6} noWrap>
        {icon}
        <Text size="sm" sx={{ overflowWrap: 'anywhere' }}>
          {value}
        </Text>
      </Group>
    ) : null;

  return (
    <Surface>
      <Group position="apart" mb="sm">
        <Text weight={700}>Kontak</Text>
        {can.edit && contacts.length < PROFILE_LIMIT.contacts && (
          <Button size="xs" variant="default" leftIcon={<IconPlus size={14} />} onClick={() => setForm({ ...EMPTY_CONTACT })}>
            Tambah kontak
          </Button>
        )}
      </Group>
      <Stack spacing="sm">
        <Box sx={{ padding: 12, borderRadius: 12, background: '#F8FAFC' }}>
          <Group spacing={8} mb={4}>
            <Text size="sm" weight={600}>
              {partner.pic || 'PIC belum diisi'}
            </Text>
            <Badge size="sm" variant="light" sx={{ textTransform: 'none' }}>
              Kontak utama
            </Badge>
          </Group>
          <Stack spacing={2}>
            {line(<IconMail size={14} color="#667085" />, partner.email)}
            {line(<IconPhone size={14} color="#667085" />, partner.phone)}
          </Stack>
        </Box>
        {contacts.map((c) => (
          <Group key={c.id} position="apart" noWrap align="flex-start" sx={{ padding: 12, borderRadius: 12, border: '1px solid #E4E8EE' }}>
            <Box sx={{ minWidth: 0 }}>
              <Group spacing={6} noWrap>
                <IconUser size={14} color="#667085" />
                <Text size="sm" weight={600}>
                  {c.name}
                </Text>
              </Group>
              {c.role && (
                <Text size="xs" color="dimmed">
                  {c.role}
                </Text>
              )}
              <Stack spacing={2} mt={4}>
                {line(<IconMail size={14} color="#667085" />, c.email)}
                {line(<IconPhone size={14} color="#667085" />, c.phone)}
              </Stack>
            </Box>
            {can.edit && (
              <Group spacing={4} noWrap>
                <Tooltip label="Ubah kontak" withinPortal>
                  <ActionIcon variant="subtle" onClick={() => setForm({ ...EMPTY_CONTACT, ...c })} aria-label={`Ubah kontak ${c.name}`}>
                    <IconPencil size={16} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Hapus kontak" withinPortal>
                  <ActionIcon variant="subtle" color="red" onClick={() => setToDelete(c)} aria-label={`Hapus kontak ${c.name}`}>
                    <IconTrash size={16} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            )}
          </Group>
        ))}
        {contacts.length === 0 && (
          <Text size="sm" color="dimmed">
            {can.edit ? 'Tambahkan kontak lain yang bisa dihubungi selain PIC utama.' : 'Belum ada kontak lain.'}
          </Text>
        )}
      </Stack>

      <Modal opened={!!form} onClose={() => setForm(null)} centered size={480} zIndex={300} closeOnClickOutside={false} title={<Text weight={700}>{form?.id ? 'Ubah kontak' : 'Tambah kontak'}</Text>}>
        {form && (
          <Stack spacing="md">
            <TextInput label="Nama" withAsterisk value={form.name} onChange={set('name')} />
            {withRole && <TextInput label="Peran" placeholder="Contoh: Koordinator trainer" value={form.role} onChange={set('role')} />}
            <TextInput label="Email" placeholder="nama@contoh.id" value={form.email} onChange={set('email')} />
            <TextInput label="Telepon" placeholder="08xxxxxxxxxx" description="Hanya angka, 8 sampai 15 digit." value={form.phone} onChange={set('phone')} />
            <Group position="right">
              <Button variant="default" onClick={() => setForm(null)} disabled={save.isLoading}>
                Batal
              </Button>
              <Button disabled={!form.name.trim()} loading={save.isLoading} onClick={() => save.mutate({ kind, id: partner.id, contact: form }, { onSuccess: () => setForm(null) })}>
                Simpan
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
      <ConfirmDelete
        opened={!!toDelete}
        title="Hapus kontak?"
        body={`${toDelete?.name || ''} tidak lagi tampil di profil.`}
        loading={remove.isLoading}
        onClose={() => setToDelete(null)}
        onConfirm={() => remove.mutate({ kind, id: partner.id, contactId: toDelete.id }, { onSuccess: () => setToDelete(null) })}
      />
    </Surface>
  );
}

// ---------- Galeri ----------
const EMPTY_GALLERY = { title: '', description: '', courseId: null, imageId: null };

function GalleryForm({ kind, data, onClose }) {
  const add = useAddGalleryItem();
  const [v, setV] = useState({ ...EMPTY_GALLERY });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const fresh = useRef([]);
  const [min, max] = PROFILE_LIMIT.galleryTitle;

  const pickImage = async (file) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const id = await storeImage(file, IMAGE_RULE.gallery);
      fresh.current.push(id);
      setV((x) => ({ ...x, imageId: id }));
    } catch (e) {
      setError(e.message || 'Gambar tidak bisa dipakai.');
    } finally {
      setBusy(false);
    }
  };
  const close = () => {
    fresh.current.forEach(removeMedia);
    onClose();
  };
  const titleLength = v.title.trim().length;
  const ok = v.imageId && titleLength >= min && titleLength <= max && v.description.length <= PROFILE_LIMIT.galleryDescription;
  const submit = () =>
    add.mutate(
      { kind, id: data.partner.id, item: v },
      {
        onSuccess: () => {
          fresh.current.filter((id) => id !== v.imageId).forEach(removeMedia);
          onClose();
        },
      },
    );

  return (
    <Modal opened onClose={close} centered size={540} zIndex={300} closeOnClickOutside={false} title={<Text weight={700}>Tambah galeri</Text>}>
      <Stack spacing="md">
        <Box>
          <Box sx={{ height: 200, borderRadius: 12, border: '1px dashed #C9D1DC', background: '#F8FAFC', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <MediaImage id={v.imageId} alt="Pratinjau gambar galeri" fallback={<IconPhoto size={32} color="#98A2B3" />} />
          </Box>
          <Group spacing="sm" mt={8}>
            <FileButton accept={IMAGE_ACCEPT} onChange={pickImage}>
              {(props) => (
                <Button {...props} variant="default" size="xs" loading={busy}>
                  {v.imageId ? 'Ganti gambar' : 'Pilih gambar'}
                </Button>
              )}
            </FileButton>
            <Text size="xs" color={error ? 'red' : 'dimmed'}>
              {error || 'PNG atau JPG, maksimal 5 MB.'}
            </Text>
          </Group>
        </Box>
        <TextInput label="Judul" withAsterisk description={`${min} sampai ${max} huruf.`} placeholder="Contoh: Simulasi bongkar muat peti kemas" value={v.title} maxLength={max} onChange={(e) => { const title = e.currentTarget.value; setV((x) => ({ ...x, title })); }} />
        <Textarea
          label="Deskripsi"
          description={`${v.description.length}/${PROFILE_LIMIT.galleryDescription} huruf.`}
          autosize
          minRows={2}
          maxRows={5}
          maxLength={PROFILE_LIMIT.galleryDescription}
          value={v.description}
          onChange={(e) => { const description = e.currentTarget.value; setV((x) => ({ ...x, description })); }}
        />
        <Select
          label="Kursus terkait (opsional)"
          placeholder={data.courseOptions.length ? 'Pilih kursus' : 'Belum ada kursus terbit'}
          data={data.courseOptions}
          value={v.courseId}
          onChange={(courseId) => setV((x) => ({ ...x, courseId }))}
          disabled={!data.courseOptions.length}
          searchable
          clearable
          withinPortal
          zIndex={400}
          nothingFound="Tidak ditemukan"
        />
        <Group position="right">
          <Button variant="default" onClick={close} disabled={add.isLoading}>
            Batal
          </Button>
          <Button onClick={submit} disabled={!ok || busy} loading={add.isLoading}>
            Tambahkan
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

export function GalleryPanel({ kind, data }) {
  const { gallery, can, partner } = data;
  const remove = useDeleteGalleryItem();
  const [adding, setAdding] = useState(false);
  const [view, setView] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const full = gallery.length >= PROFILE_LIMIT.galleryItems;
  const addButton = can.edit && (
    <Button leftIcon={<IconPlus size={18} />} onClick={() => setAdding(true)} disabled={full} title={full ? `Galeri maksimal ${PROFILE_LIMIT.galleryItems} gambar` : undefined}>
      Tambah galeri
    </Button>
  );
  const picture = (g, height) => (
    <Box sx={{ height, borderRadius: 12, overflow: 'hidden', background: '#F2F4F7' }}>
      <MediaImage id={g.imageId} alt={g.title} fallback={<CoverArt cover={g.cover || 0} height={height} radius={0} label={g.imageId ? 'Gambar tidak tersedia di browser ini' : undefined} />} />
    </Box>
  );

  return (
    <Surface>
      <Group position="apart" mb="md">
        <Box>
          <Text weight={700}>Galeri</Text>
          <Text size="sm" color="dimmed">
            Dokumentasi kegiatan dan contoh hasil kerja.
          </Text>
        </Box>
        {addButton}
      </Group>
      {gallery.length === 0 ? (
        <EmptyState icon={<IconPhoto size={24} />} title="Galeri masih kosong" body={can.edit ? 'Tambahkan foto kegiatan pelatihan atau contoh materi supaya profil Anda lebih meyakinkan.' : 'Mitra ini belum menambahkan gambar.'} action={addButton || undefined} />
      ) : (
        <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
          {gallery.map((g) => (
            <Box key={g.id} sx={{ border: '1px solid #E4E8EE', borderRadius: 14, padding: 10 }}>
              <UnstyledButton onClick={() => setView(g)} aria-label={`Lihat ${g.title}`} sx={{ display: 'block', width: '100%' }}>
                {picture(g, 168)}
              </UnstyledButton>
              <Group position="apart" noWrap align="flex-start" mt={10} spacing={6}>
                <Box sx={{ minWidth: 0 }}>
                  <Text size="sm" weight={600} lineClamp={1}>
                    {g.title}
                  </Text>
                  {g.description && (
                    <Text size="xs" color="dimmed" lineClamp={2}>
                      {g.description}
                    </Text>
                  )}
                  <Text size="xs" color="dimmed" mt={4}>
                    {formatDate(g.createdAt)}
                    {g.courseTitle ? ` · ${g.courseTitle}` : ''}
                  </Text>
                </Box>
                {can.edit && (
                  <Tooltip label="Hapus dari galeri" withinPortal>
                    <ActionIcon variant="subtle" color="red" onClick={() => setToDelete(g)} aria-label={`Hapus ${g.title} dari galeri`}>
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Tooltip>
                )}
              </Group>
            </Box>
          ))}
        </SimpleGrid>
      )}

      {adding && <GalleryForm kind={kind} data={data} onClose={() => setAdding(false)} />}
      <Modal opened={!!view} onClose={() => setView(null)} centered size={760} zIndex={300} title={<Text weight={700}>{view?.title}</Text>}>
        {view && (
          <Stack spacing="sm">
            {picture(view, 420)}
            {view.description && <Text size="sm">{view.description}</Text>}
            <Text size="xs" color="dimmed">
              Ditambahkan {formatDate(view.createdAt)}
              {view.courseTitle ? ` · Kursus: ${view.courseTitle}` : ''}
            </Text>
          </Stack>
        )}
      </Modal>
      <ConfirmDelete
        opened={!!toDelete}
        title="Hapus dari galeri?"
        body={`"${toDelete?.title || ''}" dihapus dari profil dan tidak bisa dikembalikan.`}
        loading={remove.isLoading}
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          remove.mutate(
            { kind, id: partner.id, itemId: toDelete.id },
            {
              onSuccess: (imageId) => {
                removeMedia(imageId);
                setToDelete(null);
              },
            },
          )
        }
      />
    </Surface>
  );
}

// ---------- Dokumen pendukung ----------
export function DocumentsPanel({ kind, data }) {
  const { documents, can, partner } = data;
  const add = useAddPartnerDocument();
  const remove = useDeletePartnerDocument();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const resetRef = useRef(null);
  const full = documents.length >= PROFILE_LIMIT.documents;

  const upload = async (file) => {
    if (!file) return;
    const problem = documentProblem(file);
    setError(problem);
    resetRef.current?.();
    if (problem) return;
    setBusy(true);
    let blobId = null;
    try {
      blobId = await storeFile(file);
    } catch {
      // Tetap dicatat walau berkasnya tidak bisa disimpan di browser ini.
    }
    add.mutate(
      { kind, id: partner.id, doc: { name: file.name, size: file.size, type: file.type, blobId } },
      { onError: () => removeMedia(blobId), onSettled: () => setBusy(false) },
    );
  };
  const download = async (d) => {
    const ok = d.blobId && (await downloadMedia(d.blobId, d.name));
    if (!ok) showNotification({ title: 'Berkas tidak tersedia', message: 'Dokumen hanya bisa diunduh di browser tempat diunggah (batasan prototype).', color: 'yellow' });
  };
  const uploadButton = can.edit && (
    <FileButton accept={DOCUMENT_ACCEPT} onChange={upload} resetRef={resetRef}>
      {(props) => (
        <Button {...props} leftIcon={<IconUpload size={18} />} loading={busy} disabled={full} title={full ? `Maksimal ${PROFILE_LIMIT.documents} dokumen` : undefined}>
          Unggah dokumen
        </Button>
      )}
    </FileButton>
  );

  return (
    <Surface>
      <Group position="apart" mb="md" align="flex-start">
        <Box>
          <Text weight={700}>Dokumen pendukung</Text>
          <Text size="sm" color={error ? 'red' : 'dimmed'}>
            {error || 'Profil perusahaan, legalitas, atau sertifikat. PDF, DOC, DOCX, JPG, atau PNG, maksimal 10 MB per berkas.'}
          </Text>
        </Box>
        {uploadButton}
      </Group>
      {documents.length === 0 ? (
        <EmptyState icon={<IconFileText size={24} />} title="Belum ada dokumen" body={can.edit ? 'Unggah profil perusahaan atau dokumen legalitas supaya Admin Corpu mudah memeriksanya.' : 'Mitra ini belum mengunggah dokumen.'} />
      ) : (
        <Stack spacing="sm">
          {documents.map((d) => (
            <Group key={d.id} position="apart" noWrap sx={{ padding: '10px 12px', borderRadius: 12, border: '1px solid #E4E8EE' }}>
              <Group spacing="sm" noWrap sx={{ minWidth: 0 }}>
                <IconFileText size={22} color="#667085" style={{ flexShrink: 0 }} />
                <Box sx={{ minWidth: 0 }}>
                  <Text size="sm" weight={600} sx={{ overflowWrap: 'anywhere' }}>
                    {d.name}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {formatSize(d.size)} · diunggah {formatDate(d.uploadedAt)}
                  </Text>
                </Box>
              </Group>
              <Group spacing={4} noWrap>
                <Tooltip label="Unduh" withinPortal>
                  <ActionIcon variant="subtle" onClick={() => download(d)} aria-label={`Unduh ${d.name}`}>
                    <IconDownload size={16} />
                  </ActionIcon>
                </Tooltip>
                {can.edit && (
                  <Tooltip label="Hapus dokumen" withinPortal>
                    <ActionIcon variant="subtle" color="red" onClick={() => setToDelete(d)} aria-label={`Hapus ${d.name}`}>
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Tooltip>
                )}
              </Group>
            </Group>
          ))}
        </Stack>
      )}
      <ConfirmDelete
        opened={!!toDelete}
        title="Hapus dokumen?"
        body={`"${toDelete?.name || ''}" dihapus dari profil dan tidak bisa dikembalikan.`}
        loading={remove.isLoading}
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          remove.mutate(
            { kind, id: partner.id, documentId: toDelete.id },
            {
              onSuccess: (blobId) => {
                removeMedia(blobId);
                setToDelete(null);
              },
            },
          )
        }
      />
    </Surface>
  );
}
