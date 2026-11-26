// Tab Role Management: Master Role (tambah/ubah/lihat akses), Review Request
// Role (Atasan lalu Superadmin), dan Log Request Role. Acuan: RoleManagement
// dan RoleAccessView di tms-frontend.
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert, Badge, Box, Button, Checkbox, Drawer, Group, Modal, ScrollArea, Select, Stack, Table, Text, TextInput, Textarea } from '@mantine/core';
import { IconEye, IconInfoCircle, IconPencil, IconPlus, IconSearch } from '@tabler/icons-react';
import { useDecideRoleRequest, useSaveMasterRole, useScope } from '@/data/hooks';
import { ACTIONS, FEATURES, MENU_GROUPS, ROLES, STEP_LABEL, defaultAccess, featureActions, masterRoleProblems, roleName, roleType } from '@/data/accessApi';
import { ENTITIES } from '@/data/seed';
import { formatDateTime } from '@/data/format';
import { EmptyState, Surface } from '@/components/ui';
import { SectionTitle, StatusPill, SubTabs, UserCell } from './shared';

const ENTITY_PICK = ENTITIES.filter((e) => e.id !== 'e0').map((e) => ({ value: e.id, label: e.name }));

// ---------- Form Master Role ----------
function RoleForm({ role, mode, roles, onClose }) {
  const scope = useScope();
  const save = useSaveMasterRole();
  const [v, setV] = useState(() => role || { type: null, entityId: null, description: '', access: {} });
  const [group, setGroup] = useState(MENU_GROUPS[0]);
  const [show, setShow] = useState(false);
  const view = mode === 'view';
  const t = roleType(v.type);
  const errors = show ? masterRoleProblems({ ...v, entityId: t?.entity === 'HO' ? 'e0' : v.entityId }, roles) : {};
  const preview = t ? roleName(v.type, t.entity === 'HO' ? 'e0' : v.entityId) : '-';

  const setType = (type) => setV((x) => ({ ...x, type, entityId: roleType(type)?.entity === 'PICK' ? x.entityId : null, access: x.id ? x.access : defaultAccess(type) }));
  const toggle = (f, a, on) =>
    setV((x) => {
      const cur = new Set(x.access[f] || []);
      if (on) {
        cur.add(a);
        cur.add('view');
      } else {
        cur.delete(a);
        if (a === 'view') cur.clear();
      }
      const access = { ...x.access };
      if (cur.size) access[f] = ACTIONS.map((y) => y.key).filter((y) => cur.has(y));
      else delete access[f];
      return { ...x, access };
    });
  const groupFeatures = FEATURES.filter((f) => f.group === group);
  const chosen = (g) => FEATURES.filter((f) => f.group === g && v.access[f.key]).length;

  return (
    <Drawer opened onClose={onClose} position="right" size={880} padding="lg" title={<Text weight={700}>{mode === 'add' ? 'Tambah Role' : mode === 'edit' ? 'Ubah Role' : 'Lihat Role'}</Text>}>
      <ScrollArea sx={{ height: 'calc(100vh - 140px)' }} offsetScrollbars>
        <Stack spacing="md">
          <Group grow align="flex-start">
            <Select
              label="Tipe Role"
              withAsterisk
              placeholder="Pilih Tipe Role"
              data={ROLES.map((r) => ({ value: r.key, label: r.label }))}
              value={v.type}
              onChange={setType}
              disabled={view || !!v.id}
              error={errors.type}
              withinPortal
            />
            {t?.entity === 'PICK' ? (
              <Select label="Package Entitas" withAsterisk placeholder="Pilih Package Entitas" data={ENTITY_PICK} value={v.entityId} onChange={(e) => setV((x) => ({ ...x, entityId: e }))} disabled={view || !!v.id} error={errors.entityId} withinPortal />
            ) : (
              <TextInput label="Package Entitas" value={t?.entity === 'HO' ? 'PT Pelabuhan Indonesia (Persero)' : t ? 'Lintas entitas (tanpa package)' : ''} placeholder="Ikut tipe role" disabled />
            )}
          </Group>
          <TextInput label="Nama Role" value={preview} disabled description="Dibuat otomatis dari entitas, tipe role, dan modul." />
          <Textarea label="Deskripsi" withAsterisk placeholder="Masukkan Deskripsi Role (maks. 150 karakter)" autosize minRows={2} maxLength={150} value={v.description} onChange={(e) => setV((x) => ({ ...x, description: e.currentTarget.value }))} disabled={view} error={errors.description} description={`${(v.description || '').length}/150`} />
          <Box>
            <Text size="sm" weight={600} mb={6}>
              List Akses Menu <span style={{ color: '#fa5252' }}>*</span>
            </Text>
            <Box sx={{ display: 'grid', gridTemplateColumns: '220px minmax(0, 1fr)', '@media (max-width: 768px)': { gridTemplateColumns: 'minmax(0, 1fr)' }, gap: 12, border: '1px solid #E4E8EE', borderRadius: 12, padding: 12 }}>
              <Stack spacing={4}>
                <Text size="xs" color="dimmed" weight={700}>
                  MENU
                </Text>
                {MENU_GROUPS.map((g) => (
                  <Button key={g} variant={g === group ? 'light' : 'subtle'} color={g === group ? 'pelindo' : 'gray'} onClick={() => setGroup(g)} styles={{ inner: { justifyContent: 'space-between' } }} rightIcon={chosen(g) ? <Badge size="xs">{chosen(g)}</Badge> : null}>
                    {g}
                  </Button>
                ))}
              </Stack>
              <Table fontSize="sm" verticalSpacing={6}>
                <thead>
                  <tr>
                    <th>Sub Menu</th>
                    {ACTIONS.map((a) => (
                      <th key={a.key} style={{ textAlign: 'center', width: 70 }}>
                        {a.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {groupFeatures.map((f) => (
                    <tr key={f.key}>
                      <td>{f.label}</td>
                      {ACTIONS.map((a) => (
                        <td key={a.key} style={{ textAlign: 'center' }}>
                          {featureActions(f).includes(a.key) ? (
                            <Checkbox checked={(v.access[f.key] || []).includes(a.key)} onChange={(e) => toggle(f.key, a.key, e.currentTarget.checked)} disabled={view} aria-label={`${a.label} ${f.label}`} sx={{ display: 'inline-block' }} />
                          ) : (
                            <Text color="dimmed">—</Text>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Box>
            {errors.access && (
              <Text size="xs" color="red" mt={4}>
                {errors.access}
              </Text>
            )}
            <Text size="xs" color="dimmed" mt={6}>
              Mencentang aksi lain otomatis memberi hak Lihat. Di prototype, hak Lihat menentukan menu yang tampil untuk user dengan role ini.
            </Text>
          </Box>
          {!view && (
            <Group position="right">
              <Button variant="default" onClick={onClose}>
                Batal
              </Button>
              <Button
                loading={save.isLoading}
                onClick={() => {
                  setShow(true);
                  const p = masterRoleProblems({ ...v, entityId: t?.entity === 'HO' ? 'e0' : v.entityId }, roles);
                  if (Object.keys(p).length) return;
                  save.mutate({ scope, role: v }, { onSuccess: onClose });
                }}
              >
                Simpan
              </Button>
            </Group>
          )}
        </Stack>
      </ScrollArea>
    </Drawer>
  );
}

// ---------- Keputusan request role ----------
function DecideModal({ req, approve, onClose }) {
  const scope = useScope();
  const decide = useDecideRoleRequest();
  const [note, setNote] = useState('');
  const [show, setShow] = useState(false);
  const n = note.trim().length;
  const err = show && !approve && (n < 10 || n > 150) ? 'Min. 10 dan maks. 150 karakter' : null;
  return (
    <Modal opened onClose={onClose} centered radius="md" zIndex={300} title={<Text weight={700}>{approve ? 'Approve request role' : 'Reject request role'}</Text>}>
      <Stack spacing="sm">
        <UserCell name={req.user?.name} nipp={req.user?.nipp} email={req.user?.email} sub={req.user?.entityName} />
        <Text size="sm">
          <b>Existing role:</b> {req.existing.join(', ') || '-'}
          <br />
          <b>Requested role:</b> {req.roles.map((r) => r.name).join(', ')}
          <br />
          <b>Approver:</b> {STEP_LABEL[req.currentStep]}
          {req.currentStep === 'ATASAN' ? ' (pegawai belum punya data atasan, Superadmin memutuskan atas namanya)' : ''}
        </Text>
        <Textarea label={approve ? 'Catatan (opsional)' : 'Alasan reject'} withAsterisk={!approve} placeholder="Masukkan alasan (min. 10 dan maks. 150 karakter)" autosize minRows={2} value={note} onChange={(e) => setNote(e.currentTarget.value)} error={err} />
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button
          color={approve ? undefined : 'red'}
          loading={decide.isLoading}
          onClick={() => {
            setShow(true);
            if (!approve && (n < 10 || n > 150)) return;
            decide.mutate({ scope, id: req.id, approve, note }, { onSuccess: onClose });
          }}
        >
          {approve ? 'Approve' : 'Reject'}
        </Button>
      </Group>
    </Modal>
  );
}

function Steps({ r }) {
  return (
    <Stack spacing={2}>
      {r.steps.map((s) => (
        <Text key={s.step} size="xs" color={s.status === 'APPROVED' ? 'teal' : s.status === 'REJECTED' ? 'red' : 'dimmed'}>
          {s.status === 'APPROVED' ? '✓' : s.status === 'REJECTED' ? '✕' : '○'} {STEP_LABEL[s.step]}
          {s.at ? ` · ${formatDateTime(s.at)}` : ''}
        </Text>
      ))}
    </Stack>
  );
}

export default function RoleTab({ data }) {
  const [params] = useSearchParams();
  const [sub, setSub] = useState(['master', 'review', 'log'].includes(params.get('sub')) ? params.get('sub') : 'master');
  const [form, setForm] = useState(null);
  const [decide, setDecide] = useState(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState(null);
  const waiting = data.requests.filter((r) => r.status === 'WAITING');
  const roles = useMemo(() => data.masterRoles.filter((m) => (!q || `${m.name} ${m.description}`.toLowerCase().includes(q.toLowerCase())) && (!type || m.type === type)), [data.masterRoles, q, type]);
  const logs = data.requests.filter((r) => r.status !== 'WAITING');

  return (
    <>
      <SubTabs
        value={sub}
        onChange={setSub}
        items={[
          { value: 'master', label: 'Master Role' },
          { value: 'review', label: 'Review Request Role', badge: waiting.length },
          { value: 'log', label: 'Log Request Role' },
        ]}
      />
      {sub === 'master' && (
        <>
          <SectionTitle
            title="Master Role"
            desc="Role bernama per entitas dengan akses menu masing-masing. User diberi role dari daftar ini."
            right={
              <Button leftIcon={<IconPlus size={16} />} onClick={() => setForm({ mode: 'add' })}>
                Tambah Role
              </Button>
            }
          />
          <Surface p={0}>
            <Group p="md" spacing="sm">
              <TextInput icon={<IconSearch size={16} />} placeholder="Cari disini" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
              <Select placeholder="Tipe Role: Semua" data={ROLES.map((r) => ({ value: r.key, label: r.label }))} value={type} onChange={setType} clearable withinPortal sx={{ width: 220, maxWidth: '100%' }} />
            </Group>
            <ScrollArea>
              <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 860, '& thead tr th': { background: '#F8FAFC' } }}>
                <thead>
                  <tr>
                    <th>Nama role</th>
                    <th>Tipe role</th>
                    <th>Package entitas</th>
                    <th>Deskripsi</th>
                    <th>User</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {roles.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <Text weight={600}>{m.name}</Text>
                        <Text size="xs" color="dimmed">
                          {m.menuCount} sub menu
                        </Text>
                      </td>
                      <td>{m.typeLabel}</td>
                      <td>{m.entityName}</td>
                      <td>
                        <Text size="sm" lineClamp={2}>
                          {m.description}
                        </Text>
                      </td>
                      <td>{m.userCount}</td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <Button size="xs" variant="subtle" leftIcon={<IconEye size={14} />} onClick={() => setForm({ mode: 'view', role: m })}>
                          Lihat
                        </Button>
                        <Button size="xs" variant="subtle" leftIcon={<IconPencil size={14} />} onClick={() => setForm({ mode: 'edit', role: m })}>
                          Ubah
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </ScrollArea>
          </Surface>
        </>
      )}
      {sub === 'review' && (
        <>
          <SectionTitle title="Review Request Role" desc="Permintaan role dari pegawai. Disetujui atasan lebih dulu, lalu Superadmin." />
          <Alert icon={<IconInfoCircle size={16} />} color="blue" radius="md" mb="md">
            Langkah Atasan diputuskan atasan pegawai di Tim Saya. Bila pegawai belum punya data atasan, langkah itu bisa diputuskan dari sini atas namanya.
          </Alert>
          <Surface p={0}>
            {waiting.length ? (
              <ScrollArea>
                <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 960, '& thead tr th': { background: '#F8FAFC' } }}>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Existing role</th>
                      <th>Requested role</th>
                      <th>Alasan</th>
                      <th>Approval progress</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {waiting.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <UserCell name={r.user?.name} nipp={r.user?.nipp} email={r.user?.email} sub={r.user?.entityName} />
                        </td>
                        <td>{r.existing.join(', ')}</td>
                        <td>
                          <Text weight={600}>{r.roles.map((x) => x.name).join(', ')}</Text>
                        </td>
                        <td>
                          <Text size="sm" lineClamp={2}>
                            {r.reason}
                          </Text>
                        </td>
                        <td>
                          <Steps r={r} />
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {r.currentStep === 'ATASAN' && r.atasan ? null : (
                            <Group spacing={6} noWrap>
                              <Button size="xs" variant="default" onClick={() => setDecide({ req: r, approve: false })}>
                                Reject
                              </Button>
                              <Button size="xs" onClick={() => setDecide({ req: r, approve: true })}>
                                Approve
                              </Button>
                            </Group>
                          )}
                          <Text size="xs" color="dimmed" mt={4}>
                            Menunggu {STEP_LABEL[r.currentStep]}
                            {r.currentStep === 'ATASAN' && r.atasan ? ` · ${r.atasan.name}` : ''}
                          </Text>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </ScrollArea>
            ) : (
              <EmptyState title="Tidak ada permintaan yang menunggu" />
            )}
          </Surface>
        </>
      )}
      {sub === 'log' && (
        <>
          <SectionTitle title="Log Request Role" desc="Riwayat permintaan role yang sudah diputuskan" />
          <Surface p={0}>
            {logs.length ? (
              <ScrollArea>
                <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 900, '& thead tr th': { background: '#F8FAFC' } }}>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Requested role</th>
                      <th>Diajukan</th>
                      <th>Approval</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <UserCell name={r.user?.name} nipp={r.user?.nipp} email={r.user?.email} />
                        </td>
                        <td>{r.roles.map((x) => x.name).join(', ')}</td>
                        <td>{formatDateTime(r.at)}</td>
                        <td>
                          <Steps r={r} />
                          {r.steps.find((s) => s.note)?.note && (
                            <Text size="xs" color="red" mt={2}>
                              “{r.steps.find((s) => s.note).note}”
                            </Text>
                          )}
                        </td>
                        <td>
                          <StatusPill status={r.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </ScrollArea>
            ) : (
              <EmptyState title="Belum ada riwayat" />
            )}
          </Surface>
        </>
      )}
      {form && <RoleForm key={form.role?.id || 'new'} role={form.role} mode={form.mode} roles={data.masterRoles} onClose={() => setForm(null)} />}
      {decide && <DecideModal req={decide.req} approve={decide.approve} onClose={() => setDecide(null)} />}
    </>
  );
}
