// Anggaran pembelajaran tahunan (catatan user 2026-12-07): kartu ringkasan di
// atas Manajemen Wallet dan panel "Setel anggaran" untuk Admin Corpu Pusat.
// Individual Wallet dihitung dulu, sisanya dibagi ke Corporate dan Group
// Wallet; bagian Group Wallet dibagi rata lalu boleh dikoreksi per baris.
// Admin Corpu Entitas melihat ringkasan entitasnya sendiri (EntitySummary). Group
// Wallet = grup di PT Pelabuhan Indonesia; rincian saldo anak perusahaan ada di
// EntityBudgetCard (2026-12-15).
import { useMemo, useState } from 'react';
import { Badge, Box, Button, Divider, Drawer, Group, Modal, NumberInput, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, Tooltip } from '@mantine/core';
import { IconAdjustments } from '@tabler/icons-react';
import { useBookClosing, useSaveWalletBudget, useWalletBudget } from '@/data/hooks';
import { draftBudget, evenSplit, pctText } from '@/data/walletBudget';
import { formatDate, rupiahPlain } from '@/data/format';
import { entityName } from '@/data/rules';
import { Surface } from '@/components/ui';
import { TYPE_META, moneyProps, rpShort } from './walletBits';
import IwRecipientPicker from './IwRecipientPicker';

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
// Anggaran selalu untuk tahun berjalan (catatan user 2026-12-15): disetel setelah SK
// anggaran turun, biasanya Februari sampai Maret, jadi tidak ada pilihan tahun.
function startInput(b) {
  return {
    total: b.total || '',
    iwPerPerson: b.exists ? b.iwPerPerson : '',
    iwRecipients: b.form.iwRecipients,
    cwMode: b.cwMode || 'PCT',
    cwPct: b.cwPct ?? 50,
    cwAmount: b.cwMode === 'AMOUNT' ? b.cw ?? '' : '',
    cwWalletId: b.cwWalletId || b.form.cwWallets[0]?.id || null,
    // Sudah disetel: mulai dari jatah yang ada. Belum disetel: bagi rata dulu.
    gw: Object.fromEntries(b.form.recipients.map((r) => [r.key, r.allocated])),
    even: !b.exists,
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
  const [input, setInput] = useState(() => startInput(budget));
  const [confirm, setConfirm] = useState(false);
  const set = (patch) => setInput((x) => ({ ...x, ...patch }));
  const d = useMemo(() => {
    // Selama belum dikoreksi, jatah Group Wallet mengikuti hasil bagi rata.
    const share = draftBudget(ctx, { ...input, gw: {} }).gw;
    const gw = input.even ? Object.fromEntries(ctx.recipients.map((r) => [r.key, evenSplit(share, ctx.recipients.length)])) : input.gw;
    return { ...draftBudget(ctx, { ...input, gw }), gwInput: gw };
  }, [ctx, input]);
  const perDelta = budget.exists ? d.per - budget.iwPerPerson : 0;
  const created = d.rows.filter((r) => !r.walletId && r.amount > 0).length + (!d.cwWallet && d.cw > 0 ? 1 : 0);
  const submit = () => save.mutate({ scope, input: { ...input, gw: d.gwInput } }, { onSuccess: onClose, onSettled: () => setConfirm(false) });
  return (
    <Drawer opened onClose={onClose} position="right" size={1040} padding="lg" title={<Text weight={700}>Setel anggaran pembelajaran</Text>}>
      <ScrollArea sx={{ height: 'calc(100vh - 150px)' }} offsetScrollbars>
        <SimpleGrid cols={2} spacing="xl" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
          <Stack spacing="md">
            <Box>
              <Text size="sm" weight={500}>
                Tahun anggaran {budget.year}
              </Text>
              <Text size="xs" color="dimmed">
                Anggaran selalu untuk tahun berjalan dan langsung berlaku: selisih jatah ditambahkan atau dikurangi dari saldo wallet. Disetel setelah SK anggaran pembelajaran turun, biasanya Februari sampai Maret.
              </Text>
            </Box>
            <NumberInput label="Total anggaran pembelajaran" withAsterisk placeholder="Cth. Rp 1.000.000.000.000" {...moneyProps} value={num(input.total)} onChange={(v) => set({ total: v ?? '' })} />
            <NumberInput label="Individual Wallet per orang" withAsterisk placeholder="Cth. Rp 2.500.000" description="Saldo yang diterima setiap pegawai penerima." {...moneyProps} value={num(input.iwPerPerson)} onChange={(v) => set({ iwPerPerson: v ?? '' })} />
            <IwRecipientPicker staff={ctx.staff} value={input.iwRecipients} onChange={(iwRecipients) => set({ iwRecipients })} />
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
                Belum ada Corporate Wallet aktif. Corporate Wallet dibuat otomatis.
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
                <CalcRow label={`Corporate Wallet (${pctText(d.pct)}%)`} hint={d.cwBefore !== d.cw ? `Sekarang ${rupiahPlain(d.cwBefore)}` : null} value={rupiahPlain(d.cw)} color={TYPE_META.CW.color} />
                <CalcRow label={`Group Wallet (${pctText(100 - d.pct)}%)`} hint={`Dibagikan ${rupiahPlain(d.gwSum)} ke ${d.rows.filter((r) => r.amount > 0).length} wallet${d.gwLeft >= d.rows.length ? `, ${rupiahPlain(d.gwLeft)} belum dibagikan` : ''}`} value={rupiahPlain(d.gw)} color={TYPE_META.GW.color} />
                {d.iwExtra + d.gwOther > 0 && <CalcRow label="Penyesuaian yang sudah berjalan" hint="Tambahan saldo pegawai dan Group Wallet nonaktif tahun ini" value={`− ${rupiahPlain(d.iwExtra + d.gwOther)}`} />}
                <Divider />
                <CalcRow
                  label="Belum dibagi"
                  hint={`Anggaran ${budget.year} yang belum masuk ke wallet mana pun, bukan sisa tahun lalu.${d.gwLeft >= d.rows.length ? ` ${rupiahPlain(d.gwLeft)} di antaranya bagian Group Wallet yang belum dibagikan: klik Bagi rata atau isi jatah per baris.` : d.gwLeft > 0 ? ` ${rupiahPlain(d.gwLeft)} di antaranya sisa pembulatan bagi rata.` : ' Bisa dibagikan nanti lewat Ubah saldo.'}`}
                  value={rupiahPlain(d.unallocated)} strong color={d.unallocated < 0 ? '#B42318' : undefined} />
              </Stack>
            </Surface>
            <Surface p={0}>
              <Group position="apart" p="md" pb="xs">
                <Box>
                  <Text weight={700}>Pembagian Group Wallet</Text>
                  <Text size="xs" color="dimmed">
                    Satu wallet per Group di Kantor Pusat PT Pelabuhan Indonesia (daftar Group: data contoh prototype). Dibagi rata, lalu boleh dikoreksi per baris. Anak perusahaan memakai Entitas Wallet dengan anggarannya sendiri.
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
                      <th style={{ textAlign: 'right' }}>Sekarang</th>
                      <th style={{ width: 172, minWidth: 172 }}>Jatah {budget.year}</th>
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
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{rupiahPlain(r.before)}</td>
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
          Terapkan anggaran {budget.year}
        </Button>
      </Group>
      <Modal opened={confirm} onClose={() => setConfirm(false)} centered radius="md" title={<Text weight={700}>Terapkan anggaran {budget.year}?</Text>}>
        <Stack spacing={6}>
          <CalcRow label="Total anggaran" value={rupiahPlain(d.total)} strong />
          <CalcRow label="Individual Wallet" hint={`${rupiahPlain(d.per)} × ${d.head.toLocaleString('id-ID')} orang`} value={rupiahPlain(d.iw)} />
          <CalcRow label="Corporate Wallet" value={rupiahPlain(d.cw)} />
          <CalcRow label="Group Wallet" hint={`${d.rows.filter((r) => r.amount > 0).length} wallet`} value={rupiahPlain(d.gwSum)} />
          <CalcRow label="Belum dibagi" value={rupiahPlain(d.unallocated)} />
        </Stack>
        <Text size="sm" mt="md">
          {`Saldo wallet langsung berubah sesuai selisih jatahnya.${perDelta ? ` Saldo setiap penerima ${perDelta > 0 ? 'bertambah' : 'berkurang'} ${rupiahPlain(Math.abs(perDelta))}.` : ''}${d.joined.length ? ` ${d.joined.length} pegawai yang baru dipilih menerima saldo Individual Wallet.` : ''}${d.left.length ? ` Sisa saldo ${d.left.length} pegawai yang tidak lagi dipilih ditarik.` : ''}`}
          {created > 0 ? ` ${created} wallet baru dibuat otomatis.` : ''} Perubahan ini tercatat di Log audit.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)}>
            Batal
          </Button>
          <Button loading={save.isLoading} onClick={submit}>
            Terapkan anggaran
          </Button>
        </Group>
      </Modal>
    </Drawer>
  );
}

