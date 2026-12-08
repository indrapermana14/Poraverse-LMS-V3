// Beranda peserta (catatan user 2026-11-18, putaran 2): katalog personal seperti
// Coursera/Udemy. Baris personal (lanjutkan, pengingat wajib, rekomendasi rumpun,
// minat, lanjutan) di atas, baris umum di bawah. Baris kosong disembunyikan.
// Tanpa banner promo dan leaderboard.
import { useState } from 'react';
import { Badge, Box, Button, Container, Group, Paper, SimpleGrid, Stack, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import dayjs from 'dayjs';
import { IconChevronRight, IconChevronUp, IconClipboardList, IconClock, IconListCheck, IconPencil } from '@tabler/icons-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CATEGORIES } from '@/data/seed';
import { learner } from '@/data/learner';
import { useAchievements, useGrowthProfile, useHomeCatalog, useLearnerCourses, useMyCertificates, useMyEnrollments, useWallets } from '@/data/hooks';
import { CoverArt, PageLoader } from '@/components/ui';
import { enrollmentStatusByCourse, rowBadge } from '../components/CuratedCourses';
import { CourseRow, MyCourseCard, RowHeader, Scroller, relatedCourses } from '../components/HomeRows';
import CertificateSummaryCard from '../components/CertificateSummary';
import InterestPicker from '../components/InterestPicker';
import IwExpiryAlert from '../components/IwExpiryAlert';
import { courseRumpun } from '@/data/orgData';
import { coursesFor, isShort, takenIds } from '../growth';
import { forYouRows, openCount } from '../components/CoursesForYou';
import BatikPattern from '@/components/BatikPattern';
import HomeAnalytics from '../components/HomeAnalytics';
import DataDownload from '@/components/DataDownload';
import { learnerDatasets } from '../learnerDownloads';

const ORDER = { ONGOING: 0, PENDING_APPROVAL: 1, PENDING_TRAVEL: 1, COMPLETED: 2 };

function StatCard({ icon: Icon, label, value, children, onClick }) {
  return (
    <UnstyledButton onClick={onClick} sx={{ height: '100%', width: '100%', textAlign: 'left' }}>
      <Paper p="sm" sx={(t) => ({ border: '1px solid #E4E8EE', borderRadius: 14, height: '100%', '&:hover': { borderColor: t.colors.pelindo[4] }, '@media (max-width: 768px)': { padding: 10 } })}>
        <Group spacing={10} noWrap align="flex-start">
          <ThemeIcon size={34} radius="md" variant="light" sx={{ '@media (max-width: 768px)': { display: 'none' } }}>
            <Icon size={18} />
          </ThemeIcon>
          {/* flex-basis auto: dengan basis 0 isi kartu bisa menyusut jadi 0 px di tombol. */}
          <Box sx={{ minWidth: 0, flex: '1 1 auto', flexGrow: '1 !important' }}>
            <Text size="xs" color="dimmed" lineClamp={1}>
              {label}
            </Text>
            <Text weight={700} lineClamp={1}>
              {value}
            </Text>
            {children}
          </Box>
        </Group>
      </Paper>
    </UnstyledButton>
  );
}

export default function LearnerHome() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [allRumpun, setAllRumpun] = useState(false);
  const user = learner();
  const courses = useLearnerCourses();
  const enr = useMyEnrollments();
  const ach = useAchievements();
  const wallets = useWallets();
  const certs = useMyCertificates();
  const catalog = useHomeCatalog();
  const growth = useGrowthProfile();
  if (courses.isLoading || enr.isLoading || ach.isLoading || catalog.isLoading || growth.isLoading) return <PageLoader />;

  const profile = growth.data;
  // Catatan user 2026-12-08: layar minat tidak lagi muncul sendiri saat LMS dibuka,
  // hanya lewat tombol "Pilih minat" / "Ubah minat" atau menu akun "Minat saya".
  const pickerOpen = params.get('minat') === '1';
  const closePicker = () => setParams({}, { replace: true });

  const mine = enr.data.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status)).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  // Lanjutkan belajar hanya kursus yang sedang diikuti (catatan user 2026-12-08).
  const current = mine.filter((e) => e.status !== 'COMPLETED');
  const enrStatus = enrollmentStatusByCourse(enr.data);
  const withStatus = (list) => list.map((r) => ({ ...r, status: rowBadge(r, enrStatus) }));
  const taken = takenIds(enr.data);
  const all = courses.data;

  // Jam belajar.
  const lhHours = ach.data.totalSeconds / 3600;

  // Baris personal.
  const pos = profile.position;
  // MOM rapat 2026-12-01: kursus Wajib dan Fundamental pindah ke Pengembangan
  // Saya; beranda cukup kartu pengingat. Baris rekomendasi = rumpun sama, fungsi beda.
  const wajibOpen = openCount(forYouRows(catalog.data, 'mandatori', enr.data));
  const fundamentalOpen = openCount(forYouRows(catalog.data, 'fundamental', enr.data));
  // Kartu "Kursus ditugaskan" (catatan user 2026-12-08, menggantikan Jabatan Anda):
  // Penugasan dari Admin Corpu dan Target Wajib Kelas.
  const assignedRows = (catalog.data.assignment || []).map((r) => ({ ...r, done: enrStatus[r.course.id] === 'COMPLETED' }));
  const assignedOpen = assignedRows.filter((r) => !r.done);
  const nextDue = assignedOpen.map((r) => r.due).filter(Boolean).sort()[0];
  const recommended = (catalog.data.recommended || []).filter((r) => !taken.has(r.course.id)).slice(0, 8);
  const interestRows = profile.interests.slice(0, 3).map((topic) => ({
    topic,
    items: coursesFor(topic, all, taken).map((c) => ({ course: c, note: `Rumpun ${topic} · tingkat ${c.level || '-'}` })),
  }));
  const lastDone = mine.filter((e) => e.status === 'COMPLETED').sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || ''))[0];
  const afterDone = lastDone ? relatedCourses(lastDone.course, all, taken).slice(0, 8) : [];

  // Baris umum.
  const short = all.filter(isShort).sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 8).map((course) => ({ course, note: 'Selesai dalam 2 jam atau kurang' }));
  const popular = [...all]
    .sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0))
    .slice(0, 8)
    .map((course) => ({ course, note: `${(course.enrolledCount || 0).toLocaleString('id-ID')} pekerja sudah ikut` }));


  const rumpunCards = CATEGORIES.map((c, i) => {
              const count = all.filter((x) => courseRumpun(x).includes(c)).length;
              const mineRumpun = c === pos.rumpun;
              return (
                <UnstyledButton
                  key={c}
                  aria-label={`${c}, ${count} kursus`}
                  onClick={() => navigate(`/belajar/jelajah?kategori=${encodeURIComponent(c)}`)}
                  sx={{ borderRadius: 14, transition: 'transform 150ms ease, box-shadow 150ms ease', '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 24px rgba(16,24,40,0.14)' }, '&:focus-visible': { outline: '2px solid #0B5FA5', outlineOffset: 2 } }}
                >
                  <Box sx={{ position: 'relative' }}>
                    <CoverArt cover={i} label={count ? `${count} kursus` : 'Belum ada kursus'} title={c} height={132} radius={14} />
                    {mineRumpun && (
                      <Badge size="sm" radius="sm" sx={{ position: 'absolute', top: 12, right: 12, textTransform: 'none', background: 'rgba(255,255,255,0.92)', color: '#0B5FA5' }}>
                        Rumpun Anda
                      </Badge>
                    )}
                  </Box>
                </UnstyledButton>
              );
            });

  return (
    <Container size={1440}>
      <InterestPicker key={String(pickerOpen)} opened={pickerOpen} onClose={closePicker} initial={profile.interests} firstTime={!profile.interests.length} aspiration={profile.aspiration} />

      <Paper
        p="xl"
        mb="lg"
        sx={{ position: 'relative', overflow: 'hidden', borderRadius: 20, background: 'linear-gradient(120deg, #0B5FA5 0%, #0E7C9A 100%)', color: '#fff', '@media (max-width: 768px)': { padding: 18 }, '& > *:not(.batik)': { position: 'relative' } }}
      >
        {/* Ornamen batik di sisi kanan, memudar ke kiri; disembunyikan di ponsel. */}
        <Box className="batik" sx={{ position: 'absolute', right: 0, top: -24, maskImage: 'linear-gradient(to left, #000 30%, transparent)', WebkitMaskImage: 'linear-gradient(to left, #000 30%, transparent)', '@media (max-width: 600px)': { display: 'none' } }}>
          <BatikPattern flip cell={26} />
        </Box>
        <Text weight={700} sx={{ fontSize: 26, '@media (max-width: 768px)': { fontSize: 21 } }}>
          Halo, {user.firstName}
        </Text>
        <Group spacing={8} mt="md">
          {(profile.interests.length ? profile.interests : CATEGORIES.slice(0, 4)).map((c) => (
            <Badge
              key={c}
              component="button"
              onClick={() => navigate(`/belajar/jelajah?kategori=${encodeURIComponent(c)}`)}
              size="lg"
              radius="xl"
              sx={{ textTransform: 'none', background: 'rgba(255,255,255,0.16)', color: '#fff', cursor: 'pointer', border: 0, fontWeight: 500, '&:hover': { background: 'rgba(255,255,255,0.28)' } }}
            >
              {c}
            </Badge>
          ))}
          <Button size="xs" variant="subtle" leftIcon={<IconPencil size={14} />} onClick={() => setParams({ minat: '1' })} sx={{ color: '#fff', '&:hover': { background: 'rgba(255,255,255,0.12)' } }}>
            {profile.interests.length ? 'Ubah minat' : 'Pilih minat'}
          </Button>
        </Group>
      </Paper>

      <SimpleGrid cols={3} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
        <StatCard icon={IconClock} label="Jam belajar (LH) tahun ini" value={`${lhHours.toFixed(1).replace('.', ',')} jam`} onClick={() => navigate('/belajar/perkembangan')}>
          <Text size="xs" color="dimmed" lineClamp={1}>
            Dari {enr.data.filter((e) => e.learningSeconds > 0 && dayjs(e.cls?.startDate || e.enrolledAt).year() === dayjs().year()).length} kursus{ach.data.externalCount ? ` + ${ach.data.externalCount} sertifikat` : ''} · lihat per bulan
          </Text>
        </StatCard>
        <CertificateSummaryCard />
        <StatCard icon={IconClipboardList} label="Kursus ditugaskan" value={`${assignedRows.length} kursus`} onClick={() => navigate('/belajar/perkembangan?tab=mandatori')}>
          <Text size="xs" color="dimmed" lineClamp={1}>
            {assignedRows.length
              ? `${assignedOpen.length} belum selesai · ${assignedRows.length - assignedOpen.length} selesai${nextDue ? ` · batas terdekat ${dayjs(nextDue).format('D MMM YYYY')}` : ''}`
              : 'Belum ada kursus yang ditugaskan'}
          </Text>
        </StatCard>
      </SimpleGrid>

      <IwExpiryAlert mb="md" />
      {wajibOpen + fundamentalOpen > 0 && (
        <UnstyledButton onClick={() => navigate(`/belajar/perkembangan?tab=${wajibOpen ? 'mandatori' : 'fundamental'}`)} sx={{ width: '100%', display: 'block', marginBottom: 16 }}>
          <Paper p="md" sx={(t) => ({ border: `1px solid ${t.colors.orange[2]}`, background: t.colors.orange[0], borderRadius: 14, '&:hover': { borderColor: t.colors.orange[4] } })}>
            <Group position="apart" noWrap spacing="sm">
              <Group spacing={12} noWrap sx={{ minWidth: 0 }}>
                <ThemeIcon size={36} radius="md" color="orange" variant="light">
                  <IconListCheck size={20} />
                </ThemeIcon>
                <Box sx={{ minWidth: 0 }}>
                  <Text weight={700} size="sm">
                    {[wajibOpen && `${wajibOpen} kursus mandatori`, fundamentalOpen && `${fundamentalOpen} kursus fundamental`].filter(Boolean).join(' dan ')} belum selesai
                  </Text>
                  <Text size="xs" color="dimmed">
                    Lihat daftar, status, dan batas waktunya di Pengembangan Saya.
                  </Text>
                </Box>
              </Group>
              <IconChevronRight size={18} color="#98A2B3" style={{ flexShrink: 0 }} />
            </Group>
          </Paper>
        </UnstyledButton>
      )}

      <Stack spacing={40} mt="md">
        {/* Analitik singkat (catatan user 2026-12-08). Wallet dan sertifikat dimuat terpisah agar beranda tidak menunggu. */}
        <Box>
          <RowHeader
            title="Analitik Anda"
            subtitle="Kursus yang diambil, pemakaian saldo wallet, dan sertifikat yang akan kadaluarsa"
            right={<DataDownload title="Analitik saya" datasets={learnerDatasets({ enrollments: enr.data, wallets: wallets.data, certs: certs.data || [] })} />}
          />
          <HomeAnalytics enrollments={enr.data} wallets={wallets.data} certs={certs.data || []} />
        </Box>
        {current.length > 0 && (
          <Box>
            <RowHeader title="Lanjutkan belajar" subtitle="Kursus yang sedang Anda ikuti" to="/belajar/jelajah?saya=1" />
            <Scroller>
              {current.slice(0, 8).map((e) => (
                <MyCourseCard key={e.id} enr={e} />
              ))}
            </Scroller>
          </Box>
        )}
        <CourseRow title="Rekomendasi untuk Anda" subtitle={`Sesuai aspirasi karier Anda, lalu kursus rumpun ${pos.rumpun} dengan fungsi selain ${pos.fungsi}`} to="/belajar/jelajah?pilihan=recommended" items={withStatus(recommended)} />
        {interestRows.map((r) => (
          <CourseRow key={r.topic} title={`Karena Anda tertarik pada ${r.topic}`} subtitle="Rumpun jabatan yang Anda pilih sebagai minat" to={`/belajar/jelajah?kategori=${encodeURIComponent(r.topic)}`} items={r.items} />
        ))}
        {lastDone && <CourseRow title={`Karena Anda menyelesaikan ${lastDone.course.title}`} subtitle="Kursus lanjutan dan yang berkaitan" to={`/belajar/jelajah?kategori=${encodeURIComponent(lastDone.course.category)}`} items={afterDone} />}
        <Box>
          <RowHeader
            title="Jelajah per rumpun jabatan"
            subtitle="Pilih rumpun untuk melihat semua kursusnya"
            right={
              <Button variant="subtle" size="sm" px={6} rightIcon={allRumpun ? <IconChevronUp size={16} /> : <IconChevronRight size={16} />} onClick={() => setAllRumpun((x) => !x)}>
                {allRumpun ? 'Ringkas' : 'Lihat semua'}
              </Button>
            }
          />
          {allRumpun ? (
            <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'sm', cols: 2 }, { maxWidth: 420, cols: 1 }]}>
              {rumpunCards}
            </SimpleGrid>
          ) : (
            <Scroller>{rumpunCards}</Scroller>
          )}
        </Box>
        <CourseRow title="Belajar singkat" subtitle="Bisa diselesaikan dalam 2 jam atau kurang" to="/belajar/jelajah?urut=popular" items={withStatus(short)} />
        <CourseRow title="Baru di Portaverse" subtitle="Kursus yang baru diterbitkan" to="/belajar/jelajah?urut=newest" items={withStatus((catalog.data.newest || []).slice(0, 8))} />
        <CourseRow title="Populer di Pelindo Group" subtitle="Paling banyak diikuti pekerja lain" to="/belajar/jelajah?urut=popular" items={withStatus(popular)} />
      </Stack>
    </Container>
  );
}
