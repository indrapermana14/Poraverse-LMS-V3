// Absensi kelas per chapter (catatan user 2026-12-09), untuk peserta dan trainer.
// - Nilai: Hadir, Izin, Tidak hadir, dengan keterangan opsional. Kosong = belum diisi.
// - Chapter yang sudah diselesaikan peserta dihitung Hadir otomatis; tanda manual selalu menang.
// - Vendor penyelenggara dan Admin Corpu mengubah; Subcon hanya melihat.
// - Perubahan disimpan sekaligus lewat "Simpan", dan tetap ada saat pindah halaman,
//   chapter, atau tampilan peserta/trainer.
import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Box, Button, Group, Pagination, SegmentedControl, Select, Stack, Table, Text, TextInput } from '@mantine/core';
import { IconChecks, IconInfoCircle, IconSearch } from '@tabler/icons-react';
import { useAttendance, useSaveAttendance } from '@/data/classOpsHooks';
import { ATTENDANCE, ATTENDANCE_NOTE_MAX } from '@/data/classOpsApi';
import DataDownload, { col } from '@/components/DataDownload';
import { EmptyState, PageLoader, Surface } from '@/components/ui';

const PER_PAGE = 10;
const STATUSES = Object.keys(ATTENDANCE);
const tableSx = { minWidth: 860, '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' } };
const keyOf = (kind, id, chapterId) => `${kind}|${id}|${chapterId}`;
const LEAVE_TEXT = 'Ada perubahan absensi yang belum disimpan. Tinggalkan tanpa menyimpan?';

// Tanya dulu sebelum meninggalkan absensi yang belum disimpan. Dipakai layar induk
// saat berganti kelas, tab, atau menutup panel.
export const confirmLeaveAttendance = (dirty) => !dirty || window.confirm(LEAVE_TEXT);

// Tanda yang berlaku untuk satu sel: draf lebih dulu, lalu tanda manual tersimpan, lalu tanda otomatis.
function cellOf(person, chapterId, kind, draft) {
  const d = draft[keyOf(kind, person.id, chapterId)];
  const saved = person.marks[chapterId];
  const manual = d ? (d.status ? d : null) : saved || null;
  if (manual) return { status: manual.status, note: manual.note || '', auto: false, by: d ? '' : saved?.by || '' };
  if (person.auto?.[chapterId]) return { status: 'HADIR', note: '', auto: true };
  return { status: null, note: '', auto: false };
}
const cellText = (c) => (!c.status ? '' : `${ATTENDANCE[c.status].label}${c.auto ? ' (otomatis)' : ''}${c.note ? `: ${c.note}` : ''}`);
function recap(person, chapters, kind, draft) {
  const n = { HADIR: 0, IZIN: 0, ABSEN: 0, kosong: 0 };
  chapters.forEach((c) => {
    const s = cellOf(person, c.id, kind, draft).status;
    n[s || 'kosong'] += 1;
  });
  return n;
}

