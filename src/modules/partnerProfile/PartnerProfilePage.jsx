// Profil Vendor dan Profil Subcon (catatan user 2026-12-09).
// Rute: /vendor/profil dan /subcon/profil (milik sendiri), /crpu/vendor/:id,
// /crpu/subcon/:id, /vendor/subcon/:id (dilihat Admin Corpu atau Vendor induk).
// Pemilik mengubah profil lewat satu form; penilai mengisi evaluasi; lainnya melihat.
import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Alert, Badge, Box, Button, Group, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core';
import {
  IconArrowLeft,
  IconBook2,
  IconBriefcase,
  IconClipboardCheck,
  IconExternalLink,
  IconPencil,
  IconSchool,
  IconStar,
  IconUsers,
  IconUsersGroup,
} from '@tabler/icons-react';
import { useScope, useSubconPortfolio } from '@/data/hooks';
import { usePartnerProfile } from '@/data/partnerProfileHooks';
import { EVAL_MONTHS } from '@/data/partnerProfileApi';
import { PARTNER_STATUS, SUBCON_STATUS_EFFECT, VENDOR_SOON_DAYS, VENDOR_STATUS_EFFECT, VENDOR_TYPE, vendorDaysLeft } from '@/data/rules';
import { formatDate, initials } from '@/data/format';
import { CoverArt, EmptyState, InfoRow, PageHeader, PageLoader, SectionLabel, SegmentTabs, StatCard, Surface } from '@/components/ui';
import { PortfolioView } from '@/modules/subcon/pages/SubconPortfolio';
import { MediaImage } from './media';
import ProfileForm from './ProfileForm';
import EvaluationPanel, { EvaluationForm, score } from './EvaluationPanel';
import AccountsPanel from './AccountsPanel';
import { ContactsCard, DocumentsPanel, GalleryPanel } from './Sections';

const BASE = { admin: '/crpu', vendor: '/vendor', subcon: '/subcon' };
const coverIndex = (id) => [...String(id || '')].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 7;
const count = (n) => new Intl.NumberFormat('id-ID').format(n || 0);

function validityText(partner) {
  if (!partner.validUntil) return partner.validFrom ? { range: `${formatDate(partner.validFrom)} – selamanya`, hint: null } : null;
  const left = vendorDaysLeft(partner);
  const hint = left < 0 ? 'sudah habis' : left === 0 ? 'berakhir hari ini' : left <= VENDOR_SOON_DAYS ? `tinggal ${left} hari` : null;
  return { range: `${formatDate(partner.validFrom)} – ${formatDate(partner.validUntil)}`, hint, color: left < 0 ? 'red' : 'orange' };
}

// Tab Portofolio di profil Subcon: kursus terbit dan kelas yang materinya disusun Subcon.
// Pengajuan kursus atau kelas baru tetap dikelola Subcon di menu Portofolio.
function PortfolioTab({ subconId, own }) {
  const navigate = useNavigate();
  const { data, isLoading, error } = useSubconPortfolio(subconId);
  if (isLoading) return <PageLoader />;
  if (error) return <Surface><EmptyState title="Portofolio tidak tersedia" body={error.userMessage || 'Muat ulang halaman.'} /></Surface>;
  const classes = data.courses.reduce((n, c) => n + c.classes.length, 0);
  return (
    <>
      <Group position="apart" mb="md">
        <Text size="sm" color="dimmed" sx={{ flex: '1 1 320px' }}>
          {data.courses.length} kursus terbit · {classes} kelas yang materinya disusun {own ? 'Anda' : data.subcon.name}.
        </Text>
        {own && (
          <Button variant="default" leftIcon={<IconBriefcase size={16} />} onClick={() => navigate('/subcon/portofolio')}>
            Kelola portofolio dan pengajuan
          </Button>
        )}
      </Group>
      <PortfolioView data={data} mode="view" tab="kursus" onTab={() => {}} />
    </>
  );
}

