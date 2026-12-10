// Tab User Management: User Invitation List, Review Signup User, User List,
// dan Archive. Acuan: UserManagement di tms-frontend dan prototype Figma
// user external (undangan Internal via NIPP/MDM, External cukup nama + email).
import { useMemo, useState } from 'react';
import { Anchor, Badge, Box, Button, Group, Menu, Modal, MultiSelect, Radio, ScrollArea, Select, SimpleGrid, Stack, Table, Text, TextInput, Textarea, ActionIcon } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconArchive, IconDots, IconExternalLink, IconFileText, IconHistory, IconRestore, IconSearch, IconSend, IconUserPlus, IconUserShield } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useAssignRoles, useDecideSignup, useInviteUser, useResendInvitation, useScope, useSetUserArchived } from '@/data/hooks';
import { mdmLookup, roleType } from '@/data/accessApi';
import { formatDate, formatDateTime } from '@/data/format';
import { EmptyState, Surface } from '@/components/ui';
import { KIND_LABEL, KindBadge, SectionTitle, StatusPill, SubTabs, UserCell } from './shared';

const KIND_OPTIONS = Object.entries(KIND_LABEL).map(([value, label]) => ({ value, label }));
const tableSx = (min) => ({ minWidth: min, '& thead tr th': { background: '#F8FAFC' } });

// ---------- Kirim undangan ----------
function InviteModal({ onClose }) {
  const scope = useScope();
  const invite = useInviteUser();
  const [kind, setKind] = useState('INTERNAL');
  const [nipp, setNipp] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mdm, setMdm] = useState(null);
  const [checked, setChecked] = useState(false);
  const validEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const ready = validEmail && (kind === 'EXTERNAL' ? name.trim() : mdm);
  const check = () => {
    const m = mdmLookup(nipp);
    setChecked(true);
    setMdm(m);
    if (m) setName(m.name);
  };
  return (
    <Modal opened onClose={onClose} centered radius="md" size="lg" zIndex={300} title={<Text weight={700}>Kirim Invitation</Text>}>
      <Stack spacing="sm">
        <Radio.Group label="Tipe User" withAsterisk value={kind} onChange={(v) => { setKind(v); setMdm(null); setChecked(false); setName(''); }}>
          <Radio value="INTERNAL" label="Internal User" />
          <Radio value="EXTERNAL" label="External User" />
        </Radio.Group>
        {kind === 'INTERNAL' ? (
          <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <Group spacing={6} align="flex-end" noWrap>
              <TextInput label="NIPP" withAsterisk placeholder="Masukan NIPP" value={nipp} onChange={(e) => { setNipp(e.currentTarget.value); setChecked(false); setMdm(null); }} sx={{ flex: 1, flexGrow: '1 !important' }} error={checked && !mdm ? 'Tidak ditemukan di MDM' : null} />
              <Button variant="default" onClick={check} disabled={!nipp.trim()} mb={checked && !mdm ? 22 : 0}>
                Validasi MDM
              </Button>
            </Group>
            <TextInput label="Nama" withAsterisk placeholder="Terisi dari data MDM" value={name} disabled />
          </SimpleGrid>
        ) : (
          <TextInput label="Nama" withAsterisk placeholder="Masukan Nama" value={name} onChange={(e) => setName(e.currentTarget.value)} />
        )}
        {mdm && (
          <Text size="xs" color="teal">
            Data MDM ditemukan: {mdm.name} · {mdm.position} · {mdm.unit}
          </Text>
        )}
        <TextInput label="Email" withAsterisk placeholder="Masukan Email" value={email} onChange={(e) => setEmail(e.currentTarget.value)} error={email && !validEmail ? 'Format email tidak valid' : null} />
        <Text size="xs" color="dimmed">
          Undangan berlaku 7 hari. User mengatur kata sandi lewat tautan di email.{kind === 'INTERNAL' ? ' Contoh NIPP di MDM: 104410, 108377, 112018.' : ''}
        </Text>
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button leftIcon={<IconSend size={16} />} disabled={!ready} loading={invite.isLoading} onClick={() => invite.mutate({ scope, kind, nipp, name, email }, { onSuccess: onClose })}>
          Kirim Invitation
        </Button>
      </Group>
    </Modal>
  );
}

