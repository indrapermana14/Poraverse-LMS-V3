import { Badge, Button, ScrollArea, Table, Text } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { formatDateTime } from '@/data/format';
import { qubisaLogKind } from '@/data/qubisaApi';
import { useRetryQubisaLog } from '@/data/qubisaHooks';

const STATUS = {
  OK: { label: 'Berhasil', color: 'teal' },
  GAGAL: { label: 'Gagal', color: 'red' },
  WAITING: { label: 'Menunggu integrasi', color: 'yellow' },
  MANUAL: { label: 'Diisi manual', color: 'blue' },
};

function LogStatus({ status }) {
  const s = STATUS[status] || STATUS.OK;
  return (
    <Badge size="sm" color={s.color} variant="light" sx={{ textTransform: 'none' }}>
      {s.label}
    </Badge>
  );
}

export function LogTable({ rows, retry }) {
  const retryLog = useRetryQubisaLog();
  return (
    <ScrollArea>
      <Table verticalSpacing={10} horizontalSpacing={14} sx={{ minWidth: 760 }}>
        <thead>
          <tr>
            <th>Waktu</th>
            <th>Jenis</th>
            <th>Untuk</th>
            <th>Keterangan</th>
            <th>Status</th>
            {retry && <th />}
          </tr>
        </thead>
        <tbody>
          {rows.map((l) => (
            <tr key={l.id}>
              <td style={{ whiteSpace: 'nowrap' }}>
                <Text size="sm">{formatDateTime(l.at)}</Text>
              </td>
              <td>
                <Text size="sm" weight={600}>
                  {qubisaLogKind(l.kind)}
                </Text>
              </td>
              <td>
                <Text size="sm">{l.subject}</Text>
              </td>
              <td>
                <Text size="xs" color="dimmed">
                  {l.detail}
                </Text>
              </td>
              <td>
                <LogStatus status={l.status} />
              </td>
              {retry && (
                <td>
                  {l.status === 'GAGAL' && (
                    <Button size="xs" variant="light" leftIcon={<IconRefresh size={14} />} loading={retryLog.isLoading && retryLog.variables?.id === l.id} onClick={() => retryLog.mutate({ id: l.id })}>
                      Kirim ulang
                    </Button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </Table>
    </ScrollArea>
  );
}