function Header({ kind, data, actions }) {
  const { partner, profile } = data;
  const validity = validityText(partner);
  const subline = kind === 'vendor' ? `Vendor · terdaftar di ${partner.entityName}` : `Subcon dari ${partner.vendorName}`;
  return (
    <Surface p={0} sx={{ overflow: 'hidden' }} mb="lg">
      <Box sx={{ height: 176, overflow: 'hidden', '@media (max-width: 576px)': { height: 120 } }}>
        <MediaImage id={profile.coverId} alt={`Sampul ${partner.name}`} fallback={<CoverArt cover={coverIndex(partner.id)} height={176} radius={0} />} />
      </Box>
      <Box px="lg" pb="lg">
        <Group position="apart" align="flex-end" spacing="md" mt={-44} sx={{ position: 'relative' }}>
          <Box
            sx={(t) => ({
              width: 104,
              height: 104,
              borderRadius: 24,
              border: '4px solid #fff',
              background: t.colors.pelindo[0],
              color: t.colors.pelindo[7],
              boxShadow: '0 2px 8px rgba(16,24,40,0.12)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 32,
              fontWeight: 700,
              flexShrink: 0,
            })}
          >
            <MediaImage id={profile.logoId} alt={`Logo ${partner.name}`} fit="contain" sx={{ background: '#fff' }} fallback={<span aria-hidden>{initials(partner.name.replace(/^(PT|CV)\s+/i, ''))}</span>} />
          </Box>
          {actions && <Group spacing="sm">{actions}</Group>}
        </Group>
        <Title order={1} mt="sm" sx={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.3, overflowWrap: 'anywhere' }}>
          {partner.name}
        </Title>
        <Text color="dimmed" size="sm" mt={2}>
          {subline}
          {partner.field ? ` · ${partner.field}` : ''}
        </Text>
        <Group spacing={8} mt="sm">
          <Badge color={PARTNER_STATUS[partner.status]?.color} variant="light" sx={{ textTransform: 'none' }}>
            {PARTNER_STATUS[partner.status]?.label}
          </Badge>
          {partner.type && (
            <Badge color="gray" variant="light" sx={{ textTransform: 'none' }}>
              {VENDOR_TYPE[partner.type]?.label}
            </Badge>
          )}
          {validity && (
            <Text size="sm" color="dimmed">
              Berlaku {validity.range}
              {validity.hint && (
                <Text component="span" color={validity.color} weight={600}>
                  {' '}
                  ({validity.hint})
                </Text>
              )}
            </Text>
          )}
        </Group>
      </Box>
    </Surface>
  );
}