// ---------- Kartu ringkasan ----------
// Ringkasan untuk Admin Corpu Entitas (catatan user 2026-12-16): jatah Individual
// Wallet pegawainya (dari anggaran Pusat) dan saldo Entitas Wallet entitasnya serta
// turunannya. Entitas Wallet tidak dibatasi, jadi tidak ada bagian "Belum dibagi".
function EntitySummary({ b, scope, onOpen }) {
  const sum = (key) => b.entities.reduce((s, r) => s + r[key], 0);
  const ew = sum('incoming') - sum('outgoing');
  const total = b.alloc.iw + ew;
  const used = b.used.iw + sum('used');
  const held = sum('held');
  const own = b.entities.find((r) => r.entityId === scope.entityId);
  const walletCount = sum('walletCount');
  const iwExtra = b.alloc.iw - b.iwPerPerson * b.headcount;
  return (
    <Surface mb="lg">
      <Group position="apart" align="flex-start">
        <Box>
          <Text size="xs" weight={700} sx={{ letterSpacing: 0.6, textTransform: 'uppercase', color: '#475467' }}>
            Dana pembelajaran {entityName(scope.entityId)} {b.year}
          </Text>
          <Tooltip label={rupiahPlain(total)} withArrow openDelay={200}>
            <Text sx={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2, overflowWrap: 'anywhere', '@media (max-width: 1280px)': { fontSize: 24 } }} mt={6}>
              {rupiahPlain(total)}
            </Text>
          </Tooltip>
          <Text size="xs" color="dimmed" mt={2}>
            Individual Wallet diisi dari anggaran Pusat · Entitas Wallet diisi Admin Corpu entitas, tanpa batas anggaran
          </Text>
        </Box>
        {own && (
          <Button leftIcon={<IconAdjustments size={16} />} onClick={() => onOpen(own)}>
            Ubah saldo
          </Button>
        )}
      </Group>
      <Box mt="md">
        <SplitBar
          parts={[
            { label: TYPE_META.IW.label, value: b.alloc.iw, color: TYPE_META.IW.color },
            { label: TYPE_META.EW.label, value: ew, color: TYPE_META.EW.color },
          ]}
          total={total}
        />
      </Box>
      <SimpleGrid cols={2} spacing="md" mt="sm">
        <Figure label={TYPE_META.IW.label} value={b.alloc.iw} dot={TYPE_META.IW.color} sub={`${rpShort(b.iwPerPerson)} × ${b.headcount.toLocaleString('id-ID')} orang${iwExtra ? ` ${iwExtra > 0 ? '+' : '−'} ${rpShort(Math.abs(iwExtra))} top up dan koreksi` : ''}`} />
        <Figure label={TYPE_META.EW.label} value={ew} dot={TYPE_META.EW.color} sub={`${walletCount} wallet aktif${b.entities.length > 1 ? ' · entitas Anda dan turunannya' : ''} · masuk ${rpShort(sum('incoming'))}, keluar ${rpShort(sum('outgoing'))}`} />
      </SimpleGrid>
      <Divider my="md" />
      <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
        <Figure label="Terpakai tahun ini" value={used} color="#B42318" sub={`IW ${rpShort(b.used.iw)} · EW ${rpShort(sum('used'))}`} />
        <Figure label="Ditahan" value={held} color="#B26A00" sub="Menunggu persetujuan pembayaran kelas" />
        <Figure label="Sisa saldo" value={total - used - held} color="#0E7C66" sub={total > 0 ? `${Math.round(((used + held) / total) * 100)}% sudah terserap` : null} />
      </SimpleGrid>
    </Surface>
  );
}

