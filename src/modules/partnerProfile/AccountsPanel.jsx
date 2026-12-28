// Tab Akun di profil Vendor dan Subcon (catatan user 2026-12-22): mitra Internal bisa
// dijalankan beberapa akun; mitra Eksternal satu akun yang bisa diganti orangnya. PIC utama dan Admin Corpu mengundang, mengubah peran,
// dan menonaktifkan akun; Anggota hanya melihat.
import { useState } from 'react';
import { ActionIcon, Alert, Avatar, Badge, Box, Button, Group, Modal, SimpleGrid, Stack, Table, Text, Textarea, TextInput, Tooltip } from '@mantine/core';
import { IconExternalLink, IconHistory, IconMailForward, IconSend, IconUserCheck, IconUserDown, IconUserOff, IconUserPlus, IconUserShield, IconX } from '@tabler/icons-react';
import { useCancelPartnerInvitation, useInvitePartnerAccount, usePartnerAccounts, useResendPartnerInvitation, useSetPartnerAccountActive, useSetPartnerAccountRole } from '@/data/hooks';
import { INVITE_DAYS, PARTNER_LABEL, PARTNER_ROLE } from '@/data/partnerAccountApi';
import { formatDateTime, initials } from '@/data/format';
import { EmptyState, PageLoader, Surface } from '@/components/ui';
import ChoiceCards from '@/components/ChoiceCards';
import PersonPicker from '@/components/PersonPicker';

const ROLE_COLOR = { PIC: 'pelindo', MEMBER: 'gray' };

export function RoleBadge({ role }) {
  return (
    <Badge variant="light" color={ROLE_COLOR[role]} sx={{ textTransform: 'none' }}>
      {PARTNER_ROLE[role]?.label || '-'}
    </Badge>
  );
}

// Pilihan PIC utama atau Anggota sebagai dua tombol besar.
export function RoleChoice({ value, onChange, needPic }) {
  return (
    <ChoiceCards
      label="Peran akun"
      value={value}
      onChange={onChange}
      options={Object.entries(PARTNER_ROLE).map(([key, r]) => ({ value: key, ...r, disabled: key === 'MEMBER' && needPic }))}
      note={needPic ? 'Belum ada PIC utama, jadi akun pertama harus PIC utama.' : null}
    />
  );
}

function InviteModal({ kind, id, data, needPic, onClose }) {
  const { many, type } = data.partner;
  const holder = many ? null : data.accounts.find((a) => a.active);
  const invite = useInvitePartnerAccount();
  // Undangan pertama ditawarkan ke PIC yang tercatat di data mitranya.
  const [person, setPerson] = useState(needPic && !data.invitations.length ? data.picUser : null);
  const [role, setRole] = useState(needPic ? 'PIC' : 'MEMBER');
  const [show, setShow] = useState(false);
  const submit = () => {
    setShow(true);
    if (!person) return;
    invite.mutate({ kind, id, userId: person.id, email: person.email, role }, { onSuccess: onClose });
  };
  return (
    <Modal opened onClose={onClose} centered size="lg" zIndex={320} title={<Text weight={700}>{holder ? 'Ganti pemegang akun' : 'Undang akun'} {data.partner.name}</Text>}>
      <Stack spacing="sm">
        <PersonPicker label="Nama" withAsterisk clearable value={person} onChange={setPerson} defaultKind={type === 'EXTERNAL' ? 'EXTERNAL' : 'INTERNAL'} partner={{ kind, id }} error={show && !person ? 'Pilih orang yang memakai akun' : null} />
        <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <TextInput label="Email" value={person?.email || ''} placeholder="Terisi otomatis" readOnly styles={{ input: { background: '#F4F6F9' } }} />
          <TextInput label="Jabatan" value={person?.position || ''} placeholder="Terisi otomatis" readOnly styles={{ input: { background: '#F4F6F9' } }} />
        </SimpleGrid>
        {many && <RoleChoice value={role} onChange={setRole} needPic={needPic} />}
        {holder && (
          <Alert color="yellow" radius="md">
            {PARTNER_LABEL[kind]} Eksternal hanya punya satu akun. {holder.me ? 'Akun Anda' : `Akun ${holder.name}`} tetap aktif sampai penggantinya menerima undangan, lalu otomatis nonaktif.
          </Alert>
        )}
        <Text size="xs" color="dimmed">
          Undangan berlaku {INVITE_DAYS} hari. Akun langsung aktif setelah penerima menekan Terima di notifikasinya, memakai akun Portaverse yang sekarang. Orang luar yang belum terdaftar harus ditambahkan dulu oleh Superadmin sebagai user eksternal.
        </Text>
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button leftIcon={<IconSend size={16} />} loading={invite.isLoading} onClick={submit}>
          Kirim undangan
        </Button>
      </Group>
    </Modal>
  );
}

