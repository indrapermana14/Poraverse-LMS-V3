// Anggaran pembelajaran tahunan (catatan user 2026-12-07): kartu ringkasan di
// atas Manajemen Wallet dan panel "Setel anggaran" untuk Admin Corpu Pusat.
// Individual Wallet dihitung dulu, sisanya dibagi ke Corporate dan Group
// Wallet; bagian Group Wallet dibagi rata lalu boleh dikoreksi per baris.
import { useMemo, useState } from 'react';
import { Alert, Badge, Box, Button, Divider, Drawer, Group, Modal, NumberInput, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, Tooltip } from '@mantine/core';
import { IconAdjustments, IconInfoCircle } from '@tabler/icons-react';
import { useSaveWalletBudget, useWalletBudget } from '@/data/hooks';
import { draftBudget, evenSplit, pctText } from '@/data/walletBudget';
import { formatDate, rupiahPlain } from '@/data/format';
import { Surface } from '@/components/ui';
import { TYPE_META, moneyProps, rpShort } from './walletBits';

const UNALLOCATED = '#D0D5DD';
const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));

function Figure({ label, value, sub, color, dot }) {
  return (
    <Box>
      <Group spacing={6} noWrap>
        {dot && <Box sx={{ width: 10, height: 10, borderRadius: 3, background: dot, flexShrink: 0 }} />}
        <Text size="xs" color="dimmed">
          {label}
        </Text>
      </Group>
      <Tooltip label={rupiahPlain(value)} withArrow openDelay={200}>
        <Text weight={700} sx={{ color, overflowWrap: 'anywhere' }}>
          {rpShort(value)}
        </Text>
      </Tooltip>
      {sub && (
        <Text size="xs" color="dimmed">
          {sub}
        </Text>
      )}
    </Box>
  );
}

// Satu batang: bagian IW, CW, GW, dan yang belum dibagi.
function SplitBar({ parts, total }) {
  const base = Math.max(total, parts.reduce((s, p) => s + Math.max(0, p.value), 0), 1);
  return (
    <Box sx={{ display: 'flex', height: 16, borderRadius: 8, overflow: 'hidden', background: '#F1F3F5' }} role="img" aria-label={parts.map((p) => `${p.label} ${rupiahPlain(p.value)}`).join(', ')}>
      {parts
        .filter((p) => p.value > 0)
        .map((p) => (
          <Tooltip key={p.label} label={`${p.label}: ${rupiahPlain(p.value)} (${Math.round((p.value / base) * 100)}%)`} withArrow>
            <Box sx={{ width: `${(p.value / base) * 100}%`, minWidth: 4, background: p.color }} />
          </Tooltip>
        ))}
    </Box>
  );
}

// ---------- Panel Setel anggaran ----------
function startInput(b, year) {
  const plan = b.planned && b.planned.year === year ? b.planned : null;
  const now = year === b.year;
  const src = plan || b;
  return {
    year,
    total: src.total || '',
    iwPerPerson: src.iwPerPerson ?? '',
    headcount: src.headcount || b.form.headcountAuto,
    cwMode: src.cwMode || 'PCT',
    cwPct: src.cwPct ?? 50,
    cwAmount: src.cwMode === 'AMOUNT' ? src.cw ?? '' : '',
    cwWalletId: src.cwWalletId || b.form.cwWallets[0]?.id || null,
    // Tahun berjalan: mulai dari jatah yang sudah ada. Rencana baru: bagi rata.
    gw: plan ? Object.fromEntries((plan.gw || []).map((g) => [g.key, g.amount])) : now ? Object.fromEntries(b.form.recipients.map((r) => [r.key, r.allocated])) : {},
    even: !plan && !now,
  };
}

function CalcRow({ label, value, hint, strong, color }) {
  return (
    <Group position="apart" noWrap align="flex-start" spacing="sm">
      <Box>
        <Text size="sm" weight={strong ? 700 : 400}>
          {label}
        </Text>
        {hint && (
          <Text size="xs" color="dimmed">
            {hint}
          </Text>
        )}
      </Box>
      <Text size="sm" weight={strong ? 700 : 600} sx={{ color, whiteSpace: 'nowrap' }}>
        {value}
      </Text>
    </Group>
  );
}

