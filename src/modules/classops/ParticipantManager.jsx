// Kelola peserta kelas (catatan user 2026-12-09): Tambah, Keluarkan, Pindahkan.
// Admin Corpu dalam cakupan dan Vendor penyelenggara mengubah; Subcon hanya melihat.
import { useEffect, useState } from 'react';
import { Alert, Badge, Box, Button, Checkbox, Group, Modal, Pagination, Progress, Stack, Table, Text, Textarea, TextInput, UnstyledButton } from '@mantine/core';
import { IconAlertTriangle, IconArrowsExchange, IconInfoCircle, IconSearch, IconUserMinus, IconUserPlus } from '@tabler/icons-react';
import { useAddParticipants, useClassRoster, useRemoveParticipant, useTransferParticipants } from '@/data/classOpsHooks';
import { MIN_REASON } from '@/data/notify';
import { ENROLLMENT_STATUS } from '@/data/rules';
import { formatDateTime, formatLH, rupiah } from '@/data/format';
import { EmptyState, PageLoader, Surface } from '@/components/ui';

const PER_PAGE = 10;
const PICK_PAGE = 8;
const tableSx = { minWidth: 760, '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' } };
const seatText = (free) => (free === null ? 'tanpa batas' : `${free} kursi`);

// ---------- Tambah ----------
function AddDialog({ roster, opened, onClose }) {
  const add = useAddParticipants();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState([]);
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (opened) {
      setQ('');
      setPage(1);
      setPicked([]);
      setResult(null);
    }
  }, [opened]);
  const { cls } = roster;
  const rows = roster.directory.filter((p) => !q || `${p.name} ${p.nipp} ${p.org}`.toLowerCase().includes(q.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(rows.length / PICK_PAGE));
  const current = Math.min(page, pages);
  const full = cls.free !== null && picked.length >= cls.free;
  const toggle = (id) => setPicked((x) => (x.includes(id) ? x.filter((v) => v !== id) : [...x, id]));
  const submit = () =>
    add.mutate(
      { classId: cls.id, userIds: picked },
      { onSuccess: (r) => (r.skipped.length ? setResult(r) : onClose()) },
    );
  return (
    <Modal opened={opened} onClose={onClose} centered size={720} radius="md" zIndex={300} closeOnClickOutside={false} title={<Text weight={700}>Tambah peserta · {cls.name}</Text>}>
      {result ? (
        <Stack spacing="md">
          <Alert color="teal" radius="md" title={`${result.added.length} peserta ${result.pending ? 'didaftarkan dan menunggu persetujuan' : 'ditambahkan'}`}>
            {result.added.map((a) => a.name).join(', ')}
          </Alert>
          <Alert color="yellow" radius="md" title={`${result.skipped.length} pegawai dilewati`}>
            {result.skipped.map((s) => `${s.name} (${s.reason})`).join('; ')}
          </Alert>
          <Group position="right">
            <Button onClick={onClose}>Tutup</Button>
          </Group>
        </Stack>
      ) : (
        <Stack spacing="md">
          <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />}>
            {['GW', 'EW'].includes(cls.paymentMethod)
              ? `Kelas ini ditanggung ${cls.paymentLabel}${cls.walletName ? ` (${cls.walletName})` : ''}, jadi peserta tidak membayar. Seperti pendaftaran biasa, peserta yang ditambahkan menunggu persetujuan ${roster.addApproval} sebelum bisa belajar.${roster.entityOnly ? ` Hanya pegawai ${roster.entityOnly} yang bisa ditambahkan.` : ''}`
              : `Kelas ini ditanggung ${cls.paymentLabel}, jadi peserta tidak membayar dan langsung terdaftar. Bila kelas tatap muka di luar kota kantornya, peserta menunggu izin atasan lebih dulu, seperti pendaftaran biasa. Peserta diberi tahu lewat notifikasi.`}
          </Alert>
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau unit kerja" aria-label="Cari pegawai" value={q} onChange={(e) => { setQ(e.currentTarget.value); setPage(1); }} data-autofocus />
          {rows.length === 0 ? (
            <Text size="sm" color="dimmed" align="center" py="lg">
              Pegawai tidak ditemukan.
            </Text>
          ) : (
            <Stack spacing={6}>
              {rows.slice((current - 1) * PICK_PAGE, current * PICK_PAGE).map((p) => {
                const on = picked.includes(p.id);
                const off = p.enrolled || (full && !on);
                return (
                  <UnstyledButton
                    key={p.id}
                    disabled={off}
                    onClick={() => toggle(p.id)}
                    aria-pressed={on}
                    sx={(t) => ({ border: `1px solid ${on ? t.colors.pelindo[5] : '#E4E8EE'}`, background: on ? t.colors.pelindo[0] : '#fff', borderRadius: 12, padding: '8px 12px', opacity: off ? 0.55 : 1, cursor: off ? 'not-allowed' : 'pointer' })}
                  >
                    <Group noWrap spacing={10}>
                      <Checkbox checked={on} readOnly tabIndex={-1} disabled={off} aria-hidden />
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Text size="sm" weight={600} lineClamp={1}>
                          {p.name}
                        </Text>
                        <Text size="xs" color="dimmed" lineClamp={1}>
                          {p.nipp} · {p.org} · {p.entityName}
                        </Text>
                      </Box>
                      {p.enrolled && (
                        <Badge size="sm" color="gray" variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                          Sudah terdaftar
                        </Badge>
                      )}
                    </Group>
                  </UnstyledButton>
                );
              })}
            </Stack>
          )}
          {pages > 1 && <Pagination page={current} onChange={setPage} total={pages} size="sm" position="center" />}
          <Text size="xs" color="dimmed">
            Prototype: daftar pegawai adalah data contoh.
          </Text>
          <Group position="apart">
            <Text size="sm" color={full ? 'orange' : 'dimmed'}>
              Dipilih {picked.length} orang · sisa kuota {seatText(cls.free)}
              {full ? ' (sudah sesuai sisa kuota)' : ''}
            </Text>
            <Group spacing="xs">
              <Button variant="default" onClick={onClose}>
                Batal
              </Button>
              <Button disabled={!picked.length} loading={add.isLoading} onClick={submit}>
                Tambahkan {picked.length || ''} peserta
              </Button>
            </Group>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

// ---------- Keluarkan ----------
function RemoveDialog({ roster, person, onClose }) {
  const remove = useRemoveParticipant();
  const [reason, setReason] = useState('');
  useEffect(() => setReason(''), [person]);
  const { cls } = roster;
  const left = roster.participants.length + roster.sampleCount - 1;
  const short = reason.trim().length < MIN_REASON;
  return (
    <Modal opened={!!person} onClose={onClose} centered size={520} radius="md" zIndex={300} closeOnClickOutside={false} title={<Text weight={700}>Keluarkan peserta dari kelas</Text>}>
      {person && (
        <Stack spacing="md">
          <Box>
            <Text size="sm" weight={600}>
              {person.name}
            </Text>
            <Text size="xs" color="dimmed">
              {person.nipp} · {person.org} · {cls.name}
            </Text>
          </Box>
          <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />}>
            {person.refund.text} Progres belajarnya di kelas ini tidak dilanjutkan, dan peserta diberi tahu beserta alasannya.
          </Alert>
          {cls.minParticipants > 0 && left < cls.minParticipants && (
            <Alert color="yellow" radius="md" icon={<IconAlertTriangle size={18} />}>
              Setelah ini peserta kelas menjadi {left} orang, di bawah peserta minimum {cls.minParticipants} orang.
            </Alert>
          )}
          <Textarea
            label="Alasan mengeluarkan"
            description={`Wajib diisi, minimal ${MIN_REASON} huruf. Alasan ini dikirim ke peserta dan tercatat di riwayat kursus.`}
            placeholder="Contoh: Peserta dimutasi dan tidak lagi mengikuti kelas ini"
            minRows={3}
            value={reason}
            onChange={(e) => setReason(e.currentTarget.value)}
            data-autofocus
          />
          <Group position="right">
            <Button variant="default" onClick={onClose}>
              Batal
            </Button>
            <Button color="red" disabled={short} loading={remove.isLoading} onClick={() => remove.mutate({ enrollmentId: person.id, reason }, { onSuccess: onClose })}>
              Keluarkan peserta
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

// ---------- Pindahkan ----------
function TransferDialog({ roster, people, onClose, onDone }) {
  const transfer = useTransferParticipants();
  const [toId, setToId] = useState(null);
  const [agree, setAgree] = useState(false);
  const [result, setResult] = useState(null);
  const opened = people.length > 0 || !!result;
  useEffect(() => {
    if (people.length) {
      setToId(null);
      setAgree(false);
      setResult(null);
    }
  }, [people]);
  const { cls } = roster;
  const target = roster.targets.find((t) => t.id === toId);
  const usable = roster.targets.filter((t) => !t.block);
  const tooMany = target && target.free !== null && people.length > target.free;
  const paid = people.some((p) => p.paid > 0);
  const close = () => {
    setResult(null);
    onClose();
  };
  const submit = () =>
    transfer.mutate(
      { classId: cls.id, enrollmentIds: people.map((p) => p.id), toClassId: toId },
      {
        onSuccess: (r) => {
          setResult(r);
          onDone();
        },
      },
    );
  return (
    <Modal opened={opened} onClose={close} centered size={640} radius="md" zIndex={300} closeOnClickOutside={false} title={<Text weight={700}>Pindahkan peserta ke kelas lain</Text>}>
      {result ? (
        <Stack spacing="md">
          {result.moved.length > 0 && (
            <Alert color="teal" radius="md" title={`${result.moved.length} peserta dipindahkan ke ${result.target}`}>
              <Stack spacing={2}>
                {result.moved.map((m) => (
                  <Text key={m.name} size="sm">
                    {m.name}
                    {m.pending ? ' · menunggu persetujuan di kelas tujuan' : m.travel ? ' · menunggu izin atasan' : ''}
                    {m.refund || m.charge ? ` · dikembalikan ${rupiah(m.refund)}, dipotong ${rupiah(m.charge)}` : ''}
                  </Text>
                ))}
              </Stack>
            </Alert>
          )}
          {result.failed.length > 0 && (
            <Alert color="red" radius="md" icon={<IconAlertTriangle size={18} />} title={`${result.failed.length} peserta tidak dipindahkan dan tetap di kelas asal`}>
              <Stack spacing={2}>
                {result.failed.map((f) => (
                  <Text key={f.name} size="sm">
                    {f.name}: {f.reason}
                  </Text>
                ))}
              </Stack>
            </Alert>
          )}
          <Group position="right">
            <Button onClick={close}>Tutup</Button>
          </Group>
        </Stack>
      ) : (
        <Stack spacing="md">
          <Box>
            <Text size="sm" weight={600}>
              {people.length} peserta dari {cls.name}
            </Text>
            <Text size="xs" color="dimmed">
              {people.map((p) => p.name).join(', ')}
            </Text>
          </Box>
          <Box>
            <Text size="sm" weight={600} mb={6}>
              Kelas tujuan (kursus yang sama)
            </Text>
            {roster.targets.length === 0 ? (
              <Text size="sm" color="dimmed">
                Kursus ini belum punya kelas lain.
              </Text>
            ) : (
              <Stack spacing={6} role="radiogroup" aria-label="Kelas tujuan">
                {roster.targets.map((t) => {
                  const on = t.id === toId;
                  return (
                    <UnstyledButton
                      key={t.id}
                      role="radio"
                      aria-checked={on}
                      disabled={!!t.block}
                      onClick={() => setToId(t.id)}
                      sx={(th) => ({ border: `1px solid ${on ? th.colors.pelindo[5] : '#E4E8EE'}`, background: on ? th.colors.pelindo[0] : '#fff', borderRadius: 12, padding: '10px 12px', opacity: t.block ? 0.55 : 1, cursor: t.block ? 'not-allowed' : 'pointer' })}
                    >
                      <Group position="apart" noWrap align="flex-start">
                        <Box sx={{ minWidth: 0 }}>
                          <Text size="sm" weight={600}>
                            {t.name}
                          </Text>
                          <Text size="xs" color="dimmed">
                            Batch {t.batch} · {t.period} · sisa {seatText(t.free)} · {t.paymentLabel}
                            {t.price ? ` · ${rupiah(t.price)}` : ''}
                          </Text>
                          {!t.block && t.reapprove && (
                            <Text size="xs" color="orange">
                              Wallet pembayar berbeda: peserta menunggu persetujuan {t.reapprove} lagi.
                            </Text>
                          )}
                        </Box>
                        {t.block && (
                          <Badge color="gray" variant="light" sx={{ textTransform: 'none', flexShrink: 0, maxWidth: 260 }} title={t.block}>
                            {t.block}
                          </Badge>
                        )}
                      </Group>
                    </UnstyledButton>
                  );
                })}
              </Stack>
            )}
            {roster.targets.length > 0 && usable.length === 0 && (
              <Text size="xs" color="dimmed" mt={6}>
                Belum ada kelas yang bisa menjadi tujuan. Kelas tujuan harus belum selesai, masih punya kursi, dan memakai metode pembayaran yang sama.
              </Text>
            )}
          </Box>
          {tooMany && (
            <Alert color="red" radius="md">
              Kelas tujuan hanya punya {target.free} kursi kosong, sedangkan Anda memilih {people.length} peserta. Kurangi peserta atau pilih kelas lain.
            </Alert>
          )}
          <Alert color="yellow" radius="md" icon={<IconAlertTriangle size={18} />} title="Progres belajar dimulai dari awal">
            Chapter yang sudah selesai, nilai tes, dan absensi di kelas asal tidak ikut pindah, karena materi tiap kelas bisa berbeda. Peserta diberi tahu lewat notifikasi.{' '}
            {cls.paymentMethod === 'IW'
              ? paid
                ? `Pembayaran kelas asal dikembalikan penuh ke Individual Wallet peserta, lalu harga kelas tujuan${target ? ` (${rupiah(target.price)})` : ''} dipotong. Peserta yang saldonya kurang tidak dipindahkan dan tetap di kelas asal.`
                : `Harga kelas tujuan${target ? ` (${rupiah(target.price)})` : ''} dipotong dari Individual Wallet peserta. Peserta yang saldonya kurang tidak dipindahkan.`
              : `Peserta tidak membayar; biaya kelas dari ${cls.paymentLabel} tidak berubah.`}
          </Alert>
          <Checkbox checked={agree} onChange={(e) => setAgree(e.currentTarget.checked)} label="Saya paham progres belajar peserta dimulai dari awal di kelas tujuan." />
          <Group position="right">
            <Button variant="default" onClick={close}>
              Batal
            </Button>
            <Button disabled={!target || tooMany || !agree} loading={transfer.isLoading} onClick={submit}>
              Pindahkan {people.length} peserta
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

const HISTORY_KIND = { REMOVED: 'Dikeluarkan', MOVED: 'Dipindahkan' };

export default function ParticipantManager({ classId }) {
  const { data: roster, isLoading, error } = useClassRoster(classId);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [moving, setMoving] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  useEffect(() => {
    setQ('');
    setPage(1);
    setSelected([]);
    setShowHistory(false);
  }, [classId]);

  if (isLoading) return <PageLoader />;
  if (error || !roster)
    return (
      <Surface>
        <EmptyState title="Daftar peserta tidak bisa dibuka" body={error?.userMessage || 'Muat ulang halaman lalu coba lagi.'} />
      </Surface>
    );
  const { cls } = roster;
  const manage = roster.mode === 'manage' && !roster.manageBlock;
  const term = q.trim().toLowerCase();
  const shown = roster.participants.filter((p) => !term || `${p.name} ${p.nipp} ${p.org}`.toLowerCase().includes(term));
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pages);
  const movable = (p) => !p.locked;
  // Pilihan tetap ada saat pindah halaman; peserta yang sudah tidak ada dibuang.
  const chosen = roster.participants.filter((p) => selected.includes(p.id) && movable(p));
  const toggle = (id) => setSelected((x) => (x.includes(id) ? x.filter((v) => v !== id) : [...x, id]));
  const total = roster.participants.length + roster.sampleCount;

  return (
    <>
      <Surface mb="md">
        <Group position="apart" align="flex-start" spacing="md">
          <Box sx={{ minWidth: 0, flex: '1 1 320px' }}>
            <Text weight={700}>{cls.name}</Text>
            <Text size="sm" color="dimmed">
              {cls.period} · {cls.method} · {cls.paymentLabel}
              {cls.walletName ? ` (${cls.walletName})` : ''}
            </Text>
            <Group spacing={8} mt={8}>
              <Badge variant="light" sx={{ textTransform: 'none' }}>
                Terisi {cls.seatsTaken}/{cls.unlimitedQuota ? 'tanpa batas' : cls.quota}
              </Badge>
              {cls.minParticipants > 0 && (
                <Badge variant="light" color={total < cls.minParticipants ? 'orange' : 'gray'} sx={{ textTransform: 'none' }}>
                  Minimum {cls.minParticipants} orang
                </Badge>
              )}
              {cls.ended && (
                <Badge variant="light" color="gray" sx={{ textTransform: 'none' }}>
                  Kelas selesai
                </Badge>
              )}
              {cls.frozen && !cls.archived && (
                <Badge variant="light" color="yellow" sx={{ textTransform: 'none' }}>
                  Freeze
                </Badge>
              )}
              {cls.archived && (
                <Badge variant="light" color="gray" sx={{ textTransform: 'none' }}>
                  Diarsipkan
                </Badge>
              )}
            </Group>
          </Box>
          {manage && (
            <Group spacing="xs">
              <Button variant="default" leftIcon={<IconArrowsExchange size={16} />} disabled={!chosen.length} onClick={() => setMoving(chosen)} title={chosen.length ? undefined : 'Centang peserta yang ingin dipindahkan'}>
                Pindahkan{chosen.length ? ` (${chosen.length})` : ''}
              </Button>
              <Button leftIcon={<IconUserPlus size={16} />} disabled={!!roster.addBlock} onClick={() => setAdding(true)}>
                Tambah peserta
              </Button>
            </Group>
          )}
        </Group>
        {roster.mode === 'view' && (
          <Text size="sm" color="dimmed" mt="sm">
            Anda hanya bisa melihat daftar ini. Peserta ditambah, dikeluarkan, atau dipindahkan oleh Vendor penyelenggara dan Admin Corpu.
          </Text>
        )}
        {roster.manageBlock && (
          <Alert mt="sm" color="gray" radius="md">
            {roster.manageBlock}
          </Alert>
        )}
        {manage && roster.addBlock && (
          <Text size="sm" color="dimmed" mt="sm">
            Tambah peserta belum bisa: {roster.addBlock}
          </Text>
        )}
      </Surface>

      {roster.participants.length > PER_PAGE && (
        <TextInput mb="md" icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau unit kerja" aria-label="Cari peserta" value={q} onChange={(e) => { setQ(e.currentTarget.value); setPage(1); }} sx={{ maxWidth: 380 }} />
      )}

      <Surface p={0} sx={{ overflowX: 'auto' }}>
        {!roster.participants.length ? (
          <EmptyState title="Belum ada peserta di kelas ini" body={manage && !roster.addBlock ? 'Tambahkan pegawai lewat tombol Tambah peserta.' : undefined} />
        ) : !shown.length ? (
          <EmptyState title="Tidak ada peserta yang cocok" body="Ubah kata kunci pencarian." />
        ) : (
          <Table verticalSpacing={12} horizontalSpacing={18} sx={tableSx}>
            <thead>
              <tr>
                <th>Peserta</th>
                <th>Status</th>
                <th style={{ width: 200 }}>Progres chapter</th>
                <th>Belajar</th>
                {manage && <th style={{ width: 200 }}>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {shown.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((p) => (
                <tr key={p.id}>
                  <td>
                    <Group noWrap spacing={10} align="flex-start">
                      {manage && <Checkbox mt={2} checked={selected.includes(p.id)} disabled={!movable(p)} onChange={() => toggle(p.id)} aria-label={`Pilih ${p.name}`} />}
                      <Box sx={{ minWidth: 0 }}>
                        <Text size="sm" weight={600}>
                          {p.name}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {p.nipp} · {p.org}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {p.movedFrom ? `Pindahan dari ${p.movedFrom}` : p.addedBy ? `Ditambahkan ${p.addedBy.actor}${p.addedBy.name ? ` (${p.addedBy.name})` : ''}` : p.autoEnrolled ? 'Peserta wajib, terdaftar otomatis' : 'Mendaftar sendiri'}
                        </Text>
                      </Box>
                    </Group>
                  </td>
                  <td>
                    <Badge color={ENROLLMENT_STATUS[p.status]?.color} variant="light" sx={{ textTransform: 'none' }}>
                      {p.status === 'PENDING_APPROVAL' ? 'Menunggu persetujuan' : ENROLLMENT_STATUS[p.status]?.label || p.status}
                    </Badge>
                    {p.approvalLabel && (
                      <Text size="xs" color="dimmed" mt={2}>
                        {p.approvalLabel}
                      </Text>
                    )}
                  </td>
                  <td>
                    <Progress value={cls.chapterTotal ? (p.chaptersDone / cls.chapterTotal) * 100 : 0} radius="xl" />
                    <Text size="xs" color="dimmed" mt={4}>
                      {p.chaptersDone} dari {cls.chapterTotal} chapter
                    </Text>
                  </td>
                  <td>
                    <Text size="sm">{formatLH(p.learningSeconds)}</Text>
                    <Text size="xs" color="dimmed">
                      {p.certCount ? `${p.certCount} sertifikat terbit` : 'Belum ada sertifikat'}
                    </Text>
                  </td>
                  {manage && (
                    <td>
                      {p.locked ? (
                        <Text size="xs" color="dimmed">
                          {p.locked}
                        </Text>
                      ) : (
                        <Group spacing={6} noWrap>
                          <Button size="xs" variant="default" leftIcon={<IconArrowsExchange size={14} />} onClick={() => setMoving([p])}>
                            Pindahkan
                          </Button>
                          <Button size="xs" variant="subtle" color="red" leftIcon={<IconUserMinus size={14} />} onClick={() => setRemoving(p)}>
                            Keluarkan
                          </Button>
                        </Group>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Surface>
      {pages > 1 && (
        <Group position="apart" mt="md">
          <Text size="sm" color="dimmed">
            Menampilkan {(current - 1) * PER_PAGE + 1}–{Math.min(current * PER_PAGE, shown.length)} dari {shown.length} peserta
          </Text>
          <Pagination page={current} onChange={setPage} total={pages} size="sm" />
        </Group>
      )}

      <Stack spacing={4} mt="md">
        {roster.sampleCount > 0 && (
          <Text size="xs" color="dimmed">
            Prototype: {roster.sampleCount} kursi lain di kelas ini terisi peserta contoh tanpa data pendaftaran, jadi tidak tampil dan tidak bisa dikelola di sini.
          </Text>
        )}
        {roster.history.length > 0 && (
          <Box>
            <Button variant="subtle" compact px={0} onClick={() => setShowHistory((v) => !v)} aria-expanded={showHistory}>
              {showHistory ? 'Sembunyikan' : 'Lihat'} riwayat keluar dan pindah ({roster.history.length})
            </Button>
            {showHistory && (
              <Surface mt="xs">
                <Stack spacing="sm">
                  {roster.history.map((h) => (
                    <Box key={h.id}>
                      <Text size="sm" weight={600}>
                        {h.name} · {HISTORY_KIND[h.kind] || h.kind}
                        {h.to ? ` ke ${h.to}` : ''}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {h.by || 'Admin'} · {formatDateTime(h.at)}
                        {h.refund ? ` · saldo ${rupiah(h.refund)} dikembalikan` : ''}
                      </Text>
                      {h.reason && <Text size="xs">Alasan: {h.reason}</Text>}
                    </Box>
                  ))}
                </Stack>
              </Surface>
            )}
          </Box>
        )}
      </Stack>

      <AddDialog roster={roster} opened={adding} onClose={() => setAdding(false)} />
      <RemoveDialog roster={roster} person={removing} onClose={() => setRemoving(null)} />
      <TransferDialog roster={roster} people={moving} onClose={() => setMoving([])} onDone={() => { setMoving([]); setSelected([]); }} />
    </>
  );
}