function ProfileTab({ kind, data, onEdit }) {
  const { partner, profile, can } = data;
  const validity = validityText(partner);
  const website = profile.website ? (/^https?:\/\//i.test(profile.website) ? profile.website : `https://${profile.website}`) : null;
  const empty = (text) => (
    <Text size="sm" color="dimmed">
      {text}
    </Text>
  );
  return (
    <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]} sx={{ alignItems: 'start' }}>
      <Stack spacing="lg">
        <Surface>
          <Text weight={700} mb="sm">
            Tentang
          </Text>
          {profile.about ? (
            <Text size="sm" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.65 }}>
              {profile.about}
            </Text>
          ) : can.edit ? (
            <Box>
              {empty('Anda belum menulis keterangan tentang perusahaan.')}
              <Button mt="sm" size="xs" variant="light" leftIcon={<IconPencil size={14} />} onClick={onEdit}>
                Lengkapi profil
              </Button>
            </Box>
          ) : (
            empty('Mitra ini belum menulis keterangan.')
          )}
        </Surface>
        <Surface>
          <Text weight={700} mb="sm">
            Rumpun jabatan dan bidang terkait
          </Text>
          <SectionLabel>Rumpun jabatan</SectionLabel>
          {profile.rumpun.length ? (
            <Group spacing={6}>
              {profile.rumpun.map((r) => (
                <Badge key={r} variant="light" size="lg" sx={{ textTransform: 'none', fontWeight: 500 }}>
                  {r}
                </Badge>
              ))}
            </Group>
          ) : (
            empty('Belum dipilih.')
          )}
          <SectionLabel mt="md">Bidang terkait</SectionLabel>
          {profile.fields.length ? (
            <Group spacing={6}>
              {profile.fields.map((f) => (
                <Badge key={f} variant="outline" color="gray" size="lg" sx={{ textTransform: 'none', fontWeight: 500 }}>
                  {f}
                </Badge>
              ))}
            </Group>
          ) : (
            empty('Belum dipilih.')
          )}
        </Surface>
      </Stack>
      <Stack spacing="lg">
        <ContactsCard kind={kind} data={data} />
        <Surface>
          <Text weight={700} mb={4}>
            Informasi
          </Text>
          {kind === 'vendor' ? (
            <>
              <InfoRow label="Terdaftar di">{partner.entityName}</InfoRow>
              <InfoRow label="Tipe">{VENDOR_TYPE[partner.type]?.label || '-'}</InfoRow>
              <InfoRow label="Masa berlaku">{validity ? validity.range : '-'}</InfoRow>
            </>
          ) : (
            <>
              <InfoRow label="Vendor induk">{partner.vendorName}</InfoRow>
              <InfoRow label="Tipe">{VENDOR_TYPE[partner.type]?.label || '-'}</InfoRow>
              <InfoRow label="Masa berlaku">{validity ? validity.range : '-'}</InfoRow>
            </>
          )}
          <InfoRow label="Bidang">{partner.field || '-'}</InfoRow>
          <InfoRow label="Terdaftar sejak">{formatDate(partner.addedAt)}</InfoRow>
          <InfoRow label="Alamat kantor">{profile.address || '-'}</InfoRow>
          <InfoRow label="Situs web">
            {website ? (
              <Text component="a" href={website} target="_blank" rel="noreferrer noopener" size="sm" weight={500} sx={(t) => ({ color: t.colors.pelindo[7], overflowWrap: 'anywhere' })}>
                {profile.website} <IconExternalLink size={12} style={{ verticalAlign: 'middle' }} />
              </Text>
            ) : (
              '-'
            )}
          </InfoRow>
        </Surface>
      </Stack>
    </SimpleGrid>
  );
}

