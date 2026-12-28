import { Fragment, useState } from 'react';
import { ActionIcon, Badge, Box, Button, Group, Select, Switch, Table, Text, TextInput } from '@mantine/core';
import { IconChevronDown, IconChevronRight, IconPlus, IconSearch } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { CLASS_CATEGORIES, EVAL_LEVELS, categoryKey } from '@/data/classOptions';
import { useAdminCourses } from '@/data/hooks';
import { formatDate, formatDateTime } from '@/data/format';
import { CoverArt, EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { PublishStatus, hoursText, outcomeText, periodText } from '@/components/CourseFacts';
import EntityFilter, { matchesEntity } from '@/components/EntityFilter';
import { StateDialog, StateMenu } from '@/components/PublishState';
import { ALL_SUBMISSIONS, CONTENT_STATUS, COURSE_STATE, METHODS, STATUS, SUBMISSION_STATES, matchesCourseState, publishState, seatsText } from '@/data/rules';
import { WALLET_PAYMENT_STATUS } from '@/data/opsApi';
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

const mobileFull = { '@media (max-width: 576px)': { width: '100%' } };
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

const MATERIAL = 'materi:';
const PENDING = 'ajuan:';
// Filter Kelas: pengajuan kelas baru (menurut status) atau kelas menurut status materinya.
// Kelas yang diarsipkan tidak ikut, karena materinya tidak lagi dikerjakan.
function matchesClass(k, filter) {
  if (!filter) return true;
  if (filter.startsWith(PENDING)) {
    const key = filter.slice(PENDING.length);
    return !!k.pending && (key === ALL_SUBMISSIONS || k.state === key);
  }
  return k.kind === 'class' && k.state !== 'ARCHIVED' && k.contentStatus === filter.slice(MATERIAL.length);
}
// Sama seperti level evaluasi: kelas arsip hanya ikut bila kursusnya diarsipkan; pengajuan kelas baru belum ikut.
const hasCategory = (c, category) => c.classes.some((k) => !k.pending && (c.archived || k.state !== 'ARCHIVED') && categoryKey(k.category) === category);
const waitingFor = (x) => ({ DRAFT: 'Belum selesai diisi', IN_REVIEW: 'Menunggu Admin Corpu', REVISION: x.byVendor ? 'Menunggu Vendor' : 'Menunggu Admin Corpu' })[x.state];

function CourseStatus({ row }) {
  if (row.kind !== 'submission') return <PublishStatus archived={row.archived} frozen={row.frozen} contentReady={row.contentReady} facts={row.facts} />;
  return (
    <Box>
      <Badge color={STATUS[row.state].color} variant="light" sx={{ textTransform: 'none' }}>
        {STATUS[row.state].label}
      </Badge>
      {waitingFor(row) && (
        <Text size="xs" color="dimmed" mt={2}>
          {waitingFor(row)}
        </Text>
      )}
    </Box>
  );
}

function ClassRow({ row: k, onOpen, onAction }) {
  const level = EVAL_LEVELS.find((l) => l.value && l.value === k.evaluationLevel);
  const wallet = k.walletStatus && WALLET_PAYMENT_STATUS[k.walletStatus];
  return (
    <tr data-class={k.id} onClick={onOpen}>
      <td>
        <Group noWrap spacing={8} pl={30}>
          <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
            <Text size="sm" weight={500} lineClamp={2}>
              {k.name}
            </Text>
            <Text size="xs" color="dimmed" lineClamp={1}>
              {[k.pending && 'Pengajuan kelas baru', k.batch && `Batch ${k.batch}`, METHODS[k.method]?.label].filter(Boolean).join(' · ') || 'Kelas'}
            </Text>
          </Box>
          {k.kind === 'class' && !k.courseOff && <StateMenu state={publishState({ archived: k.ownArchived, frozen: k.ownFrozen })} label={`Aksi status ${k.name}`} onPick={onAction} />}
        </Group>
      </td>
      <td>
        <CourseStatus row={k} />
        {k.cancelled && (
          <Badge size="sm" mt={4} color="gray" variant="light" sx={{ textTransform: 'none' }} title={k.cancelled}>
            Dibatalkan otomatis
          </Badge>
        )}
        {wallet && (
          <Badge size="sm" mt={4} color={wallet.color} variant="light" sx={{ textTransform: 'none' }}>
            {wallet.label}
          </Badge>
        )}
        {(k.ownArchived || k.ownFrozen) && k.stateReason && (
          <Text size="xs" color="dimmed" lineClamp={2} title={k.stateReason} sx={{ maxWidth: 200 }}>
            Alasan: {k.stateReason}
          </Text>
        )}
      </td>
      <td>
        {k.contentStatus ? (
          <Badge color={CONTENT_STATUS[k.contentStatus].color} variant="light" sx={{ textTransform: 'none' }}>
            {CONTENT_STATUS[k.contentStatus].label}
          </Badge>
        ) : (
          '-'
        )}
      </td>
      <td>{level ? <EvalLevels levels={{ [level.value]: 1 }} /> : <Text color="dimmed">Tidak ada</Text>}</td>
      <td />
      <td>{k.trainers.length > 0 && <Text size="sm">Trainer: {k.trainers.join(', ')}</Text>}</td>
      <td>{periodText(k.facts)}</td>
      <td>{hoursText(k.facts)}</td>
      <td />
      <td>{seatsText(k)}</td>
      <td />
      <td />
      <td />
      <td />
      <td>
        <Who name={k.facts.createdBy} at={k.facts.createdAt} />
      </td>
      <td>
        <Who name={k.facts.updatedBy} at={k.facts.updatedAt} />
      </td>
      <td>
        <Who name={k.facts.acceptedBy} />
      </td>
      <td>{k.facts.acceptedAt ? formatDateTime(k.facts.acceptedAt) : '-'}</td>
      <td>{k.facts.publishedAt ? formatDate(k.facts.publishedAt) : '-'}</td>
    </tr>
  );
}

// Semua kursus dalam cakupan admin (entitasnya dan seluruh turunannya), beserta kelasnya,
// termasuk yang masih pengajuan (permintaan user 2026-12-10).
export default function AdminCourses() {
  const navigate = useNavigate();
  const { data, isLoading } = useAdminCourses();
  const [entity, setEntity] = useState('all');
  const [status, setStatus] = useState(null); // null = semua status
  const [classFilter, setClassFilter] = useState(null);
  const [level, setLevel] = useState(null);
  const [category, setCategory] = useState(null);
  const [q, setQ] = useState('');
  const [showClasses, setShowClasses] = useState(false); // kelas tertutup sampai dibuka (permintaan user 2026-12-10)
  const [flipped, setFlipped] = useState([]); // kursus yang dibuka/ditutup sendiri
  const [action, setAction] = useState(null); // {kind, id, name, action}
  if (isLoading) return <PageLoader />;

  const inEntity = data.filter((c) => matchesEntity(entity, c.entityId));
  const inStatus = inEntity.filter((c) => matchesCourseState(c, status));
  // Satu kursus bisa punya kelas dengan level berbeda: cocok bila salah satunya sesuai.
  const rows = inStatus
    .filter((c) => !level || c.evalLevels[levelKey(level)])
    .filter((c) => !category || hasCategory(c, category))
    .filter((c) => !classFilter || c.classes.some((k) => matchesClass(k, classFilter)))
    .filter((c) => !q || `${c.title} ${c.vendorName}`.toLowerCase().includes(q.toLowerCase()));
  const classesOf = (c) => c.classes.filter((k) => matchesClass(k, classFilter));
  const isOpen = (c) => !!classFilter || showClasses !== flipped.includes(c.id);
  const toggle = (id) => setFlipped((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  const filtered = !!(status || classFilter || level || category || q);
  const reset = () => {
    setStatus(null);
    setClassFilter(null);
    setLevel(null);
    setCategory(null);
    setQ('');
  };

  const count = (key) => inEntity.filter((c) => matchesCourseState(c, key)).length;
  const statusData = [
    { value: ALL_SUBMISSIONS, label: `Semua pengajuan (${count(ALL_SUBMISSIONS)})`, group: 'Pengajuan kursus' },
    ...Object.keys(COURSE_STATE).map((key) => ({ value: key, label: `${COURSE_STATE[key].label} (${count(key)})`, group: SUBMISSION_STATES.includes(key) ? 'Pengajuan kursus' : 'Kursus disetujui' })),
  ];
  const classCount = (key) => inStatus.reduce((n, c) => n + c.classes.filter((k) => matchesClass(k, key)).length, 0);
  const option = (value, label, group) => ({ value, label: `${label} (${classCount(value)})`, group });
  const classData = [
    option(PENDING + ALL_SUBMISSIONS, 'Semua pengajuan kelas baru', 'Pengajuan kelas baru'),
    ...SUBMISSION_STATES.map((key) => option(PENDING + key, `Kelas baru: ${STATUS[key].label}`, 'Pengajuan kelas baru')),
    ...Object.keys(CONTENT_STATUS).map((key) => option(MATERIAL + key, key === 'READY' ? CONTENT_STATUS[key].label : `Materi: ${CONTENT_STATUS[key].label}`, 'Materi kelas')),
  ];

  return (
    <>
      <PageHeader
        title="Semua Kursus"
        subtitle="Kursus dan kelas milik entitas Anda dan seluruh entitas di bawahnya, termasuk yang masih pengajuan"
        actions={
          <Button leftIcon={<IconPlus size={18} />} onClick={() => navigate('/crpu/buat')}>
            Buat kursus
          </Button>
        }
      />
      <Group mb="md" spacing="sm">
        <EntityFilter value={entity} onChange={setEntity} />
      </Group>
      <CourseDashboard courses={inEntity} status={status} onStatus={(key) => setStatus(key === status ? null : key)} />
      <Group mb="sm" spacing="sm">
        <Select aria-label="Status kursus" placeholder="Semua status kursus" data={statusData} value={status} onChange={setStatus} clearable withinPortal maxDropdownHeight={480} sx={{ width: 225, maxWidth: '100%', ...mobileFull }} />
        <Select aria-label="Kelas" placeholder="Semua kelas" data={classData} value={classFilter} onChange={setClassFilter} clearable withinPortal maxDropdownHeight={480} sx={{ width: 300, maxWidth: '100%', ...mobileFull }} />
        <Select
          aria-label="Level evaluasi"
          placeholder="Semua level evaluasi"
          data={EVAL_LEVELS.map((l) => ({ value: l.value || NONE, label: `${l.value ? `Evaluasi ${l.label}` : 'Tanpa evaluasi'} (${inStatus.filter((c) => c.evalLevels[l.value]).length})` }))}
          value={level}
          onChange={setLevel}
          clearable
          withinPortal
          sx={{ width: 225, maxWidth: '100%', ...mobileFull }}
        />
        <Select
          aria-label="Kategori kelas"
          placeholder="Semua kategori kelas"
          data={CLASS_CATEGORIES.map((o) => ({ value: o.value, label: `${o.label} (${inStatus.filter((c) => hasCategory(c, o.value)).length})` }))}
          value={category}
          onChange={setCategory}
          clearable
          withinPortal
          sx={{ width: 300, maxWidth: '100%', ...mobileFull }}
        />
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari kursus atau penyelenggara"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }}
        />
      </Group>
      <Group mb="sm" spacing="sm" position="apart">
        <Group spacing="sm">
          <Text size="sm" color="dimmed">
            {rows.length} kursus · {rows.reduce((n, c) => n + classesOf(c).length, 0)} kelas
          </Text>
          {filtered && (
            <Button size="xs" compact variant="subtle" onClick={reset}>
              Hapus filter
            </Button>
          )}
        </Group>
        <Switch
          size="sm"
          label="Tampilkan kelas"
          checked={showClasses || !!classFilter}
          disabled={!!classFilter}
          onChange={(e) => {
            setShowClasses(e.currentTarget.checked);
            setFlipped([]);
          }}
        />
      </Group>
      <Surface p={0} sx={{ overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <EmptyState title="Tidak ada kursus yang cocok" body="Ubah filter entitas, status kursus, kelas, level evaluasi, atau kategori kelas." />
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table
              verticalSpacing={12}
              horizontalSpacing={18}
              highlightOnHover
              sx={{
                minWidth: 3270,
                // Kolom Kursus tetap terlihat saat tabel digulir ke samping.
                '& th:first-of-type, & td:first-of-type': { position: 'sticky', left: 0, zIndex: 1, background: '#fff', width: 370, minWidth: 370, boxShadow: '1px 0 0 #E4E8EE', '@media (max-width: 768px)': { position: 'static', width: 260, minWidth: 260 } },
                // Baris kelas di bawah kursusnya.
                '& tbody tr[data-class] td': { background: '#F8FAFC' },
                '& tbody tr:hover td:first-of-type, & tbody tr[data-class]:hover td': { background: '#F1F3F5' },
                '& td, & th': { whiteSpace: 'normal' },
                '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
                '& tbody tr': { cursor: 'pointer' },
              }}
            >
              <thead>
                <tr>
                  <th>Kursus</th>
                  <th style={{ width: 190 }}>Status</th>
                  <th style={{ width: 190 }}>Materi</th>
                  <th>Level evaluasi</th>
                  <th>Entitas</th>
                  <th>Penyelenggara</th>
                  <th>Periode pelaksanaan</th>
                  <th>Total Learning Hour</th>
                  <th style={{ width: 80 }}>Kelas</th>
                  <th style={{ width: 90 }}>Peserta</th>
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
                  <Fragment key={c.id}>
                  <tr data-course={c.id} onClick={() => navigate(c.link)}>
                    <td>
                      <Group noWrap spacing={8}>
                        <ActionIcon
                          variant="subtle"
                          color="gray"
                          size="sm"
                          aria-label={`${isOpen(c) ? 'Sembunyikan' : 'Tampilkan'} kelas ${c.title}`}
                          aria-expanded={isOpen(c)}
                          disabled={!!classFilter || !c.classes.length}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggle(c.id);
                          }}
                        >
                          {isOpen(c) ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
                        </ActionIcon>
                        <Box sx={{ width: 64, flexShrink: 0 }}>
                          <CoverArt cover={c.cover} height={40} radius={8} />
                        </Box>
                        <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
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
                        {c.kind === 'course' && <StateMenu state={publishState(c)} label={`Aksi status ${c.title}`} onPick={(key) => setAction({ kind: 'course', id: c.id, name: c.title, action: key })} />}
                      </Group>
                    </td>
                    <td>
                      <CourseStatus row={c} />
                      {c.kind === 'course' && publishState(c) !== 'ACTIVE' && c.stateReason && (
                        <Text size="xs" color="dimmed" lineClamp={2} title={c.stateReason} sx={{ maxWidth: 200 }}>
                          Alasan: {c.stateReason}
                        </Text>
                      )}
                    </td>
                    <td>
                      {c.kind === 'submission' ? (
                        '-'
                      ) : c.contentPending ? (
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
                    <td>{c.facts.publishedAt ? formatDate(c.facts.publishedAt) : '-'}</td>
                  </tr>
                  {isOpen(c) &&
                    classesOf(c).map((k) => <ClassRow key={k.id} row={k} onOpen={() => navigate(k.link)} onAction={(key) => setAction({ kind: 'class', id: k.id, name: k.name, action: key })} />)}
                  </Fragment>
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