function BudgetDrawer({ budget, scope, onClose }) {
  const save = useSaveWalletBudget();
  const ctx = budget.form;
  const [input, setInput] = useState(() => startInput(budget, budget.year));
  const [confirm, setConfirm] = useState(false);
  const set = (patch) => setInput((x) => ({ ...x, ...patch }));
  const d = useMemo(() => {
    // Selama belum dikoreksi, jatah Group Wallet mengikuti hasil bagi rata.
    const share = draftBudget(ctx, { ...input, gw: {} }).gw;
    const gw = input.even ? Object.fromEntries(ctx.recipients.map((r) => [r.key, evenSplit(share, ctx.recipients.length)])) : input.gw;
    return { ...draftBudget(ctx, { ...input, gw }), gwInput: gw };
  }, [ctx, input]);
  const now = d.now;
  const perDelta = now ? d.per - budget.iwPerPerson : 0;
  const created = d.rows.filter((r) => !r.walletId && r.amount > 0).length + (!d.cwWallet && d.cw > 0 ? 1 : 0);
  const submit = () => save.mutate({ scope, input: { ...input, gw: d.gwInput } }, { onSuccess: onClose, onSettled: () => setConfirm(false) });
  return (
    <Drawer opened onClose={onClose} position="right" size={1040} padding="lg" title={<Text weight={700}>Setel anggaran pembelajaran</Text>}>
      <ScrollArea sx={{ height: 'calc(100vh - 150px)' }} offsetScrollbars>
        <SimpleGrid cols={2} spacing="xl" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
          <Stack spacing="md">
            <Box>
              <Text size="sm" weight={500} mb={6}>
                Tahun anggaran
              </Text>
              <SegmentedControl
                fullWidth
                value={String(input.year)}
                onChange={(v) => setInput(startInput(budget, Number(v)))}
                data={[
                  { value: String(budget.year), label: `${budget.year} · berlaku langsung` },
                  { value: String(budget.year + 1), label: `${budget.year + 1} · berlaku 1 Januari` },
                ]}
              />
              <Text size="xs" color="dimmed" mt={4}>
                {now
                  ? 'Mengubah anggaran tahun berjalan. Selisih jatah langsung ditambahkan atau dikurangi dari saldo wallet.'
                  : `Disimpan sebagai rencana. Pada 1 Januari ${budget.year + 1}, sisa saldo ${budget.year} ditutup (kecuali yang ditahan untuk kelas terbit), lalu saldo diisi sesuai rencana ini.`}
              </Text>
            </Box>
            <NumberInput label="Total anggaran pembelajaran" withAsterisk placeholder="Cth. Rp 1.000.000.000.000" {...moneyProps} value={num(input.total)} onChange={(v) => set({ total: v ?? '' })} />
            <NumberInput label="Individual Wallet per orang" withAsterisk placeholder="Cth. Rp 2.500.000" description="Saldo yang diterima setiap pegawai." {...moneyProps} value={num(input.iwPerPerson)} onChange={(v) => set({ iwPerPerson: v ?? '' })} />
            <Box>
              <NumberInput
                label="Jumlah pegawai"
                withAsterisk
                min={1}
                hideControls
                description={`Data pegawai aktif saat ini: ${ctx.headcountAuto.toLocaleString('id-ID')} orang (data contoh prototype). Bisa dikoreksi.`}
                value={num(input.headcount)}
                onChange={(v) => set({ headcount: v ?? '' })}
              />
              {Number(input.headcount) !== ctx.headcountAuto && (
                <Button size="xs" variant="subtle" compact mt={4} onClick={() => set({ headcount: ctx.headcountAuto })}>
                  Pakai data pegawai aktif
                </Button>
              )}
            </Box>
            <Box>
              <Text size="sm" weight={500}>
                Bagian Corporate Wallet{' '}
                <Text component="span" color="red">
                  *
                </Text>
              </Text>
              <Text size="xs" color="dimmed" mb={6}>
                Dari sisa anggaran setelah Individual Wallet ({rupiahPlain(d.rest)}). Isi dalam persen atau nominal rupiah.
              </Text>
              <SegmentedControl
                fullWidth
                size="xs"
                mb={8}
                value={input.cwMode}
                // Saat berganti cara, nilai yang sedang berlaku dibawa ke isian yang baru.
                onChange={(m) => set(m === 'AMOUNT' ? { cwMode: m, cwAmount: d.cw } : { cwMode: m, cwPct: d.pct })}
                data={[
                  { value: 'PCT', label: 'Persentase (%)' },
                  { value: 'AMOUNT', label: 'Nominal (Rp)' },
                ]}
              />
              {input.cwMode === 'AMOUNT' ? (
                <NumberInput aria-label="Bagian Corporate Wallet (Rp)" placeholder="Cth. Rp 500.000.000" {...moneyProps} value={num(input.cwAmount)} onChange={(v) => set({ cwAmount: v ?? '' })} />
              ) : (
                <NumberInput aria-label="Bagian Corporate Wallet (%)" placeholder="Cth. 50" min={0} max={100} precision={1} removeTrailingZeros hideControls rightSection={<Text size="sm" color="dimmed">%</Text>} value={num(input.cwPct)} onChange={(v) => set({ cwPct: v ?? '' })} />
              )}
              <Text size="xs" color="dimmed" mt={4}>
                {input.cwMode === 'AMOUNT' && Number(input.cwAmount) > d.rest
                  ? `Melebihi sisa anggaran ${rupiahPlain(d.rest)}. Kurangi nominalnya.`
                  : input.cwMode === 'AMOUNT'
                  ? `Setara ${pctText(d.pct)}% dari sisa anggaran. Group Wallet mendapat sisanya: ${rupiahPlain(d.gw)}.`
                  : `Corporate Wallet ${rupiahPlain(d.cw)}. Group Wallet mendapat sisanya: ${pctText(100 - d.pct)}% (${rupiahPlain(d.gw)}).`}
              </Text>
            </Box>
            {ctx.cwWallets.length > 1 && <Select label="Corporate Wallet penerima" data={ctx.cwWallets.map((w) => ({ value: w.id, label: w.name }))} value={input.cwWalletId} onChange={(v) => set({ cwWalletId: v })} withinPortal />}
            {!ctx.cwWallets.length && (
              <Text size="xs" color="dimmed">
                Belum ada Corporate Wallet aktif. Wallet "Corporate Wallet {input.year}" dibuat otomatis.
              </Text>
            )}
          </Stack>
          <Stack spacing="md">
            <Surface p="md">
              <Text weight={700} mb="xs">
                Hasil hitungan
              </Text>
              <Stack spacing={8}>
                <CalcRow label="Total anggaran" value={rupiahPlain(d.total)} strong />
                <CalcRow label="Individual Wallet" hint={`${rupiahPlain(d.per)} × ${d.head.toLocaleString('id-ID')} orang`} value={`− ${rupiahPlain(d.iw)}`} color={TYPE_META.IW.color} />
                <Divider />
                <CalcRow label="Sisa untuk Corporate dan Group Wallet" value={rupiahPlain(d.rest)} strong />
                <CalcRow label={`Corporate Wallet (${pctText(d.pct)}%)`} hint={now && d.cwBefore !== d.cw ? `Sekarang ${rupiahPlain(d.cwBefore)}` : null} value={rupiahPlain(d.cw)} color={TYPE_META.CW.color} />
                <CalcRow label={`Group Wallet (${pctText(100 - d.pct)}%)`} hint={`Dibagikan ${rupiahPlain(d.gwSum)} ke ${d.rows.filter((r) => r.amount > 0).length} wallet${d.gwLeft >= d.rows.length ? `, ${rupiahPlain(d.gwLeft)} belum dibagikan` : ''}`} value={rupiahPlain(d.gw)} color={TYPE_META.GW.color} />
                {d.iwExtra + d.gwOther > 0 && <CalcRow label="Penyesuaian yang sudah berjalan" hint="Tambahan saldo pegawai dan Group Wallet nonaktif tahun ini" value={`− ${rupiahPlain(d.iwExtra + d.gwOther)}`} />}
                <Divider />
                <CalcRow
                  label="Belum dibagi"
                  hint={`Anggaran ${input.year} yang belum masuk ke wallet mana pun, bukan sisa tahun lalu.${d.gwLeft >= d.rows.length ? ` ${rupiahPlain(d.gwLeft)} di antaranya bagian Group Wallet yang belum dibagikan: klik Bagi rata atau isi jatah per baris.` : d.gwLeft > 0 ? ` ${rupiahPlain(d.gwLeft)} di antaranya sisa pembulatan bagi rata.` : ' Bisa dibagikan nanti lewat Ubah saldo.'}`}
                  value={rupiahPlain(d.unallocated)} strong color={d.unallocated < 0 ? '#B42318' : undefined} />
              </Stack>
            </Surface>
            <Surface p={0}>
              <Group position="apart" p="md" pb="xs">
                <Box>
                  <Text weight={700}>Pembagian Group Wallet</Text>
                  <Text size="xs" color="dimmed">
                    Satu wallet per group dan per anak perusahaan. Dibagi rata, lalu boleh dikoreksi per baris.
                  </Text>
                </Box>
                <Button size="xs" variant="light" disabled={input.even} onClick={() => set({ even: true })}>
                  Bagi rata
                </Button>
              </Group>
              {/* Tabel mengikuti lebar panel, tidak melebar mengikuti isi terpanjang. */}
              <ScrollArea styles={{ viewport: { '& > div': { display: 'block !important' } } }}>
                <Table verticalSpacing={6} horizontalSpacing={10} fontSize="sm" sx={{ minWidth: 440, '& tbody tr td:first-of-type:not(#x)': { minWidth: '150px !important' } }}>
                  <thead>
                    <tr>
                      <th>Penerima</th>
                      {now && <th style={{ textAlign: 'right' }}>Sekarang</th>}
                      <th style={{ width: 172, minWidth: 172 }}>Jatah {input.year}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.rows.map((r) => (
                      <tr key={r.key}>
                        <td>
                          <Text size="sm" weight={600}>
                            {r.label}
                          </Text>
                          {r.walletId ? (
                            r.kind !== 'EXTRA' && (
                              <Text size="xs" color="dimmed">
                                {r.walletName}
                              </Text>
                            )
                          ) : (
                            <Badge size="xs" color={r.amount > 0 ? 'blue' : 'gray'} variant="light" sx={{ textTransform: 'none' }}>
                              {r.amount > 0 ? 'Wallet dibuat otomatis' : 'Belum punya wallet'}
                            </Badge>
                          )}
                        </td>
                        {now && <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{rupiahPlain(r.before)}</td>}
                        <td>
                          <NumberInput size="xs" aria-label={`Jatah ${r.label}`} {...moneyProps} value={r.amount} onChange={(v) => set({ even: false, gw: { ...d.gwInput, [r.key]: v ?? 0 } })} error={r.error} sx={{ minWidth: 148 }} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </ScrollArea>
              <Text size="xs" p="md" pt="xs" color={d.gwLeft < 0 ? 'red' : 'dimmed'}>
                {d.gwLeft < 0
                  ? `Pembagian lebih ${rupiahPlain(-d.gwLeft)} dari bagian Group Wallet. Kurangi salah satu baris.`
                  : d.gwLeft > 0
                    ? `Dibagikan ${rupiahPlain(d.gwSum)} dari ${rupiahPlain(d.gw)}. Sisa ${rupiahPlain(d.gwLeft)} masuk "belum dibagi".`
                    : `Seluruh bagian Group Wallet ${rupiahPlain(d.gw)} sudah dibagikan.`}
              </Text>
            </Surface>
          </Stack>
        </SimpleGrid>
      </ScrollArea>
      {d.errors.length > 0 && (
        <Text size="sm" color="red" mt="sm" role="alert">
          {d.errors[0]}
        </Text>
      )}
      <Group position="right" mt="md">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button disabled={d.errors.length > 0} onClick={() => setConfirm(true)}>
          {now ? `Terapkan anggaran ${input.year}` : `Simpan rencana ${input.year}`}
        </Button>
      </Group>
      <Modal opened={confirm} onClose={() => setConfirm(false)} centered radius="md" title={<Text weight={700}>{now ? `Terapkan anggaran ${input.year}?` : `Simpan rencana anggaran ${input.year}?`}</Text>}>
        <Stack spacing={6}>
          <CalcRow label="Total anggaran" value={rupiahPlain(d.total)} strong />
          <CalcRow label="Individual Wallet" hint={`${rupiahPlain(d.per)} × ${d.head.toLocaleString('id-ID')} orang`} value={rupiahPlain(d.iw)} />
          <CalcRow label="Corporate Wallet" value={rupiahPlain(d.cw)} />
          <CalcRow label="Group Wallet" hint={`${d.rows.filter((r) => r.amount > 0).length} wallet`} value={rupiahPlain(d.gwSum)} />
          <CalcRow label="Belum dibagi" value={rupiahPlain(d.unallocated)} />
        </Stack>
        <Text size="sm" mt="md">
          {now
            ? `Saldo wallet langsung berubah sesuai selisih jatahnya.${perDelta ? ` Saldo setiap pegawai ${perDelta > 0 ? 'bertambah' : 'berkurang'} ${rupiahPlain(Math.abs(perDelta))}.` : ''}`
            : `Rencana berlaku 1 Januari ${input.year} dan masih bisa diubah sampai saat itu.`}
          {created > 0 ? ` ${created} wallet baru dibuat otomatis.` : ''} Perubahan ini tercatat di Log audit.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)}>
            Batal
          </Button>
          <Button loading={save.isLoading} onClick={submit}>
            {now ? 'Terapkan anggaran' : 'Simpan rencana'}
          </Button>
        </Group>
      </Modal>
    </Drawer>
  );
}

