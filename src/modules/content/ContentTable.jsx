import { Badge, Box, Button, Group, Progress, Table, Text } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { CONTENT_STATUS } from '@/data/rules';
import { formatDate, formatDateTime } from '@/data/format';
import { EmptyState, Surface } from '@/components/ui';

// Tabel materi kelas, dipakai di Tugas Saya (Subcon) dan Review Materi (Vendor).
export default function ContentTable({ rows, role, emptyTitle, emptyBody, basePath }) {
  const navigate = useNavigate();
  const base = basePath || (role === 'subcon' ? '/subcon/materi' : role === 'admin' ? '/crpu/tugas/materi' : '/vendor/tugas/materi');

  if (!rows?.length) {
    return (
      <Surface>
        <EmptyState title={emptyTitle || 'Tidak ada kelas'} body={emptyBody} />
      </Surface>
    );
  }

  const action = (k) => {
    if (role === 'subcon') {
      if (k.contentStatus === 'NOT_STARTED') return { label: 'Mulai susun', primary: true };
      if (k.contentStatus === 'IN_PROGRESS') return { label: 'Lanjutkan', primary: true };
      return { label: 'Lihat', primary: false };
    }
    if (role === 'admin') return { label: k.contentStatus === 'READY' ? 'Lihat' : 'Buka', primary: k.contentStatus !== 'READY' };
    if (k.contentStatus === 'WAITING_VENDOR') return { label: 'Periksa', primary: true };
    if (!k.subconId && k.contentStatus !== 'READY') return { label: k.contentStatus === 'NOT_STARTED' ? 'Mulai kerjakan' : 'Lanjutkan', primary: true };
    return { label: 'Lihat', primary: false };
  };

  return (
    <Surface p={0} sx={{ overflow: 'hidden' }}>
      <Box sx={{ overflowX: 'auto' }}>
        <Table
          verticalSpacing={14}
          horizontalSpacing={20}
          highlightOnHover
          sx={{
            minWidth: 920,
            '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
            '& tbody tr': { cursor: 'pointer' },
          }}
        >
          <thead>
            <tr>
              <th>Kelas</th>
              <th style={{ width: 210 }}>Kelengkapan</th>
              <th style={{ width: 190 }}>Status</th>
              <th style={{ width: 170 }}>{role === 'subcon' ? 'Tenggat' : role === 'admin' ? 'Entitas · Subcon' : 'Subcon'}</th>
              <th style={{ width: 140 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((k) => {
              const st = CONTENT_STATUS[k.contentStatus];
              const a = action(k);
              const days = k.startDate ? dayjs(k.startDate).startOf('day').diff(dayjs().startOf('day'), 'day') : null;
              const pct = Math.round((k.progress.done / k.progress.total) * 100);
              return (
                <tr key={k.id} onClick={() => navigate(`${base}/${k.id}`)}>
                  <td>
                    <Text weight={600} size="sm" lineClamp={2}>
                      {k.course.title}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {k.name}
                      {k.trainer ? ` · Trainer: ${k.trainer.name}` : ' · Trainer belum dipilih'}
                    </Text>
                  </td>
                  <td>
                    <Progress value={pct} radius="xl" color={k.progress.complete ? 'teal' : 'pelindo'} />
                    <Text size="xs" color="dimmed" mt={4}>
                      {k.progress.done} dari {k.progress.total} bagian lengkap · {k.chapters.length} chapter
                    </Text>
                  </td>
                  <td>
                    <Badge color={st.color} variant="light" sx={{ textTransform: 'none' }}>
                      {st.label}
                    </Badge>
                    {k.contentStatus === 'WAITING_VENDOR' && k.contentSubmittedAt && (
                      <Text size="xs" color="dimmed" mt={4}>
                        Dikirim {formatDateTime(k.contentSubmittedAt)}
                      </Text>
                    )}
                  </td>
                  <td>
                    {role === 'subcon' ? (
                      <>
                        <Text size="sm">{formatDate(k.startDate)}</Text>
                        {k.contentStatus !== 'READY' && days !== null && (
                          <Text size="xs" color={days <= 14 ? 'red' : 'dimmed'}>
                            {days >= 0 ? `Sisa ${days} hari` : `Lewat ${Math.abs(days)} hari`}
                          </Text>
                        )}
                      </>
                    ) : (
                      <>
                        {role === 'admin' && k.entityName && (
                          <Text size="xs" color="dimmed" lineClamp={1}>
                            {k.entityName}
                          </Text>
                        )}
                        <Text size="sm" color={k.subconName ? undefined : 'dimmed'}>
                          {k.subconName || 'Tanpa Subcon'}
                        </Text>
                      </>
                    )}
                  </td>
                  <td>
                    <Group position="right">
                      <Button
                        size="xs"
                        variant={a.primary ? 'filled' : 'default'}
                        rightIcon={<IconChevronRight size={14} />}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`${base}/${k.id}`);
                        }}
                      >
                        {a.label}
                      </Button>
                    </Group>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Box>
    </Surface>
  );
}
