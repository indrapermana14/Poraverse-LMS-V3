import { useState } from 'react';
import { ActionIcon, Badge, Box, Button, Group, Menu, Table, Text } from '@mantine/core';
import { IconAlertTriangle, IconChevronRight, IconDots, IconEye } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { STATUS, SUBMISSION_TYPES, submissionExit } from '@/data/rules';
import { formatDate, formatDateTime } from '@/data/format';
import ExitModal, { EXIT } from './SubmissionExit';
import { EmptyState, StatusBadge, Surface } from './ui';

// Tabel pengajuan dipakai Vendor dan Admin CRPU. Setiap baris menunjukkan tahap,
// menunggu siapa, dan langkah berikutnya (Masalah 4 di docs/context.md).
export default function SubmissionTable({ rows, mode = 'vendor', emptyTitle, emptyBody, emptyAction }) {
  const navigate = useNavigate();
  const [exiting, setExiting] = useState(null);

  const target = (s) => {
    if (mode === 'crpu') return `/crpu/review/${s.id}`;
    return ['DRAFT', 'REVISION'].includes(s.status) ? `/vendor/pengajuan/${s.id}/ubah` : `/vendor/pengajuan/${s.id}`;
  };

  const actionLabel = (s) => {
    if (mode === 'crpu') return s.status === 'IN_REVIEW' ? 'Review' : 'Lihat';
    if (s.status === 'DRAFT') return 'Lanjutkan';
    if (s.status === 'REVISION') return 'Perbaiki';
    return 'Lihat';
  };

  if (!rows?.length) {
    return (
      <Surface>
        <EmptyState title={emptyTitle || 'Belum ada pengajuan'} body={emptyBody} action={emptyAction} />
      </Surface>
    );
  }

  return (
    <Surface p={0} sx={{ overflow: 'hidden' }}>
      <Box sx={{ overflowX: 'auto' }}>
        <Table
          verticalSpacing={14}
          horizontalSpacing={20}
          highlightOnHover
          sx={{
            minWidth: mode === 'crpu' ? 1020 : 900,
            '& thead tr th': {
              background: '#F8FAFC',
              color: '#344054',
              fontWeight: 600,
              fontSize: 14,
              borderBottom: '1px solid #E4E8EE',
            },
            '& tbody tr': { cursor: 'pointer' },
          }}
        >
          <thead>
            <tr>
              <th>Pengajuan</th>
              <th style={{ width: 150 }}>Tahap</th>
              <th style={{ width: 130 }}>Menunggu</th>
              <th>Langkah berikutnya</th>
              {/* Catatan user 2026-12-09: Admin Corpu melihat tanggal pengajuan dikirim; filter periode Antrean Review memakainya. */}
              {mode === 'crpu' && <th style={{ width: 130 }}>Dikirim</th>}
              <th style={{ width: 160 }}>Diperbarui</th>
              <th style={{ width: 180 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => {
              const st = STATUS[s.status];
              const exit = mode === 'vendor' ? submissionExit(s) : null;
              const ExitIcon = exit && EXIT[exit].icon;
              const yourTurn = mode === 'vendor' ? ['DRAFT', 'REVISION'].includes(s.status) : s.status === 'IN_REVIEW';
              return (
                <tr key={s.id} onClick={() => navigate(target(s))}>
                  <td>
                    <Text weight={600} size="sm" lineClamp={2}>
                      {s.title}
                    </Text>
                    <Group spacing={6} mt={4}>
                      <Badge
                        size="xs"
                        radius="sm"
                        variant="outline"
                        color={s.type === 'CLASS' ? 'violet' : 'pelindo'}
                        sx={{ textTransform: 'none' }}
                      >
                        {SUBMISSION_TYPES[s.type]}
                      </Badge>
                      {s.requestId && (
                        <Badge size="xs" radius="sm" color="grape" variant="light" sx={{ textTransform: 'none' }}>
                          {s.fromSubcon ? 'Pengajuan Subcon' : 'Permintaan Admin'}
                        </Badge>
                      )}
                      <Text size="xs" color="dimmed">
                        {s.id}
                        {mode === 'crpu' ? ` · ${s.vendorName}` : ''}
                      </Text>
                    </Group>
                  </td>
                  <td>
                    <StatusBadge status={s.status} />
                  </td>
                  <td>
                    <Text size="sm" weight={yourTurn ? 600 : 400} color={yourTurn ? undefined : 'dimmed'}>
                      {yourTurn ? 'Anda' : st.waiting}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" color="dimmed" lineClamp={2}>
                      {mode === 'vendor' && s.status === 'REVISION' && s.openNotes > 0 ? (
                        <Group spacing={6} noWrap component="span">
                          <IconAlertTriangle size={15} color="#B54708" />
                          <span>{s.openNotes} catatan dari Admin CRPU perlu diperbaiki</span>
                        </Group>
                      ) : mode === 'vendor' && s.status === 'DRAFT' && s.missingCount > 0 ? (
                        `${s.missingCount} isian wajib belum lengkap`
                      ) : mode === 'crpu' && s.status === 'IN_REVIEW' ? (
                        'Periksa lalu setujui, minta revisi, atau tolak.'
                      ) : (
                        st.next
                      )}
                    </Text>
                  </td>
                  {mode === 'crpu' && (
                    <td data-submitted>
                      <Text size="sm" color="dimmed">
                        {s.submittedAt ? formatDate(s.submittedAt) : '-'}
                      </Text>
                    </td>
                  )}
                  <td>
                    <Text size="sm" color="dimmed">
                      {formatDateTime(s.updatedAt)}
                    </Text>
                  </td>
                  <td>
                    <Group spacing={6} noWrap position="right" onClick={(e) => e.stopPropagation()}>
                    <Button
                      size="xs"
                      variant={yourTurn ? 'filled' : 'default'}
                      rightIcon={<IconChevronRight size={14} />}
                      onClick={() => navigate(target(s))}
                    >
                      {actionLabel(s)}
                    </Button>
                    {exit && (
                      <Menu position="bottom-end" withinPortal>
                        <Menu.Target>
                          <ActionIcon variant="default" size={30} aria-label={`Aksi lain untuk ${s.title}`}>
                            <IconDots size={16} />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item icon={<IconEye size={14} />} onClick={() => navigate(`/vendor/pengajuan/${s.id}`)}>
                            Lihat detail
                          </Menu.Item>
                          <Menu.Item color={exit === 'withdraw' ? undefined : 'red'} icon={<ExitIcon size={14} />} onClick={() => setExiting(s)}>
                            {EXIT[exit].label}
                          </Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    )}
                    </Group>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Box>
      <ExitModal sub={exiting} onClose={() => setExiting(null)} />
    </Surface>
  );
}