// ---------- Kartu ringkasan ----------
export default function BudgetCard({ scope }) {
  const { data: b } = useWalletBudget();
  const [open, setOpen] = useState(false);
  if (!b) return null;
  const parts = [
    { label: TYPE_META.IW.label, value: b.alloc.iw, color: TYPE_META.IW.color },
    { label: TYPE_META.CW.label, value: b.alloc.cw, color: TYPE_META.CW.color },
    { label: TYPE_META.GW.label, value: b.alloc.gw, color: TYPE_META.GW.color },
    ...(b.scoped ? [] : [{ label: 'Belum dibagi', value: Math.max(0, b.unallocated), color: UNALLOCATED }]),
  ];
  return (
    <Surface mb="lg">
      <Group position="apart" align="flex-start">
        <Box>
          <Text size="xs" weight={700} sx={{ letterSpacing: 0.6, textTransform: 'uppercase', color: '#475467' }}>
            {b.scoped ? `Jatah anggaran entitas Anda ${b.year}` : `Anggaran pembelajaran ${b.year}`}
          </Text>
          <Tooltip label={rupiahPlain(b.total)} withArrow openDelay={200}>
            <Text sx={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2, overflowWrap: 'anywhere', '@media (max-width: 1280px)': { fontSize: 24 } }} mt={6}>
              {rupiahPlain(b.total)}
            </Text>
          </Tooltip>
          <Text size="xs" color="dimmed" mt={2}>
            {b.scoped
              ? 'Jatah dibagikan Admin Corpu Pusat dari anggaran tahunan.'
              : b.setAt
                ? `Disetel ${formatDate(b.setAt)} · ${b.setBy} · ${b.cwMode === 'AMOUNT' ? `Corporate ${rupiahPlain(b.cw)}, Group sisanya` : `Corporate ${pctText(b.cwPct)}% / Group ${pctText(100 - b.cwPct)}%`} dari sisa setelah Individual Wallet`
                : 'Anggaran tahun ini belum disetel.'}
          </Text>
        </Box>
        {b.canEdit && (
          <Button leftIcon={<IconAdjustments size={16} />} onClick={() => setOpen(true)}>
            Setel anggaran
          </Button>
        )}
      </Group>
      <Box mt="md">
        <SplitBar parts={parts} total={b.total} />
      </Box>
      <SimpleGrid cols={b.scoped ? 3 : 4} spacing="md" mt="sm" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
        <Figure label={TYPE_META.IW.label} value={b.alloc.iw} dot={TYPE_META.IW.color} sub={`${rpShort(b.iwPerPerson)} × ${b.headcount.toLocaleString('id-ID')} orang`} />
        <Figure label={TYPE_META.CW.label} value={b.alloc.cw} dot={TYPE_META.CW.color} sub={b.scoped && !b.alloc.cw ? 'Dikelola Corpu Pusat' : null} />
        <Figure label={TYPE_META.GW.label} value={b.alloc.gw} dot={TYPE_META.GW.color} sub={`${b.gwCount} wallet aktif`} />
        {!b.scoped && <Figure label="Belum dibagi" value={b.unallocated} dot={UNALLOCATED} color={b.unallocated < 0 ? '#B42318' : undefined} sub={b.unallocated < 0 ? 'Melebihi total anggaran' : `Anggaran ${b.year} yang belum masuk ke wallet`} />}
      </SimpleGrid>
      <Divider my="md" />
      <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
        <Figure label="Terpakai tahun ini" value={b.used.total} color="#B42318" sub={`IW ${rpShort(b.used.iw)} · CW ${rpShort(b.used.cw)} · GW ${rpShort(b.used.gw)}`} />
        <Figure label="Ditahan" value={b.held} color="#B26A00" sub="Menunggu persetujuan pembayaran kelas" />
        <Figure label="Sisa anggaran" value={b.remaining} color="#0E7C66" sub={b.total > 0 ? `${Math.round(((b.used.total + b.held) / b.total) * 100)}% sudah terserap` : null} />
      </SimpleGrid>
      {b.source === 'COPIED' && (
        <Alert color="yellow" radius="md" mt="md" variant="light" icon={<IconInfoCircle size={18} />}>
          Anggaran {b.year} memakai setelan tahun lalu karena belum ada rencana yang disimpan. Periksa dan setel ulang bila perlu.
        </Alert>
      )}
      {b.planned && (
        <Alert color="blue" radius="md" mt="md" variant="light" icon={<IconInfoCircle size={18} />}>
          Rencana anggaran {b.planned.year} sudah disimpan: total {rupiahPlain(b.planned.total)}, Individual Wallet {rupiahPlain(b.planned.iwPerPerson)} per orang. Berlaku 1 Januari {b.planned.year}.
        </Alert>
      )}
      {open && <BudgetDrawer budget={b} scope={scope} onClose={() => setOpen(false)} />}
    </Surface>
  );
}