function ConfirmModal({ title, body, label, color, reason, loading, onClose, onConfirm }) {
  const [note, setNote] = useState('');
  return (
    <Modal opened onClose={onClose} centered size={460} zIndex={320} title={<Text weight={700}>{title}</Text>}>
      <Text size="sm" color="dimmed">
        {body}
      </Text>
      {reason && <Textarea mt="md" label="Alasan (opsional)" placeholder="Contoh: sudah tidak bekerja di perusahaan" autosize minRows={2} value={note} onChange={(e) => setNote(e.currentTarget.value)} />}
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose} disabled={loading}>
          Batal
        </Button>
        <Button color={color} loading={loading} onClick={() => onConfirm(note)}>
          {label}
        </Button>
      </Group>
    </Modal>
  );
}

function LogModal({ account, onClose }) {
  return (
    <Modal opened onClose={onClose} centered zIndex={320} title={<Text weight={700}>Riwayat akun {account.name}</Text>}>
      <Stack spacing="sm">
        {account.log.map((l, i) => (
          <Box key={i}>
            <Text size="sm">{l.action}</Text>
            <Text size="xs" color="dimmed">
              {l.by ? `${l.by} · ` : ''}
              {formatDateTime(l.at)}
            </Text>
          </Box>
        ))}
      </Stack>
    </Modal>
  );
}

function Act({ label, icon: Icon, disabled, color, ...props }) {
  return (
    <Tooltip label={label} withinPortal multiline>
      <Box component="span">
        <ActionIcon variant="default" size={34} color={color} disabled={disabled} aria-label={label} {...props}>
          <Icon size={17} />
        </ActionIcon>
      </Box>
    </Tooltip>
  );
}