export default function AttendancePanel({ classId, onDirtyChange }) {
  const { data, isLoading, error } = useAttendance(classId);
  const save = useSaveAttendance();
  const [kind, setKind] = useState('peserta');
  const [chapterId, setChapterId] = useState(null);
  const [draft, setDraft] = useState({});
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const dirty = Object.keys(draft).length;

  useEffect(() => {
    onDirtyChange?.(dirty > 0);
  }, [dirty > 0]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => onDirtyChange?.(false), []); // eslint-disable-line react-hooks/exhaustive-deps

  // Peringatan sebelum meninggalkan halaman: muat ulang/tutup tab, dan tautan menu di dalam aplikasi.
  useEffect(() => {
    if (!dirty) return undefined;
    const beforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    const onLink = (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      if (!window.confirm(LEAVE_TEXT)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', onLink, true);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', onLink, true);
    };
  }, [dirty > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const chapters = data?.chapters || [];
  const chapter = chapters.find((c) => c.id === chapterId) || chapters[0] || null;
  const people = useMemo(() => (kind === 'trainer' ? data?.trainers : data?.participants) || [], [data, kind]);

  if (isLoading) return <PageLoader />;
  if (error || !data)
    return (
      <Surface>
        <EmptyState title="Absensi tidak bisa dibuka" body={error?.userMessage || 'Muat ulang halaman lalu coba lagi.'} />
      </Surface>
    );
  if (!chapters.length)
    return (
      <Surface>
        <EmptyState title="Kelas ini belum punya chapter" body="Absensi dicatat per chapter, jadi baru bisa diisi setelah materi kelas disusun." />
      </Surface>
    );

  const canEdit = data.canEdit;
  const term = q.trim().toLowerCase();
  const shown = people.filter((p) => !term || `${p.name} ${p.nipp}`.toLowerCase().includes(term));
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pages);
  const count = { HADIR: 0, IZIN: 0, ABSEN: 0, kosong: 0 };
  people.forEach((p) => {
    count[cellOf(p, chapter.id, kind, draft).status || 'kosong'] += 1;
  });

  // Draf yang sama dengan data tersimpan dibuang, supaya hitungan "belum disimpan" jujur.
  const setCell = (person, next) => {
    const key = keyOf(kind, person.id, chapter.id);
    const saved = person.marks[chapter.id] || null;
    const same = next.status ? saved && saved.status === next.status && (saved.note || '') === (next.note || '') : !saved;
    setDraft((d) => {
      const { [key]: _old, ...rest } = d;
      return same ? rest : { ...rest, [key]: { kind, id: person.id, chapterId: chapter.id, status: next.status, note: next.status ? next.note || '' : '' } };
    });
  };
  const pick = (person, status) => {
    const c = cellOf(person, chapter.id, kind, draft);
    // Menekan pilihan yang sedang aktif menghapus tanda manual (kembali ke otomatis atau belum diisi).
    if (!c.auto && c.status === status) setCell(person, { status: null });
    else setCell(person, { status, note: c.auto ? '' : c.note });
  };
  // Berlaku untuk semua orang di kelas, bukan hanya halaman yang sedang tampil.
  const markAllPresent = () =>
    setDraft((d) => {
      const next = { ...d };
      people.forEach((p) => {
        if (cellOf(p, chapter.id, kind, d).status) return;
        next[keyOf(kind, p.id, chapter.id)] = { kind, id: p.id, chapterId: chapter.id, status: 'HADIR', note: '' };
      });
      return next;
    });
  const submit = () => save.mutate({ classId, changes: Object.values(draft) }, { onSuccess: () => setDraft({}) });

  const sheet = (rows, k, who) => ({
    key: k,
    label: `Absensi ${who} · ${data.cls.name}`,
    rows,
    columns: [
      col('Nama', 'name'),
      col('NIPP', 'nipp'),
      col(k === 'trainer' ? 'Asal' : 'Entitas', 'entityName'),
      ...chapters.map((c) => col(`Chapter ${c.no} · ${c.title}`, (r) => cellText(cellOf(r, c.id, k, {})))),
      col('Hadir', (r) => recap(r, chapters, k, {}).HADIR),
      col('Izin', (r) => recap(r, chapters, k, {}).IZIN),
      col('Tidak hadir', (r) => recap(r, chapters, k, {}).ABSEN),
      col('Belum diisi', (r) => recap(r, chapters, k, {}).kosong),
    ],
  });

  return (
    <>
      <Alert mb="md" color="blue" radius="md" icon={<IconInfoCircle size={18} />}>
        Absensi dicatat per chapter. Chapter yang sudah diselesaikan peserta otomatis dihitung Hadir dan bertanda “otomatis”; tanda yang Anda isi sendiri selalu dipakai lebih dulu. Absensi hanya catatan
        penyelenggaraan: tidak memengaruhi kelulusan maupun sertifikat.
        {!canEdit && ' Anda hanya bisa melihat; absensi diisi Vendor penyelenggara dan Admin Corpu.'}
      </Alert>

      <Group mb="md" spacing="sm" align="flex-end">
        <SegmentedControl
          value={kind}
          onChange={(v) => {
            setKind(v);
            setPage(1);
            setQ('');
          }}
          data={[
            { value: 'peserta', label: `Peserta (${data.participants.length})` },
            { value: 'trainer', label: `Trainer (${data.trainers.length})` },
          ]}
        />
        <Select
          aria-label="Chapter"
          data={chapters.map((c) => ({ value: c.id, label: `Chapter ${c.no} · ${c.title}` }))}
          value={chapter.id}
          onChange={(v) => v && setChapterId(v)}
          withinPortal
          sx={{ flex: '1 1 260px', maxWidth: 420 }}
        />
        {people.length > PER_PAGE && (
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama atau NIPP" aria-label="Cari nama atau NIPP" value={q} onChange={(e) => { setQ(e.currentTarget.value); setPage(1); }} sx={{ flex: '1 1 200px', maxWidth: 280 }} />
        )}
        <Box sx={{ marginLeft: 'auto' }}>
          <DataDownload
            title={`Absensi ${data.course.title} ${data.cls.name}`}
            note={`${data.course.title} · ${data.cls.name} · ${data.cls.period}. Berisi absensi yang sudah disimpan.`}
            label="Unduh absensi"
            datasets={[sheet(data.participants, 'peserta', 'peserta'), sheet(data.trainers, 'trainer', 'trainer')]}
          />
        </Box>
      </Group>

      <Group mb="sm" position="apart" spacing="sm">
        <Text size="sm" color="dimmed">
          Chapter {chapter.no}: {count.HADIR} hadir · {count.IZIN} izin · {count.ABSEN} tidak hadir · {count.kosong} belum diisi
        </Text>
        {canEdit && people.length > 0 && (
          <Button size="xs" variant="default" leftIcon={<IconChecks size={14} />} disabled={!count.kosong} onClick={markAllPresent} title="Menandai Hadir semua yang belum diisi di chapter ini, termasuk di halaman lain">
            Tandai semua yang belum diisi sebagai Hadir
          </Button>
        )}
      </Group>

      <Surface p={0} sx={{ overflowX: 'auto' }}>
        {!people.length ? (
          <EmptyState title={kind === 'trainer' ? 'Kelas ini belum punya trainer' : 'Belum ada peserta di kelas ini'} />
        ) : !shown.length ? (
          <EmptyState title="Tidak ada nama yang cocok" body="Ubah kata kunci pencarian." />
        ) : (
          <Table verticalSpacing={10} horizontalSpacing={16} sx={tableSx}>
            <thead>
              <tr>
                <th>{kind === 'trainer' ? 'Trainer' : 'Peserta'}</th>
                <th style={{ width: 300 }}>Kehadiran di chapter {chapter.no}</th>
                <th>Keterangan</th>
                <th>Rekap {chapters.length} chapter</th>
              </tr>
            </thead>
            <tbody>
              {shown.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((p) => {
                const c = cellOf(p, chapter.id, kind, draft);
                const changed = !!draft[keyOf(kind, p.id, chapter.id)];
                const r = recap(p, chapters, kind, draft);
                return (
                  <tr key={p.id} style={changed ? { background: '#FFFBEB' } : undefined}>
                    <td>
                      <Text size="sm" weight={600}>
                        {p.name}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {p.nipp} · {p.entityName}
                        {p.sample ? ' · data contoh' : ''}
                      </Text>
                    </td>
                    <td>
                      {canEdit ? (
                        <Button.Group role="group" aria-label={`Kehadiran ${p.name}`}>
                          {STATUSES.map((s) => {
                            const on = !c.auto && c.status === s;
                            return (
                              <Button key={s} size="xs" variant={on ? 'filled' : 'default'} color={on ? ATTENDANCE[s].color : undefined} aria-pressed={on} onClick={() => pick(p, s)}>
                                {ATTENDANCE[s].label}
                              </Button>
                            );
                          })}
                        </Button.Group>
                      ) : c.status && !c.auto ? (
                        <Badge color={ATTENDANCE[c.status].color} variant="light" sx={{ textTransform: 'none' }}>
                          {ATTENDANCE[c.status].label}
                        </Badge>
                      ) : null}
                      {c.auto && (
                        <Badge mt={canEdit ? 4 : 0} display="block" color="teal" variant="outline" sx={{ textTransform: 'none', width: 'fit-content' }} title="Peserta sudah menyelesaikan chapter ini">
                          Hadir · otomatis
                        </Badge>
                      )}
                      {!c.status && !canEdit && (
                        <Text size="xs" color="dimmed">
                          Belum diisi
                        </Text>
                      )}
                    </td>
                    <td>
                      {canEdit ? (
                        <TextInput
                          size="xs"
                          aria-label={`Keterangan ${p.name}`}
                          placeholder={c.status && !c.auto ? 'Opsional, misalnya alasan izin' : 'Pilih kehadiran dulu'}
                          disabled={!c.status || c.auto}
                          maxLength={ATTENDANCE_NOTE_MAX}
                          value={c.auto ? '' : c.note}
                          onChange={(e) => setCell(p, { status: c.status, note: e.currentTarget.value })}
                        />
                      ) : (
                        <Text size="sm">{c.note || '-'}</Text>
                      )}
                      {!changed && c.by && (
                        <Text size="xs" color="dimmed" mt={2}>
                          Diisi {c.by}
                        </Text>
                      )}
                    </td>
                    <td>
                      <Text size="sm">
                        {r.HADIR} hadir · {r.IZIN} izin · {r.ABSEN} tidak hadir
                      </Text>
                      <Text size="xs" color="dimmed">
                        {r.kosong ? `${r.kosong} chapter belum diisi` : 'Semua chapter terisi'}
                      </Text>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Surface>
      {pages > 1 && (
        <Group position="apart" mt="md">
          <Text size="sm" color="dimmed">
            Menampilkan {(current - 1) * PER_PAGE + 1}–{Math.min(current * PER_PAGE, shown.length)} dari {shown.length}
          </Text>
          <Pagination page={current} onChange={setPage} total={pages} size="sm" />
        </Group>
      )}

      {canEdit && dirty > 0 && (
        <Surface mt="md" sx={{ position: 'sticky', bottom: 12, zIndex: 5, borderColor: '#FDB022', background: '#FFFBEB' }}>
          <Group position="apart" spacing="sm">
            <Stack spacing={0}>
              <Text size="sm" weight={600}>
                {dirty} perubahan belum disimpan
              </Text>
              <Text size="xs" color="dimmed">
                Perubahan tetap ada saat Anda pindah halaman, chapter, atau tampilan peserta/trainer.
              </Text>
            </Stack>
            <Group spacing="xs">
              <Button variant="default" onClick={() => setDraft({})} disabled={save.isLoading}>
                Batalkan
              </Button>
              <Button onClick={submit} loading={save.isLoading}>
                Simpan absensi
              </Button>
            </Group>
          </Group>
        </Surface>
      )}
    </>
  );
}