// ---------- Review signup ----------
function SignupModal({ s, onClose }) {
  const scope = useScope();
  const decide = useDecideSignup();
  const [action, setAction] = useState(null);
  const [until, setUntil] = useState(null);
  const [note, setNote] = useState('');
  const [show, setShow] = useState(false);
  const needDate = s.kind === 'INTERNAL';
  const submit = () => {
    setShow(true);
    if (action === 'approve' && needDate && !until) return;
    if (action === 'reject' && !note.trim()) return;
    decide.mutate({ scope, id: s.id, approve: action === 'approve', skActiveUntil: until ? dayjs(until).format('YYYY-MM-DD') : null, note }, { onSuccess: onClose });
  };
  const Row = ({ k, children }) => (
    <Group position="apart" noWrap>
      <Text size="sm" color="dimmed">
        {k}
      </Text>
      <Text size="sm" weight={500} align="right">
        {children}
      </Text>
    </Group>
  );
  return (
    <Modal opened onClose={onClose} centered radius="md" size="lg" zIndex={300} title={<Text weight={700}>Review Signup User</Text>}>
      <Stack spacing="xs">
        <UserCell name={s.name} nipp={s.nipp} email={s.email} />
        <Text weight={700} size="sm" mt="xs">
          Informasi User
        </Text>
        <Row k="Tipe user">{KIND_LABEL[s.kind]}</Row>
        {s.source && <Row k="Asal pendaftaran">{s.source === 'UNDANGAN' ? 'Registrasi undangan' : 'Aktivasi akun mandiri'}</Row>}
        <Row k="Nomor handphone">{s.phone}</Row>
        <Row k="Status pegawai">{s.employeeStatus}</Row>
        <Row k={s.kind === 'EXTERNAL' ? 'Organisasi' : 'Entitas'}>{s.kind === 'EXTERNAL' ? s.org || '-' : s.entityName}</Row>
        {s.unit && <Row k="Unit kerja">{s.unit}</Row>}
        {s.position && <Row k="Jabatan (MDM)">{s.position}</Row>}
        {s.boss && <Row k="Atasan langsung">{s.boss}</Row>}
        {s.birthDate && <Row k="Tanggal lahir">{formatDate(s.birthDate)}</Row>}
        {s.address && <Row k="Alamat">{s.address}</Row>}
        <Row k="Tanggal register">{formatDateTime(s.registeredAt)}</Row>
        {s.docs?.length ? (
          <Row k="Dokumen">
            {s.docs.map((d, i) => (
              <span key={d.label}>
                {i > 0 && ' · '}
                <Anchor size="sm" title={d.name}>
                  <IconFileText size={14} /> {d.label}
                </Anchor>
              </span>
            ))}
          </Row>
        ) : s.skHire && (
          <Row k="Dokumen">
            <Anchor size="sm">
              <IconFileText size={14} /> SK Pengangkatan Pekerja
            </Anchor>
            {' · '}
            <Anchor size="sm">
              <IconFileText size={14} /> SK Posisi Terakhir
            </Anchor>
          </Row>
        )}
        {s.approval === 'WAITING' ? (
          <>
            <Radio.Group label="Keputusan" value={action} onChange={setAction} mt="sm">
              <Radio value="approve" label="Approve" />
              <Radio value="reject" label="Reject" />
            </Radio.Group>
            {action === 'approve' && needDate && <DatePicker label="Tanggal masa aktif SK Posisi Terakhir" withAsterisk placeholder="Pilih tanggal" value={until} onChange={setUntil} minDate={new Date()} locale="id" inputFormat="D MMMM YYYY" error={show && !until ? 'Tanggal masa aktif SK harus diisi' : null} />}
            {action === 'reject' && <Textarea label="Alasan Reject" withAsterisk placeholder="Masukan alasan reject" autosize minRows={2} value={note} onChange={(e) => setNote(e.currentTarget.value)} error={show && !note.trim() ? 'Alasan reject harus diisi' : null} />}
          </>
        ) : (
          <>
            <Row k="Status approved">
              <StatusPill status={s.approval} />
            </Row>
            {s.rejectNote && <Row k="Alasan reject">{s.rejectNote}</Row>}
            {s.skActiveUntil && <Row k="Masa aktif SK">{formatDate(s.skActiveUntil)}</Row>}
          </>
        )}
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Tutup
        </Button>
        {s.approval === 'WAITING' && (
          <Button color={action === 'reject' ? 'red' : undefined} disabled={!action} loading={decide.isLoading} onClick={submit}>
            Simpan keputusan
          </Button>
        )}
      </Group>
    </Modal>
  );
}

