// Kelola daftar contact person eksternal milik Vendor: tambah, ubah, hapus.
import { useState } from 'react';
import { ActionIcon, Button, Group, Modal, Stack, Table, Text, TextInput, Tooltip } from '@mantine/core';
import { IconPencil, IconPlus, IconTrash } from '@tabler/icons-react';
import { useDeleteVendorContact, useSaveVendorContact, useVendorContacts } from '@/data/hooks';

const EMPTY = { id: null, name: '', email: '', phone: '' };

export default function ContactBookModal({ opened, onClose, zIndex }) {
  const { data = [] } = useVendorContacts();
  const save = useSaveVendorContact();
  const remove = useDeleteVendorContact();
  const [form, setForm] = useState(null);
  const set = (f) => (e) => {
    const v = e.currentTarget.value;
    setForm((x) => ({ ...x, [f]: v }));
  };
  const submit = () => save.mutate(form, { onSuccess: () => setForm(null) });

  return (
    <Modal opened={opened} onClose={onClose} zIndex={zIndex} size={720} centered radius="md" title={<Text weight={700}>Daftar contact person</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        Contact person eksternal yang pernah Anda isi di pengajuan tersimpan di sini otomatis, dan bisa dipilih lagi di form kelas.
      </Text>
      {form ? (
        <Stack spacing="sm">
          <TextInput label="Nama" withAsterisk value={form.name} onChange={set('name')} data-autofocus />
          <Group grow spacing="sm" sx={{ '@media (max-width: 600px)': { flexDirection: 'column' } }}>
            <TextInput label="Email" placeholder="nama@contoh.id" value={form.email} onChange={set('email')} />
            <TextInput label="Nomor telepon" placeholder="0812-0000-0000" value={form.phone} onChange={set('phone')} />
          </Group>
          <Group position="right">
            <Button variant="default" onClick={() => setForm(null)}>
              Batal
            </Button>
            <Button loading={save.isLoading} disabled={!form.name.trim()} onClick={submit}>
              Simpan
            </Button>
          </Group>
        </Stack>
      ) : (
        <>
          {data.length === 0 ? (
            <Text size="sm" color="dimmed" align="center" py="lg">
              Belum ada contact person tersimpan.
            </Text>
          ) : (
            <Table verticalSpacing={8} fontSize="sm" sx={{ '& td': { minWidth: '0 !important' } }}>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Email</th>
                  <th>Telepon</th>
                  <th style={{ width: 80 }} />
                </tr>
              </thead>
              <tbody>
                {data.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{c.email || '-'}</td>
                    <td>{c.phone || '-'}</td>
                    <td>
                      <Group spacing={4} noWrap>
                        <Tooltip label="Ubah" withArrow>
                          <ActionIcon variant="subtle" aria-label={`Ubah ${c.name}`} onClick={() => setForm({ id: c.id, name: c.name, email: c.email || '', phone: c.phone || '' })}>
                            <IconPencil size={16} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Hapus" withArrow>
                          <ActionIcon variant="subtle" color="red" aria-label={`Hapus ${c.name}`} loading={remove.isLoading && remove.variables?.id === c.id} onClick={() => remove.mutate({ id: c.id })}>
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          <Group position="apart" mt="md">
            <Button variant="light" leftIcon={<IconPlus size={16} />} onClick={() => setForm(EMPTY)}>
              Tambah contact person
            </Button>
            <Button variant="default" onClick={onClose}>
              Tutup
            </Button>
          </Group>
        </>
      )}
    </Modal>
  );
}