export default function AccountsPanel({ kind, id }) {
  const { data, isLoading, error } = usePartnerAccounts(kind, id);
  const resend = useResendPartnerInvitation();
  const cancel = useCancelPartnerInvitation();
  const setRole = useSetPartnerAccountRole();
  const setActive = useSetPartnerAccountActive();
  const [modal, setModal] = useState(null); // { type, x }
  const close = () => setModal(null);
  if (isLoading) return <PageLoader />;
  if (error) return <Surface><EmptyState title="Akun tidak tersedia" body={error.userMessage || 'Muat ulang halaman.'} /></Surface>;

  const { accounts, invitations, canManage, partner } = data;
  const active = accounts.filter((a) => a.active);
  const pics = active.filter((a) => a.role === 'PIC');
  const LAST = 'Satu-satunya PIC utama. Jadikan akun lain PIC utama dulu.';
  const blocked = partner.status === 'INACTIVE';
  const { many } = partner;
  // Eksternal: satu undangan pada satu waktu.
  const waiting = !many && invitations.length > 0;

  return (
    <Stack spacing="lg">
      <Surface p={0}>
        <Group position="apart" p="md" spacing="sm">
          <Box sx={{ flex: '1 1 320px' }}>
            <Text weight={700}>Akun yang menjalankan {PARTNER_LABEL[kind]} ini</Text>
            <Text size="sm" color="dimmed">
              {many
                ? `${active.length} akun aktif, ${pics.length} PIC utama. PIC utama mengelola akun; Anggota mengerjakan semuanya kecuali mengelola akun.`
                : `${PARTNER_LABEL[kind]} Eksternal hanya boleh punya satu akun. Bila orangnya berganti, undang penggantinya.`}
            </Text>
          </Box>
          {canManage && (
            <Button leftIcon={<IconUserPlus size={18} />} disabled={blocked || waiting} onClick={() => setModal({ type: 'invite' })}>
              {!many && active.length ? 'Ganti pemegang akun' : 'Undang akun'}
            </Button>
          )}
        </Group>
        {!canManage && (
          <Alert color="blue" radius="md" mx="md" mb="md">
            Hanya PIC utama dan Admin Corpu yang bisa menambah, mengubah peran, atau menonaktifkan akun.
          </Alert>
        )}
        {canManage && waiting && !blocked && (
          <Alert color="blue" radius="md" mx="md" mb="md">
            Menunggu {invitations[0].name} {invitations[0].accept ? 'menerima undangan' : 'mendaftar'}.{active.length ? ` Akun ${active[0].name} tetap aktif sampai saat itu.` : ''} Untuk mengundang orang lain, batalkan dulu undangan di bawah.
          </Alert>
        )}
        {canManage && blocked && (
          <Alert color="gray" radius="md" mx="md" mb="md">
            {PARTNER_LABEL[kind]} ini Nonaktif, jadi akun baru belum bisa diundang.
          </Alert>
        )}
        {accounts.length ? (
          <Box sx={{ overflowX: 'auto' }}>
            <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 760, '& thead tr th': { background: '#F8FAFC' } }}>
              <thead>
                <tr>
                  <th>Nama</th>
                  <th>Jabatan</th>
                  {many && <th>Peran</th>}
                  <th>Status</th>
                  <th>Terakhir masuk</th>
                  <th aria-label="Aksi" />
                </tr>
              </thead>
              <tbody>
                {accounts.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Group spacing={10} noWrap>
                        <Avatar radius="xl" size={34} color={a.active ? 'pelindo' : 'gray'}>
                          {initials(a.name)}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Text size="sm" weight={600}>
                            {a.name}
                            {a.me && (
                              <Text span size="xs" color="dimmed" weight={400}>
                                {' '}
                                (Anda)
                              </Text>
                            )}
                          </Text>
                          <Text size="xs" color="dimmed">
                            {a.email}
                          </Text>
                        </Box>
                      </Group>
                    </td>
                    <td>{a.title}</td>
                    {many && (
                      <td>
                        <RoleBadge role={a.role} />
                      </td>
                    )}
                    <td>
                      <Badge variant="light" color={a.active ? 'teal' : 'gray'} sx={{ textTransform: 'none' }}>
                        {a.active ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{a.lastLogin ? formatDateTime(a.lastLogin) : 'Belum pernah'}</td>
                    <td>
                      <Group spacing={6} noWrap position="right">
                        {canManage && many && a.active && (
                          <Act
                            icon={a.role === 'PIC' ? IconUserDown : IconUserShield}
                            label={a.lastPic ? LAST : a.role === 'PIC' ? `Jadikan ${a.name} Anggota` : `Jadikan ${a.name} PIC utama`}
                            disabled={a.lastPic}
                            onClick={() => setModal({ type: 'role', x: a })}
                          />
                        )}
                        {canManage && many && a.active && (
                          <Act
                            icon={IconUserOff}
                            color="red"
                            label={a.me ? 'Akun sendiri tidak bisa dinonaktifkan' : a.lastPic ? LAST : `Nonaktifkan ${a.name}`}
                            disabled={a.me || a.lastPic}
                            onClick={() => setModal({ type: 'off', x: a })}
                          />
                        )}
                        {canManage && !a.active && (many || (!active.length && !waiting)) && <Act icon={IconUserCheck} label={`Aktifkan kembali ${a.name}`} onClick={() => setActive.mutate({ userId: a.id, active: true })} />}
                        <Act icon={IconHistory} label={`Riwayat akun ${a.name}`} onClick={() => setModal({ type: 'log', x: a })} />
                      </Group>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Box>
        ) : (
          <EmptyState title="Belum ada akun" body={canManage ? `Undang ${many ? 'PIC utama' : 'satu orang'} supaya ${partner.name} bisa masuk ke Portaverse.` : 'Admin Corpu belum mengundang akun untuk mitra ini.'} />
        )}
      </Surface>

      {invitations.length > 0 && (
        <Surface>
          <Text weight={700}>Undangan terkirim</Text>
          <Text size="sm" color="dimmed" mb="sm">
            Belum menjadi akun sampai penerima menekan Terima di notifikasinya.
          </Text>
          <Stack spacing="sm">
            {invitations.map((i) => (
              <Group key={i.id} position="apart" spacing="sm" sx={{ padding: 12, borderRadius: 12, border: '1px solid #E4E8EE' }}>
                <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
                  <Group spacing={8}>
                    <Text size="sm" weight={600}>
                      {i.name}
                    </Text>
                    {many && <RoleBadge role={i.role} />}
                    {i.expired && (
                      <Badge variant="light" color="orange" sx={{ textTransform: 'none' }}>
                        Kedaluwarsa
                      </Badge>
                    )}
                  </Group>
                  <Text size="xs" color="dimmed" sx={{ overflowWrap: 'anywhere' }}>
                    {i.email} · {i.title}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {i.by ? `Diundang ${i.by}, ` : ''}
                    {i.expired ? 'berakhir' : 'berlaku sampai'} {formatDateTime(i.expiresAt)}
                  </Text>
                </Box>
                {canManage && (
                  <Group spacing={6} noWrap>
                    {!i.expired && <Act icon={IconExternalLink} label="Buka tautan undangan (prototype)" component="a" href={`/undangan/${i.id}`} target="_blank" rel="noreferrer" />}
                    <Act icon={IconMailForward} label={`Kirim ulang undangan ${i.name}`} onClick={() => resend.mutate({ id: i.id })} />
                    <Act icon={IconX} color="red" label={`Batalkan undangan ${i.name}`} onClick={() => setModal({ type: 'cancel', x: i })} />
                  </Group>
                )}
              </Group>
            ))}
          </Stack>
        </Surface>
      )}

      {modal?.type === 'invite' && <InviteModal kind={kind} id={id} data={data} needPic={!pics.length} onClose={close} />}
      {modal?.type === 'log' && <LogModal account={modal.x} onClose={close} />}
      {modal?.type === 'role' && (
        <ConfirmModal
          title={modal.x.role === 'PIC' ? `Jadikan ${modal.x.name} Anggota?` : `Jadikan ${modal.x.name} PIC utama?`}
          body={
            modal.x.role === 'PIC'
              ? `${modal.x.me ? 'Anda' : modal.x.name} tetap bisa mengerjakan semuanya, tetapi tidak bisa lagi mengelola akun.`
              : `${modal.x.name} akan bisa mengundang, mengubah peran, dan menonaktifkan akun lain. PIC utama boleh lebih dari satu.`
          }
          label={modal.x.role === 'PIC' ? 'Jadikan Anggota' : 'Jadikan PIC utama'}
          loading={setRole.isLoading}
          onClose={close}
          onConfirm={() => setRole.mutate({ userId: modal.x.id, role: modal.x.role === 'PIC' ? 'MEMBER' : 'PIC' }, { onSuccess: close })}
        />
      )}
      {modal?.type === 'off' && (
        <ConfirmModal
          title={`Nonaktifkan akun ${modal.x.name}?`}
          body={`${modal.x.internal ? `${modal.x.name} tidak bisa lagi membuka ${partner.name}, tetapi akses karyawannya tetap ada.` : 'Akun ini tidak bisa masuk lagi.'} Riwayat pekerjaannya tetap tersimpan, dan akun bisa diaktifkan kembali kapan saja.`}
          label="Nonaktifkan"
          color="red"
          reason
          loading={setActive.isLoading}
          onClose={close}
          onConfirm={(reason) => setActive.mutate({ userId: modal.x.id, active: false, reason }, { onSuccess: close })}
        />
      )}
      {modal?.type === 'cancel' && (
        <ConfirmModal
          title={`Batalkan undangan ${modal.x.name}?`}
          body="Tautan di email undangan tidak bisa dipakai lagi. Anda bisa mengirim undangan baru nanti."
          label="Batalkan undangan"
          color="red"
          loading={cancel.isLoading}
          onClose={close}
          onConfirm={() => cancel.mutate({ id: modal.x.id }, { onSuccess: close })}
        />
      )}
    </Stack>
  );
}