export default function BudgetCard({ scope, onOpen }) {
  const { data: b } = useWalletBudget();
  const [open, setOpen] = useState(false);
  const closing = useBookClosing().data?.now;
  const shut = ['IW', 'CW', 'GW'].some((k) => closing?.[k].closed);
  if (!b) return null;
  if (b.scoped) return <EntitySummary b={b} scope={scope} onOpen={onOpen} />;
  const parts = [
    { label: TYPE_META.IW.label, value: b.alloc.iw, color: TYPE_META.IW.color },
    { label: TYPE_META.CW.label, value: b.alloc.cw, color: TYPE_META.CW.color },
    { label: TYPE_META.GW.label, value: b.alloc.gw, color: TYPE_META.GW.color },
    { label: 'Belum dibagi', value: Math.max(0, b.unallocated), color: UNALLOCATED },
  ];
  return (
    <Surface mb="lg">
      <Group position="apart" align="flex-start">
        <Box>
          <Text size="xs" weight={700} sx={{ letterSpacing: 0.6, textTransform: 'uppercase', color: '#475467' }}>
            Anggaran pembelajaran {b.year}
          </Text>
          <Tooltip label={rupiahPlain(b.total)} withArrow openDelay={200}>
            <Text sx={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2, overflowWrap: 'anywhere', '@media (max-width: 1280px)': { fontSize: 24 } }} mt={6}>
              {rupiahPlain(b.total)}
            </Text>
          </Tooltip>
          <Text size="xs" color="dimmed" mt={2}>
            {b.setAt
              ? `Disetel ${formatDate(b.setAt)} · ${b.setBy} · ${b.cwMode === 'AMOUNT' ? `Corporate ${rupiahPlain(b.cw)}, Group sisanya` : `Corporate ${pctText(b.cwPct)}% / Group ${pctText(100 - b.cwPct)}%`} dari sisa setelah Individual Wallet`
              : 'Anggaran tahun ini belum disetel.'}
          </Text>
        </Box>
        {b.canEdit && (
          <Button leftIcon={<IconAdjustments size={16} />} disabled={shut} onClick={() => setOpen(true)}>
            Setel anggaran
          </Button>
        )}
      </Group>
      <Box mt="md">
        <SplitBar parts={parts} total={b.total} />
      </Box>
      <SimpleGrid cols={4} spacing="md" mt="sm" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
        <Figure label={TYPE_META.IW.label} value={b.alloc.iw} dot={TYPE_META.IW.color} sub={`${rpShort(b.iwPerPerson)} × ${b.headcount.toLocaleString('id-ID')} orang`} />
        <Figure label={TYPE_META.CW.label} value={b.alloc.cw} dot={TYPE_META.CW.color} />
        <Figure label={TYPE_META.GW.label} value={b.alloc.gw} dot={TYPE_META.GW.color} sub={`${b.gwCount} wallet aktif · Group di Kantor Pusat`} />
        <Figure label="Belum dibagi" value={b.unallocated} dot={UNALLOCATED} color={b.unallocated < 0 ? '#B42318' : undefined} sub={b.unallocated < 0 ? 'Melebihi total anggaran' : `Anggaran ${b.year} yang belum masuk ke wallet`} />
      </SimpleGrid>
      <Divider my="md" />
      <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
        <Figure label="Terpakai tahun ini" value={b.used.total} color="#B42318" sub={`IW ${rpShort(b.used.iw)} · CW ${rpShort(b.used.cw)} · GW ${rpShort(b.used.gw)}`} />
        <Figure label="Ditahan" value={b.held} color="#B26A00" sub="Menunggu persetujuan pembayaran kelas" />
        <Figure label="Sisa anggaran" value={b.remaining} color="#0E7C66" sub={b.total > 0 ? `${Math.round(((b.used.total + b.held) / b.total) * 100)}% sudah terserap` : null} />
      </SimpleGrid>
      {open && <BudgetDrawer budget={b} scope={scope} onClose={() => setOpen(false)} />}
    </Surface>
  );
}
