import { useState } from 'react';
import { Badge, Box, Button, Group, SegmentedControl, Select, Table, Text, TextInput } from '@mantine/core';
import { IconPlus, IconSearch } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { EVAL_LEVELS } from '@/data/classOptions';
import { useAdminCourses } from '@/data/hooks';
import { formatDate, formatDateTime } from '@/data/format';
import { CoverArt, EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { PublishStatus, hoursText, outcomeText, periodText } from '@/components/CourseFacts';
import EntityFilter, { matchesEntity } from '@/components/EntityFilter';
import { StateDialog, StateMenu } from '@/components/PublishState';
import { PUBLISH_STATE } from '@/data/rules';
import CourseDashboard from './CourseDashboard';
import { QubisaTag } from '@/modules/qubisa/QubisaBits';

const Long = ({ children }) => (
  <Text size="sm" lineClamp={2} title={children || undefined} sx={{ width: 240, maxWidth: '100%' }}>
    {children || '-'}
  </Text>
);
const Who = ({ name, at }) => (
  <Box sx={{ width: 150, maxWidth: '100%' }}>
    <Text size="sm">{name || '-'}</Text>
    {at && (
      <Text size="xs" color="dimmed">
        {formatDateTime(at)}
      </Text>
    )}
  </Box>
);

const NONE = 'none'; // Select tidak menerima nilai kosong
const levelKey = (v) => (v === NONE ? '' : v);

function EvalLevels({ levels }) {
  const total = Object.values(levels).reduce((s, n) => s + n, 0);
  const list = EVAL_LEVELS.filter((l) => l.value && levels[l.value]);
  if (!list.length) return <Text color="dimmed">Tidak ada</Text>;
  return list.map((l) => (
    <Box key={l.value}>
      <Badge color={l.value === '3' ? 'violet' : 'blue'} variant="light" sx={{ textTransform: 'none' }}>
        {l.label}
      </Badge>
      {total > 1 && (
        <Text size="xs" color="dimmed">
          {levels[l.value]} dari {total} kelas
        </Text>
      )}
    </Box>
  ));
}

// Semua kursus dalam cakupan admin (entitasnya dan seluruh turunannya).
export default function AdminCourses() {
  const navigate = useNavigate();
  const { data, isLoading } = useAdminCourses();
  const [entity, setEntity] = useState('all');
  // Catatan user 2026-12-09: status Terbit, Freeze, Diarsipkan; dashboard di atas tabel.
  const [status, setStatus] = useState('ACTIVE');
  const [level, setLevel] = useState(null);
  const [q, setQ] = useState('');
  const [action, setAction] = useState(null); // {kind, id, name, action}
  if (isLoading) return <PageLoader />;

  const inEntity = data.filter((c) => matchesEntity(entity, c.entityId));
  const inView = inEntity.filter((c) => c.state === status);
  // Satu kursus bisa punya kelas dengan level berbeda: cocok bila salah satunya sesuai.
  const rows = inView
    .filter((c) => !level || c.evalLevels[levelKey(level)])
    .filter((c) => !q || `${c.title} ${c.vendorName}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader
        title="Semua Kursus"
        subtitle="Kursus milik entitas Anda dan seluruh entitas di bawahnya"
        actions={
          <Button leftIcon={<IconPlus size={18} />} onClick={() => navigate('/crpu/buat')}>
            Buat kursus
          </Button>
        }
      />
      <Group mb="md" spacing="sm">
        <EntityFilter value={entity} onChange={setEntity} />
      </Group>
      <CourseDashboard courses={inEntity} status={status} onStatus={setStatus} />
      <Group mb="md" spacing="sm">
        <SegmentedControl
          value={status}
          onChange={setStatus}
          data={Object.keys(PUBLISH_STATE).map((key) => ({ value: key, label: `${PUBLISH_STATE[key].label} (${inEntity.filter((c) => c.state === key).length})` }))}
        />
        <Select
          aria-label="Level evaluasi"
          placeholder="Semua level evaluasi"
          data={EVAL_LEVELS.map((l) => ({ value: l.value || NONE, label: `${l.value ? `Evaluasi ${l.label}` : 'Tanpa evaluasi'} (${inView.filter((c) => c.evalLevels[l.value]).length})` }))}
          value={level}
          onChange={setLevel}
          clearable
          withinPortal
          sx={{ width: 230, maxWidth: '100%' }}
        />
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari kursus atau penyelenggara"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }}
        />
      </Group>
      <Surface p={0} sx={{ overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <EmptyState title={`Tidak ada kursus ${PUBLISH_STATE[status].label.toLowerCase()}`} body="Ubah filter entitas, status, atau level evaluasi." />
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table
              verticalSpacing={12}
              horizontalSpacing={18}
              highlightOnHover
              sx={{
                minWidth: 3150,
                // Kolom Kursus tetap terlihat saat tabel digulir ke samping.
                '& th:first-of-type, & td:first-of-type': { position: 'sticky', left: 0, zIndex: 1, background: '#fff', width: 320, minWidth: 320, boxShadow: '1px 0 0 #E4E8EE', '@media (max-width: 768px)': { position: 'static' } },
                '& tbody tr:hover td:first-of-type': { background: '#F1F3F5' },
                '& td, & th': { whiteSpace: 'normal' },
                '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
                '& tbody tr': { cursor: 'pointer' },
              }}
            >
              <thead>
                <tr>
                  <th>Kursus</th>
                  <th>Status kursus</th>
                  <th>Level evaluasi</th>
                  <th>Entitas</th>
                  <th>Penyelenggara</th>
                  <th>Periode pelaksanaan</th>
                  <th>Total Learning Hour</th>
                  <th style={{ width: 80 }}>Kelas</th>
                  <th style={{ width: 90 }}>Peserta</th>
                  <th style={{ width: 150 }}>Materi</th>
                  <th>Dasar pembuatan kursus</th>
                  <th>Hasil yang diharapkan</th>
                  <th>Tujuan kursus</th>
                  <th>Catatan procurement</th>
                  <th>Dibuat oleh</th>
                  <th>Diupdate oleh</th>
                  <th>Diterima oleh</th>
                  <th>Tanggal diterima</th>
                  <th>Tanggal publikasi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} onClick={() => navigate(`/crpu/kursus/${c.id}`)}>
                    <td>
                      <Group noWrap spacing={12}>
                        <Box sx={{ width: 64, flexShrink: 0 }}>
                          <CoverArt cover={c.cover} height={40} radius={8} />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Text size="sm" weight={600} lineClamp={1}>
                            {c.title}
                          </Text>
                          <Text size="xs" color="dimmed" lineClamp={1}>
                            {c.category}
                            {c.archived ? ' · diarsipkan' : c.frozen ? ' · freeze' : c.frozenClassCount ? ` · ${c.frozenClassCount} kelas freeze` : ''}
                          </Text>
                          {c.source === 'QUBISA' && <QubisaTag size="xs" sx={{ marginTop: 4 }} />}
                        </Box>
                        {/* Di kolom yang menempel supaya aksi selalu terlihat saat tabel digulir. */}
                        <StateMenu state={c.state} label={`Aksi status ${c.title}`} onPick={(key) => setAction({ kind: 'course', id: c.id, name: c.title, action: key })} />
                      </Group>
                    </td>
                    <td>
                      <PublishStatus archived={c.archived} frozen={c.frozen} facts={c.facts} />
                      {c.state !== 'ACTIVE' && c.stateReason && (
                        <Text size="xs" color="dimmed" lineClamp={2} title={c.stateReason} sx={{ maxWidth: 200 }}>
                          Alasan: {c.stateReason}
                        </Text>
                      )}
                    </td>
                    <td>
                      <EvalLevels levels={c.evalLevels} />
                    </td>
                    <td>
                      <Text size="sm">{c.entityName}</Text>
                    </td>
                    <td>
                      <Text size="sm">{c.vendorName}</Text>
                      <Text size="xs" color="dimmed">
                        {c.organizerType === 'corpu' ? 'Corpu (internal)' : 'Vendor'}
                      </Text>
                    </td>
                    <td>{periodText(c.facts)}</td>
                    <td>{hoursText(c.facts)}</td>
                    <td>{c.classCount}</td>
                    <td>{c.participants}</td>
                    <td>
                      {c.contentPending ? (
                        <Badge color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                          {c.contentPending} kelas belum siap
                        </Badge>
                      ) : (
                        <Badge color="teal" variant="light" sx={{ textTransform: 'none' }}>
                          Semua siap
                        </Badge>
                      )}
                    </td>
                    <td>
                      <Long>{c.fundamental}</Long>
                    </td>
                    <td>{outcomeText(c.outcomes)}</td>
                    <td>
                      <Long>{c.objective}</Long>
                    </td>
                    <td>
                      <Long>{c.procurementNote}</Long>
                    </td>
                    <td>
                      <Who name={c.facts.createdBy} at={c.facts.createdAt} />
                    </td>
                    <td>
                      <Who name={c.facts.updatedBy} at={c.facts.updatedAt} />
                    </td>
                    <td>
                      <Who name={c.facts.acceptedBy} />
                    </td>
                    <td>{c.facts.acceptedAt ? formatDateTime(c.facts.acceptedAt) : '-'}</td>
                    <td>{formatDate(c.facts.publishedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Box>
        )}
      </Surface>
      <StateDialog target={action} onClose={() => setAction(null)} />
    </>
  );
}