function SubconsTab({ data, base }) {
  const navigate = useNavigate();
  // Hanya Admin Corpu dan Vendor pemilik yang punya halaman profil Subcon.
  const linkable = base !== BASE.subcon;
  if (!data.subcons.length) return <Surface><EmptyState icon={<IconUsers size={24} />} title="Belum ada Subcon" body="Subcon yang terdaftar di bawah Vendor ini tampil di sini." /></Surface>;
  return (
    <Surface p={0} sx={{ overflowX: 'auto' }}>
      <Table verticalSpacing={12} horizontalSpacing={18} highlightOnHover={linkable} sx={{ minWidth: 720, '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600 }, '& tbody tr': { cursor: linkable ? 'pointer' : 'default' } }}>
        <thead>
          <tr>
            <th>Subcon</th>
            <th>PIC</th>
            <th>Kelas ditugaskan</th>
            <th>Evaluasi Vendor</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data.subcons.map((s) => (
            <tr
              key={s.id}
              tabIndex={linkable ? 0 : undefined}
              onClick={linkable ? () => navigate(`${base}/subcon/${s.id}`) : undefined}
              onKeyDown={linkable ? (e) => e.key === 'Enter' && navigate(`${base}/subcon/${s.id}`) : undefined}
              style={s.status === 'INACTIVE' ? { opacity: 0.6 } : undefined}
            >
              <td>
                <Text size="sm" weight={600}>
                  {s.name}
                </Text>
                <Text size="xs" color="dimmed">
                  {s.field || '-'}
                </Text>
              </td>
              <td>
                <Text size="sm">{s.pic || '-'}</Text>
              </td>
              <td>{s.classCount}</td>
              <td>
                <Text size="sm">{s.evalCount ? `${score(s.evalAvg)} dari 5 (${s.evalCount} evaluasi)` : 'Belum dinilai'}</Text>
              </td>
              <td>
                <Badge color={PARTNER_STATUS[s.status]?.color} variant="light" sx={{ textTransform: 'none' }}>
                  {PARTNER_STATUS[s.status]?.label}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Surface>
  );
}

function TrainersTab({ data, base }) {
  const navigate = useNavigate();
  const manage = (
    <Button variant="default" leftIcon={<IconUsersGroup size={16} />} onClick={() => navigate(`${base}/trainer`)}>
      Buka Manajemen Trainer
    </Button>
  );
  return (
    <Surface>
      <Group position="apart" mb="md">
        <Box>
          <Text weight={700}>Trainer</Text>
          <Text size="sm" color="dimmed">
            Pengajar yang didaftarkan Subcon ini. Data trainer dikelola di menu Trainer.
          </Text>
        </Box>
        {manage}
      </Group>
      {data.trainers.length === 0 ? (
        <EmptyState icon={<IconUsersGroup size={24} />} title="Belum ada trainer" body="Trainer yang didaftarkan Subcon ini tampil di sini." />
      ) : (
        <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          {data.trainers.map((t) => (
            <Group
              key={t.id}
              position="apart"
              noWrap
              role="link"
              tabIndex={0}
              onClick={() => navigate(`${base}/trainer/${t.id}`)}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`${base}/trainer/${t.id}`)}
              sx={{ padding: 12, borderRadius: 12, border: '1px solid #E4E8EE', cursor: 'pointer', '&:hover': { background: '#F8FAFC' } }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Text size="sm" weight={600}>
                  {t.name}
                </Text>
                <Text size="xs" color="dimmed" lineClamp={1}>
                  {t.expertise || '-'}
                </Text>
              </Box>
              <Badge variant="light" color="gray" sx={{ textTransform: 'none', flexShrink: 0 }}>
                {t.kind === 'internal' ? 'Internal' : 'Eksternal'}
              </Badge>
            </Group>
          ))}
        </SimpleGrid>
      )}
    </Surface>
  );
}

export default function PartnerProfilePage({ kind }) {
  const scope = useScope();
  const navigate = useNavigate();
  const params = useParams();
  const [search, setSearch] = useSearchParams();
  const id = params.id || (kind === 'vendor' ? scope.vendorId : scope.subconId) || null;
  const { data, isLoading, error } = usePartnerProfile(kind, id);
  const [editing, setEditing] = useState(false);
  const [evaluating, setEvaluating] = useState(null); // { period }

  const label = kind === 'vendor' ? 'Vendor' : 'Subcon';
  const base = BASE[scope.kind] || '';
  const listPath = scope.kind === 'admin' ? `/crpu/${kind}` : scope.kind === 'vendor' && kind === 'subcon' ? '/vendor/subcon' : null;
  const back = params.id && listPath && (
    <Button variant="subtle" size="xs" px={4} mb="sm" leftIcon={<IconArrowLeft size={16} />} onClick={() => navigate(listPath)}>
      Kembali ke daftar {label}
    </Button>
  );

  if (!id || error) {
    return (
      <>
        {back}
        <Surface>
          <EmptyState title={`Profil ${label} tidak ditemukan`} body={error?.userMessage || 'Profil ini tidak tersedia untuk peran Anda.'} />
        </Surface>
      </>
    );
  }
  if (isLoading || !data) return <PageLoader />;

  const { partner, can, rating, evaluation, stats, evaluatorLabel } = data;
  const tabs = [
    { value: 'profil', label: 'Profil' },
    { value: 'galeri', label: 'Galeri', count: data.gallery.length || undefined },
    { value: 'dokumen', label: 'Dokumen', count: data.documents.length || undefined },
    kind === 'vendor' ? { value: 'subcon', label: 'Subcon', count: data.subcons.length || undefined } : { value: 'trainer', label: 'Trainer', count: data.trainers.length || undefined },
    kind === 'subcon' && { value: 'portofolio', label: 'Portofolio' },
    can.seeAccounts && { value: 'akun', label: 'Akun', count: data.accountCount || undefined },
    can.seeEvaluations && { value: 'evaluasi', label: 'Evaluasi', count: evaluation.total || undefined },
  ].filter(Boolean);
  const tab = tabs.some((t) => t.value === search.get('tab')) ? search.get('tab') : 'profil';
  const setTab = (value) => setSearch(value === 'profil' ? {} : { tab: value }, { replace: true });

  const actions = (
    <>
      {can.edit && (
        <Button leftIcon={<IconPencil size={18} />} onClick={() => setEditing(true)}>
          Ubah profil
        </Button>
      )}
      {can.evaluate && (
        <Button leftIcon={<IconClipboardCheck size={18} />} onClick={() => setEvaluating({ period: null })}>
          Beri evaluasi
        </Button>
      )}
    </>
  );

  return (
    <>
      {back}
      <PageHeader
        title={`Profil ${label}`}
        subtitle={can.edit ? `Yang dilihat ${kind === 'vendor' ? 'Admin Corpu dan Subcon' : 'Vendor dan Admin Corpu'} tentang perusahaan Anda` : can.evaluate ? `Lihat profil dan beri evaluasi kinerja ${label} ini` : `Profil dan riwayat evaluasi ${label}`}
      />
      {partner.status !== 'ACTIVE' && !(kind === 'subcon' && can.edit) && (
        <Alert color={PARTNER_STATUS[partner.status]?.color} radius="md" mb="lg" title={`Status: ${PARTNER_STATUS[partner.status]?.label}`}>
          <Text size="sm">{(kind === 'vendor' ? VENDOR_STATUS_EFFECT : SUBCON_STATUS_EFFECT)[partner.status]}</Text>
          {partner.statusReason && (
            <Text size="sm" mt={4}>
              Alasan: {partner.statusReason}
            </Text>
          )}
        </Alert>
      )}
      <Header kind={kind} data={data} actions={can.edit || can.evaluate ? actions : null} />

      <SimpleGrid cols={5} spacing="md" mb="lg" breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'sm', cols: 2 }]}>
        <StatCard
          label="Penilaian peserta"
          value={rating.count ? `${score(rating.avg)} / 5` : '–'}
          foot={rating.count ? `Rata-rata dari ${count(rating.count)} penilaian peserta` : 'Belum ada penilaian peserta'}
          color="yellow"
          icon={<IconStar size={20} />}
        />
        <StatCard
          label={`Evaluasi ${evaluatorLabel}`}
          value={evaluation.count ? `${score(evaluation.avg)} / 5` : '–'}
          foot={evaluation.count ? `Rata-rata ${evaluation.count} evaluasi, ${EVAL_MONTHS} bulan terakhir` : `Belum dinilai ${evaluatorLabel}`}
          color="teal"
          icon={<IconClipboardCheck size={20} />}
          onClick={can.seeEvaluations ? () => setTab('evaluasi') : undefined}
        />
        <StatCard label="Kursus terbit" value={count(stats.courses)} icon={<IconBook2 size={20} />} />
        <StatCard label={kind === 'vendor' ? 'Kelas' : 'Kelas ditugaskan'} value={count(stats.classes)} icon={<IconSchool size={20} />} />
        <StatCard label="Peserta" value={count(stats.participants)} icon={<IconUsers size={20} />} />
      </SimpleGrid>

      <Box mb="lg">
        <SegmentTabs value={tab} onChange={setTab} items={tabs} />
      </Box>

      {tab === 'profil' && <ProfileTab kind={kind} data={data} onEdit={() => setEditing(true)} />}
      {tab === 'galeri' && <GalleryPanel kind={kind} data={data} />}
      {tab === 'dokumen' && <DocumentsPanel kind={kind} data={data} />}
      {tab === 'subcon' && <SubconsTab data={data} base={base} />}
      {tab === 'trainer' && <TrainersTab data={data} base={base} />}
      {tab === 'portofolio' && <PortfolioTab subconId={partner.id} own={scope.kind === 'subcon'} />}
      {tab === 'akun' && <AccountsPanel kind={kind} id={partner.id} />}
      {tab === 'evaluasi' && <EvaluationPanel kind={kind} data={data} onEvaluate={(period) => setEvaluating({ period })} />}

      {can.edit && <ProfileForm opened={editing} onClose={() => setEditing(false)} kind={kind} data={data} />}
      {can.evaluate && <EvaluationForm opened={!!evaluating} onClose={() => setEvaluating(null)} kind={kind} data={data} initialPeriod={evaluating?.period} />}
    </>
  );
}