// ---------- Assign role ----------
function AssignModal({ user, roles, onClose }) {
  const scope = useScope();
  const assign = useAssignRoles();
  const external = user.kind === 'EXTERNAL';
  const options = roles
    .filter((m) => (roleType(m.type).kind === 'MITRA') === external && m.type !== 'peserta')
    .map((m) => ({ value: m.id, label: `${m.name} — ${m.typeLabel}`, group: m.typeLabel }));
  const [ids, setIds] = useState(user.roles.filter((r) => r.type !== 'peserta').map((r) => r.id));
  const [confirm, setConfirm] = useState(false);
  return (
    <Modal opened onClose={onClose} centered radius="md" size="lg" zIndex={300} title={<Text weight={700}>Assign Role</Text>}>
      {!confirm ? (
        <Stack spacing="sm">
          <UserCell name={user.name} nipp={user.nipp} email={user.email} sub={`${user.entityName} · terdaftar ${formatDate(user.registeredAt)}`} />
          <MultiSelect label="Role" placeholder="Pilih Role" data={options} value={ids} onChange={setIds} searchable withinPortal zIndex={400} description={external ? 'User eksternal hanya bisa diberi role Vendor atau Subcon.' : 'Role User (dasar) selalu dimiliki pegawai internal.'} />
          <Group position="right" mt="md">
            <Button variant="default" onClick={onClose}>
              Batal
            </Button>
            <Button disabled={!ids.length} onClick={() => setConfirm(true)}>
              Assign Role
            </Button>
          </Group>
        </Stack>
      ) : (
        <Stack spacing="sm">
          <Text size="sm">Apakah Anda yakin memberi role berikut ke {user.name}?</Text>
          <Group spacing={4}>
            {ids.map((id) => (
              <Badge key={id} variant="light" sx={{ textTransform: 'none' }}>
                {roles.find((m) => m.id === id)?.name}
              </Badge>
            ))}
          </Group>
          <Group position="right" mt="md">
            <Button variant="default" onClick={() => setConfirm(false)}>
              Kembali
            </Button>
            <Button loading={assign.isLoading} onClick={() => assign.mutate({ scope, userId: user.id, roleIds: ids }, { onSuccess: onClose })}>
              Ya, assign
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

function LogModal({ title, items, onClose }) {
  return (
    <Modal opened onClose={onClose} centered radius="md" zIndex={300} title={<Text weight={700}>{title}</Text>}>
      <Stack spacing={8}>
        {(items || []).map((l, i) => (
          <Box key={i}>
            <Text size="sm">{l.action}</Text>
            <Text size="xs" color="dimmed">
              {l.by ? `${l.by} · ` : ''}
              {formatDateTime(l.at)}
            </Text>
          </Box>
        ))}
        {!items?.length && (
          <Text size="sm" color="dimmed">
            Belum ada aktivitas.
          </Text>
        )}
      </Stack>
    </Modal>
  );
}

export default function UserTab({ data }) {
  const scope = useScope();
  const resend = useResendInvitation();
  const archive = useSetUserArchived();
  const [params] = useSearchParams();
  const [sub, setSub] = useState(() => (['invite', 'signup', 'list', 'archive'].includes(params.get('sub')) ? params.get('sub') : 'list'));
  const [q, setQ] = useState('');
  const [kind, setKind] = useState(null);
  const [status, setStatus] = useState(null);
  const [roleId, setRoleId] = useState(null);
  const [modal, setModal] = useState(null);
  const match = (x) => !q || `${x.name} ${x.nipp} ${x.email}`.toLowerCase().includes(q.toLowerCase());
  const waitingSignup = data.signups.filter((s) => s.approval === 'WAITING').length;
  const users = useMemo(() => data.users.filter((u) => !u.archived && match(u) && (!kind || u.kind === kind) && (!roleId || u.roles.some((r) => r.id === roleId))), [data.users, q, kind, roleId]);
  const archived = data.users.filter((u) => u.archived && match(u));
  const invites = data.invitations.filter((i) => match(i) && (!kind || i.kind === kind) && (!status || i.status === status));
  const signups = data.signups.filter((s) => match(s) && (!kind || s.kind === kind) && (!status || s.approval === status));
  const switchTab = (v) => {
    setSub(v);
    setStatus(null);
  };
  const filters = (statusOptions, extra) => (
    <Group p="md" spacing="sm">
      <TextInput icon={<IconSearch size={16} />} placeholder="Cari disini" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
      <Select placeholder="Tipe User: Semua" data={KIND_OPTIONS} value={kind} onChange={setKind} clearable withinPortal sx={{ width: 190, maxWidth: '100%' }} />
      {statusOptions && <Select placeholder="Status: Semua" data={statusOptions} value={status} onChange={setStatus} clearable withinPortal sx={{ width: 190, maxWidth: '100%' }} />}
      {extra}
    </Group>
  );

  return (
    <>
      <SubTabs
        value={sub}
        onChange={switchTab}
        items={[
          { value: 'invite', label: 'User Invitation List' },
          { value: 'signup', label: 'Review Signup User', badge: waitingSignup },
          { value: 'list', label: 'User List' },
          { value: 'archive', label: 'Archive' },
        ]}
      />
      {sub === 'invite' && (
        <>
          <SectionTitle
            title="User Invitation List"
            desc="Kirim undangan dan lihat user yang belum terdaftar"
            right={
              <Button leftIcon={<IconUserPlus size={16} />} onClick={() => setModal({ type: 'invite' })}>
                Kirim Invitation
              </Button>
            }
          />
          <Surface p={0}>
            {filters([{ value: 'SENT', label: 'Terkirim' }, { value: 'FAILED', label: 'Gagal' }, { value: 'EXPIRED', label: 'Kadaluwarsa' }, { value: 'REGISTERED', label: 'Sudah registrasi' }])}
            {invites.length ? (
              <ScrollArea>
                <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={tableSx(820)}>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Tipe user</th>
                      <th>Masa aktif invitation</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {invites.map((i) => (
                      <tr key={i.id}>
                        <td>
                          <UserCell name={i.name} nipp={i.nipp} email={i.email} sub={i.entityName} />
                        </td>
                        <td>
                          <KindBadge kind={i.kind} />
                        </td>
                        <td>
                          {formatDateTime(i.sentAt)} – {formatDateTime(i.expiresAt)}
                        </td>
                        <td>
                          <StatusPill status={i.status} />
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Menu position="bottom-end" withinPortal>
                            <Menu.Target>
                              <ActionIcon aria-label="Aksi">
                                <IconDots size={18} />
                              </ActionIcon>
                            </Menu.Target>
                            <Menu.Dropdown>
                              {i.kind === 'EXTERNAL' && i.status === 'SENT' && (
                                <Menu.Item icon={<IconExternalLink size={14} />} component="a" href={`/undangan/${i.id}`} target="_blank" rel="noreferrer">
                                  Buka tautan registrasi
                                </Menu.Item>
                              )}
                              {i.status !== 'SENT' && i.status !== 'REGISTERED' && (
                                <Menu.Item icon={<IconSend size={14} />} onClick={() => resend.mutate({ scope, id: i.id })}>
                                  Kirim ulang
                                </Menu.Item>
                              )}
                              <Menu.Item icon={<IconHistory size={14} />} onClick={() => setModal({ type: 'log', title: `Log undangan ${i.name}`, items: i.log })}>
                                View log
                              </Menu.Item>
                            </Menu.Dropdown>
                          </Menu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </ScrollArea>
            ) : (
              <EmptyState title="Tidak ada undangan yang cocok" />
            )}
          </Surface>
        </>
      )}
      {sub === 'signup' && (
        <>
          <SectionTitle title="Review Signup User" desc="Review user yang sudah melakukan signup di bawah ini" />
          <Surface p={0}>
            {filters([{ value: 'WAITING', label: 'Waiting Approval' }, { value: 'APPROVED', label: 'Approved' }, { value: 'REJECTED', label: 'Rejected' }])}
            {signups.length ? (
              <ScrollArea>
                <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={tableSx(1100)}>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Tipe user</th>
                      <th>Nomor handphone</th>
                      <th>Status pegawai</th>
                      <th>SK pengangkatan</th>
                      <th>Tanggal register</th>
                      <th>Status approved</th>
                      <th>Status email</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {signups.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <UserCell name={s.name} nipp={s.nipp} email={s.email} />
                        </td>
                        <td>
                          <KindBadge kind={s.kind} />
                        </td>
                        <td>{s.phone}</td>
                        <td>{s.employeeStatus}</td>
                        <td>{s.skHire ? <Anchor size="sm">SK Pengangkatan</Anchor> : '-'}</td>
                        <td>{formatDateTime(s.registeredAt)}</td>
                        <td>
                          <StatusPill status={s.approval} />
                        </td>
                        <td>{s.emailStatus ? <StatusPill status={s.emailStatus} /> : '-'}</td>
                        <td style={{ textAlign: 'right' }}>
                          <Button size="xs" variant={s.approval === 'WAITING' ? 'filled' : 'default'} onClick={() => setModal({ type: 'signup', s })}>
                            {s.approval === 'WAITING' ? 'Review' : 'Detail'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </ScrollArea>
            ) : (
              <EmptyState title="Tidak ada pendaftaran yang cocok" />
            )}
          </Surface>
        </>
      )}
      {(sub === 'list' || sub === 'archive') && (
        <>
          <SectionTitle title={sub === 'list' ? 'User List' : 'Archive'} desc={sub === 'list' ? 'User aktif, role yang dimiliki, dan aksinya' : 'User yang diarsipkan tidak bisa masuk ke Portaverse sampai dipulihkan'} />
          <Surface p={0}>
            {filters(null, sub === 'list' ? <Select placeholder="Role: Semua" data={data.masterRoles.map((m) => ({ value: m.id, label: m.name }))} value={roleId} onChange={setRoleId} clearable searchable withinPortal sx={{ width: 220, maxWidth: '100%' }} /> : null)}
            {(sub === 'list' ? users : archived).length ? (
              <ScrollArea>
                <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={tableSx(960)}>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Tipe user</th>
                      <th>Entitas</th>
                      <th>Role</th>
                      <th>Tanggal register</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {(sub === 'list' ? users : archived).map((u) => {
                      const extra = u.roles.filter((r) => r.type !== 'peserta');
                      const shown = extra.length ? extra : u.roles;
                      return (
                        <tr key={u.id}>
                          <td>
                            <UserCell name={u.name} nipp={u.nipp} email={u.email} sub={u.position} />
                          </td>
                          <td>
                            <KindBadge kind={u.kind} />
                          </td>
                          <td>{u.entityName}</td>
                          <td>
                            <Group spacing={4}>
                              <Badge variant="light" color="gray" sx={{ textTransform: 'none' }}>
                                {shown[0]?.name || '-'}
                              </Badge>
                              {shown.length > 1 && (
                                <Badge variant="outline" color="gray">
                                  +{shown.length - 1}
                                </Badge>
                              )}
                            </Group>
                          </td>
                          <td>{formatDateTime(u.registeredAt)}</td>
                          <td>
                            <StatusPill status={u.archived ? 'ARCHIVED' : 'ACTIVE'} />
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <Menu position="bottom-end" withinPortal>
                              <Menu.Target>
                                <ActionIcon aria-label={`Aksi ${u.name}`}>
                                  <IconDots size={18} />
                                </ActionIcon>
                              </Menu.Target>
                              <Menu.Dropdown>
                                {!u.archived && (
                                  <Menu.Item icon={<IconUserShield size={14} />} onClick={() => setModal({ type: 'assign', user: u })}>
                                    Assign Role
                                  </Menu.Item>
                                )}
                                <Menu.Item icon={<IconHistory size={14} />} onClick={() => setModal({ type: 'log', title: `Log aktivitas ${u.name}`, items: u.log })}>
                                  View Log Activity
                                </Menu.Item>
                                <Menu.Item
                                  icon={u.archived ? <IconRestore size={14} /> : <IconArchive size={14} />}
                                  color={u.archived ? undefined : 'red'}
                                  onClick={() => archive.mutate({ scope, userId: u.id, archived: !u.archived })}
                                >
                                  {u.archived ? 'Unarchive' : 'Archive'}
                                </Menu.Item>
                              </Menu.Dropdown>
                            </Menu>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </ScrollArea>
            ) : (
              <EmptyState title={sub === 'list' ? 'Tidak ada user yang cocok' : 'Belum ada user yang diarsipkan'} />
            )}
          </Surface>
        </>
      )}
      {modal?.type === 'invite' && <InviteModal onClose={() => setModal(null)} />}
      {modal?.type === 'signup' && <SignupModal s={modal.s} onClose={() => setModal(null)} />}
      {modal?.type === 'assign' && <AssignModal user={modal.user} roles={data.masterRoles} onClose={() => setModal(null)} />}
      {modal?.type === 'log' && <LogModal title={modal.title} items={modal.items} onClose={() => setModal(null)} />}
    </>
  );
}
