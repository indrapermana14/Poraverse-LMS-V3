import { useState } from 'react';
import { Avatar, Badge, Box, Button, Group, Modal, Pagination, SimpleGrid, Text, TextInput, UnstyledButton } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { EMPLOYEES } from '@/data/seed';
import { initials } from '@/data/format';

const PER_PAGE = 6;

// Langkah pertama Tambah Trainer Internal: pilih pegawai dari Employee Directory.
export default function EmployeePickerModal({ opened, onClose, onPick, existingNipps = [] }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const rows = EMPLOYEES.filter((e) => !q || `${e.name} ${e.nipp}`.toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  return (
    <Modal opened={opened} onClose={onClose} size={720} centered zIndex={300} title={<Text weight={700}>Pilih Calon Trainer Internal</Text>}>
      <TextInput
        icon={<IconSearch size={16} />}
        placeholder="Cari nama atau NIPP"
        value={q}
        onChange={(e) => {
          setQ(e.currentTarget.value);
          setPage(1);
        }}
        mb="md"
        data-autofocus
      />
      {rows.length === 0 ? (
        <Text size="sm" color="dimmed" align="center" py="lg">
          Pegawai tidak ditemukan.
        </Text>
      ) : (
        <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          {rows.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((e) => {
            const taken = existingNipps.includes(e.nipp);
            return (
              <UnstyledButton
                key={e.nipp}
                disabled={taken}
                onClick={() => onPick(e.nipp)}
                sx={(t) => ({
                  border: '1px solid #E4E8EE',
                  borderRadius: 12,
                  padding: 12,
                  opacity: taken ? 0.55 : 1,
                  cursor: taken ? 'not-allowed' : 'pointer',
                  '&:hover': taken ? undefined : { borderColor: t.colors.pelindo[5], background: t.colors.pelindo[0] },
                })}
              >
                <Group noWrap spacing={10}>
                  <Avatar radius="xl" color="pelindo">
                    {initials(e.name)}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Text size="sm" weight={600} lineClamp={1}>
                      {e.name}
                    </Text>
                    <Text size="xs" color="dimmed" lineClamp={1}>
                      {e.nipp} · {e.position}
                    </Text>
                    <Text size="xs" color="dimmed" lineClamp={1}>
                      {e.unit}
                    </Text>
                    {taken && (
                      <Badge size="xs" color="gray" mt={4} sx={{ textTransform: 'none' }}>
                        Sudah terdaftar sebagai trainer
                      </Badge>
                    )}
                  </Box>
                </Group>
              </UnstyledButton>
            );
          })}
        </SimpleGrid>
      )}
      <Group position="apart" mt="lg">
        {pages > 1 ? <Pagination page={current} onChange={setPage} total={pages} size="sm" /> : <span />}
        <Button variant="default" onClick={onClose}>
          Tutup
        </Button>
      </Group>
    </Modal>
  );
}
