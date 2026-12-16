// Panduan LMS berbentuk halaman dokumentasi: bilah cari, daftar artikel di kiri,
// isi di tengah, dan "Di halaman ini" di kanan. Dibuka di tab baru dari ikon buku.
// Isi di guideContent.js, gambar di public/panduan (scripts/panduan-gambar.mjs).
import { withTutorial } from '@/modules/tour/tours';
import { useEffect, useRef, useState } from 'react';
import { Accordion, ActionIcon, Affix, Anchor, Badge, Box, Breadcrumbs, Button, Drawer, Group, Image, Kbd, Menu, Modal, SegmentedControl, SimpleGrid, Stack, Table, Text, TextInput, Transition, UnstyledButton } from '@mantine/core';
import { useWindowScroll } from '@mantine/hooks';
import { IconArrowLeft, IconArrowRight, IconAlertTriangle, IconArrowUp, IconBook2, IconBulb, IconCalendarEvent, IconCertificate, IconCheck, IconChecklist, IconChevronDown, IconChevronRight, IconExternalLink, IconFilePlus, IconForms, IconKey, IconMenu2, IconReportAnalytics, IconSchool, IconSearch, IconSettings, IconUsers, IconWallet, IconZoomIn, IconRocket } from '@tabler/icons-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCurrentUser } from '@/data/hooks';
import BlobImage from '@/components/BlobImage';
import { GUIDES } from './guideContent';
import { guideFor } from './resolve';
import SwimLane, { actorColor, articleSteps, usesProcess } from './SwimLane';
import { MODULE_FLOWS, moduleSteps } from './guideModules';

const ICONS = { mulai: IconRocket, kursus: IconSchool, pengajuan: IconFilePlus, kelola: IconSettings, berjalan: IconCalendarEvent, review: IconChecklist, eval3: IconReportAnalytics, sppd: IconUsers, materi: IconBook2, mitra: IconUsers, sertifikat: IconCertificate, wallet: IconWallet, laporan: IconReportAnalytics, akses: IconKey, isian: IconForms, bantuan: IconBulb };
const HEADER = 68;
const NARROW = '@media (max-width: 1024px)';
const SECTION = { scrollMarginTop: HEADER + 20, paddingTop: 28 };
const H2 = ({ children }) => (
  <Text component="h2" sx={{ fontSize: 21, fontWeight: 700, margin: '0 0 12px' }}>
    {children}
  </Text>
);

export function Flow({ steps }) {
  return (
    <Box component="ol" sx={{ display: 'flex', flexWrap: 'wrap', gap: 10, listStyle: 'none', margin: 0, padding: 0 }}>
      {steps.map(([who, label], i) => (
        <Box component="li" key={i} sx={{ display: 'flex', alignItems: 'center', gap: 10, '@media (max-width: 600px)': { width: '100%', flexDirection: 'column', gap: 4, '& .flow-arrow': { transform: 'rotate(90deg)' } } }}>
          <Box sx={{ border: `2px solid ${actorColor(who)}`, borderRadius: 12, padding: '10px 14px', minWidth: 130, textAlign: 'center', background: '#fff', '@media (max-width: 600px)': { width: '100%' } }}>
            <Text size="xs" weight={700} sx={{ color: actorColor(who) }}>
              {who}
            </Text>
            <Text size="sm" weight={600}>
              {label}
            </Text>
          </Box>
          {i < steps.length - 1 && <IconArrowRight size={20} color="#868E96" className="flow-arrow" aria-hidden />}
        </Box>
      ))}
    </Box>
  );
}

const Num = ({ n }) => (
  <Box sx={{ width: 28, height: 28, borderRadius: 28, background: '#E8590C', color: '#fff', fontWeight: 700, textAlign: 'center', lineHeight: '28px', flexShrink: 0 }}>{n}</Box>
);

function Shot({ id, src, shot, onZoom }) {
  return (
    <Box component="section" id={id} sx={SECTION}>
      <H2>{shot.title}</H2>
      <UnstyledButton onClick={() => onZoom({ src, title: shot.title })} sx={{ display: 'block', width: '100%', position: 'relative' }} aria-label={`Perbesar gambar: ${shot.title}`}>
        <Image src={src} alt={`Gambar halaman: ${shot.title}`} radius="md" styles={{ image: { border: '1px solid #E4E8EE' } }} />
        <Badge leftSection={<IconZoomIn size={12} />} color="dark" variant="filled" sx={{ position: 'absolute', right: 10, bottom: 10, textTransform: 'none' }}>
          Klik untuk memperbesar
        </Badge>
      </UnstyledButton>
      <Text size="sm" color="dimmed" mt="sm" mb="xs">
        Nomor di gambar sama dengan nomor di bawah ini:
      </Text>
      <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        {shot.marks.map(([, title, text], i) => (
          <Group key={title + i} noWrap align="flex-start" spacing="sm" p="sm" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
            <Num n={i + 1} />
            <Box>
              <Text weight={700} size="sm">
                {title}
              </Text>
              <Text size="sm">{text}</Text>
            </Box>
          </Group>
        ))}
      </SimpleGrid>
    </Box>
  );
}


// Penanda isian: kata di lencana sama dengan keterangan di bawah judul bagian.
const KIND = { W: ['Wajib', 'red'], K: ['Wajib bila', 'orange'], O: ['Opsional', 'gray'], A: ['Otomatis', 'teal'] };
const KIND_HELP = { W: 'harus diisi', K: 'wajib pada kondisi tertentu', O: 'boleh dikosongkan', A: 'diisi sistem' };
const LINE = { border: '1px solid #E4E8EE', borderRadius: 12, overflow: 'hidden', '& > * + *': { borderTop: '1px solid #E4E8EE' } };

const SHOW = { all: () => true, must: (x) => x[1] === 'W' || x[1] === 'K', rule: (x) => !!x[3] };

// Ringkasan isian wajib per form, dihitung dari data isian yang sama.
function MustList({ forms }) {
  const names = (k) => forms.flatMap((x) => x.fields.filter((y) => y[1] === k));
  return (
    <>
      <Text size="sm" mb="sm">
        <b>{names('W').length} isian selalu wajib</b> dan <b>{names('K').length} isian wajib pada kondisi tertentu</b>. Klik judul bagian untuk penjelasannya.
      </Text>
      <Box sx={LINE}>
        {forms.map((x, i) => {
          const w = x.fields.filter((y) => y[1] === 'W');
          const k = x.fields.filter((y) => y[1] === 'K');
          return (
            <Box key={x.title} p="md">
              <Anchor href={`#isian-${i + 1}`} weight={700} size="sm">{x.title}</Anchor>
              {w.length > 0 && <Text size="sm" mt={4}><Badge size="sm" color="red" sx={{ textTransform: 'none' }}>Wajib</Badge> {w.map((y) => y[0]).join(', ')}</Text>}
              {k.map((y) => (
                <Text key={y[0]} size="sm" mt={4}><Badge size="sm" color="orange" sx={{ textTransform: 'none' }}>Wajib bila</Badge> <b>{y[0]}:</b> {y[3]}</Text>
              ))}
              {!w.length && !k.length && <Text size="sm" mt={4} color="dimmed">Semua isian opsional.</Text>}
            </Box>
          );
        })}
      </Box>
    </>
  );
}

function FormFields({ topicId, id, form, show, copied, onZoom }) {
  const fields = form.fields.filter(SHOW[show]);
  const src = form.shot && `/panduan/${form.shot.topic ? `${form.shot.topic}-${form.shot.n}` : `${topicId}-${id}`}.jpg`;
  return (
    <Box component="section" id={id} sx={SECTION}>
      <H2>{form.title}</H2>
      {src && (
        <UnstyledButton mb="sm" onClick={() => onZoom({ src, title: form.title })} sx={{ display: 'block', width: '100%' }} aria-label={`Perbesar gambar: ${form.title}`}>
          {form.shot.topic ? (
            <Image src={src} alt={`Gambar form ${form.title}`} radius="md" styles={{ image: { border: '1px solid #E4E8EE', maxHeight: 420, objectPosition: 'top' } }} />
          ) : (
            <Box sx={{ background: '#EEF2F6', borderRadius: 12, padding: 16, textAlign: 'center' }}>
              <img src={src} alt={`Gambar form ${form.title}`} style={{ maxWidth: '100%', maxHeight: 520, borderRadius: 8, boxShadow: '0 2px 12px rgba(16,24,40,.12)' }} />
            </Box>
          )}
        </UnstyledButton>
      )}
      {!fields.length && <Text size="sm" color="dimmed">Tidak ada isian yang cocok dengan saringan.</Text>}
      <Group spacing="md" mb="sm">
        {Object.keys(KIND).filter((k) => fields.some((x) => x[1] === k)).map((k) => (
          <Group key={k} spacing={6}>
            <Badge color={KIND[k][1]} sx={{ textTransform: 'none' }}>{KIND[k][0]}</Badge>
            <Text size="xs" color="dimmed">{KIND_HELP[k]}</Text>
          </Group>
        ))}
      </Group>
      <Box sx={LINE}>
        {fields.map(([name, kind, how, rule, example]) => (
          <Box key={name} p="md" sx={{ display: 'grid', gridTemplateColumns: '220px minmax(0, 1fr)', gap: '6px 20px', '@media (max-width: 768px)': { gridTemplateColumns: '1fr' } }}>
            <Box>
              <Text weight={700} size="sm" mb={4}>{name}</Text>
              <Badge color={KIND[kind][1]} sx={{ textTransform: 'none' }}>{KIND[kind][0]}</Badge>
              {copied?.includes(name) && <Badge ml={4} color="blue" variant="outline" sx={{ textTransform: 'none' }}>Disalin</Badge>}
            </Box>
            <Box>
              <Text size="sm">{how}</Text>
              {rule && <Text size="sm" mt={4}><b>Aturan:</b> {rule}</Text>}
              {example && <Text size="sm" mt={4} color="dimmed">Contoh: {example}</Text>}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// "Lihat Kamus isian: …" di tabel proses menjadi tautan ke artikelnya.
function SeeLink({ text, topics, href }) {
  const to = topics.find((t) => text.includes(t.title));
  return to ? <Anchor component={Link} to={href(to.id)} size="sm">{text}</Anchor> : <Text size="sm">{text}</Text>;
}

function Process({ rows, topics, href }) {
  return (
    <Box sx={LINE}>
      {rows.map(([who, act, result, other], i) => (
        <Group key={i} noWrap align="flex-start" spacing="md" p="md">
          <Num n={i + 1} />
          <Box sx={{ flexGrow: '1 !important', minWidth: 0 }}>
            <Text size="xs" weight={700} sx={{ color: actorColor(who) }}>{who}</Text>
            <Text weight={700}>{act}</Text>
            {result && <Text size="sm">Hasil: {result}</Text>}
            {other && <SeeLink text={other.startsWith('Lihat') ? other : `Catatan: ${other}`} topics={topics} href={href} />}
          </Box>
        </Group>
      ))}
    </Box>
  );
}

const Pairs = ({ rows, left, right, icon }) => (
  <Box sx={LINE}>
    {rows.map(([a, b]) => (
      <Box key={a} p="md" sx={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '6px 20px', '@media (max-width: 768px)': { gridTemplateColumns: '1fr' } }}>
        <Group noWrap align="flex-start" spacing={8}>
          {icon}
          <Text size="sm" weight={700}>{left} {a}</Text>
        </Group>
        <Text size="sm"><b>{right}</b> {b}</Text>
      </Box>
    ))}
  </Box>
);

// Bagian dari Kelola Tutorial: video (tautan) dan langkah bergambar.
export function Extra({ topic, onZoom }) {
  return (
    <>
      {topic.video && (
        <Box component="section" id="video" sx={SECTION}>
          <H2>Video</H2>
          <Button component="a" href={topic.video} target="_blank" rel="noreferrer" variant="default" rightIcon={<IconExternalLink size={16} />}>
            Tonton video
          </Button>
        </Box>
      )}
      {topic.steps?.length > 0 && (
        <Box component="section" id="langkah" sx={SECTION}>
          <H2>Langkah-langkah</H2>
          <Box sx={LINE}>
            {topic.steps.map((s, i) => (
              <Group key={i} noWrap align="flex-start" spacing="md" p="md">
                <Num n={i + 1} />
                <Box sx={{ flexGrow: '1 !important', minWidth: 0 }}>
                  <Text weight={700}>{s.title}</Text>
                  <Text size="sm" sx={{ whiteSpace: 'pre-wrap' }}>{s.text}</Text>
                  {s.image && <BlobImage id={s.image.id} alt={`Gambar langkah: ${s.title}`} onClick={(src) => onZoom?.({ src, title: s.title })} />}
                </Box>
              </Group>
            ))}
          </Box>
        </Box>
      )}
    </>
  );
}

const slug = (i) => `bagian-${i + 1}`;
const searchText = (t) => JSON.stringify([t.title, t.intro, t.shots.map((s) => [s.title, s.marks]), t.table, t.tips, t.process, t.forms, t.rules, t.checks, t.errors, t.faq, t.steps]).toLowerCase();

function SearchBox({ guide, href, big }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const ref = useRef(null);
  // "/" memindahkan kursor ke kotak cari, seperti situs dokumentasi lain.
  useEffect(() => {
    if (big) return undefined;
    const onKey = (e) => {
      if (e.key !== '/' || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
      e.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [big]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length ? guide.topics.filter((t) => words.every((w) => searchText(t).includes(w))) : [];
  return (
    <Box sx={{ position: 'relative', width: '100%', maxWidth: 640, margin: big ? '0 auto' : undefined }}>
      <TextInput
        ref={ref}
        size={big ? 'lg' : 'md'}
        icon={<IconSearch size={18} />}
        rightSection={big ? null : <Kbd size="xs">/</Kbd>}
        placeholder={big ? 'Cari bantuan, mis. sertifikat, top up, revisi' : 'Ketik kata kunci'}
        aria-label="Cari panduan"
        value={q}
        onChange={(e) => setQ(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setQ('');
          if (e.key === 'Enter' && found[0]) {
            navigate(href(found[0].id));
            setQ('');
          }
        }}
      />
      {words.length > 0 && (
        <Box sx={{ position: 'absolute', zIndex: 30, top: 'calc(100% + 6px)', left: 0, right: 0, background: '#fff', color: '#101828', border: '1px solid #E4E8EE', borderRadius: 12, boxShadow: '0 12px 32px rgba(16,24,40,.16)', maxHeight: 360, overflowY: 'auto', textAlign: 'left' }}>
          {found.map((t) => (
            <UnstyledButton key={t.id} component={Link} to={href(t.id)} onClick={() => setQ('')} sx={{ display: 'block', padding: '10px 16px', borderBottom: '1px solid #EEF1F5', '&:hover, &:focus-visible': { background: '#EAF3FB' } }}>
              <Text weight={600} size="sm">
                {t.title}
              </Text>
              <Text size="xs" color="dimmed" lineClamp={1}>
                {t.intro}
              </Text>
            </UnstyledButton>
          ))}
          {!found.length && (
            <Text size="sm" color="dimmed" p="md">
              Tidak ada artikel yang cocok.
            </Text>
          )}
        </Box>
      )}
    </Box>
  );
}

function Nav({ groups, topic, href, onPick }) {
  return (
    <Box component="nav" aria-label="Daftar artikel" p="md">
      {groups.map((g) => (
        <Box key={g.key} mb="lg">
          <Text size="xs" weight={700} color="dimmed" mb={6} px={10} sx={{ letterSpacing: 1.2, textTransform: 'uppercase' }}>
            {g.name}
          </Text>
          {g.topics.map((t) => {
            const active = t.id === topic?.id;
            return (
              <UnstyledButton key={t.id} component={Link} to={href(t.id)} onClick={onPick} aria-current={active ? 'page' : undefined} sx={(th) => ({ display: 'flex', gap: 10, alignItems: 'baseline', padding: '8px 10px', borderRadius: 8, background: active ? th.colors.pelindo[0] : undefined, '&:hover': { background: active ? undefined : '#F2F4F7' } })}>
                <Box sx={(th) => ({ width: 6, height: 6, borderRadius: 6, flexShrink: 0, position: 'relative', top: -2, background: active ? th.colors.pelindo[7] : '#CED4DA' })} />
                <Text size="sm" weight={active ? 700 : 500} color={active ? 'pelindo.8' : undefined}>
                  {t.title}
                </Text>
              </UnstyledButton>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}

// Diagram alur per modul di halaman depan: pilih modul, klik kotak untuk membuka artikelnya.
function ModuleDiagrams({ groups, topics, href }) {
  const list = groups.filter((g) => MODULE_FLOWS[g.key]);
  const [key, setKey] = useState(list[0]?.key);
  const g = list.find((x) => x.key === key) || list[0];
  if (!g) return null;
  return (
    <Box>
      <H2>Diagram alur per modul</H2>
      <Group spacing={8} mb="sm">
        {list.map((x) => (
          <Button key={x.key} size="xs" radius="xl" variant={x.key === g.key ? 'filled' : 'default'} onClick={() => setKey(x.key)} aria-pressed={x.key === g.key}>
            {x.name}
          </Button>
        ))}
      </Group>
      <Text size="sm" color="dimmed" mb="sm">
        {MODULE_FLOWS[g.key].intro} Klik kotak untuk membuka artikelnya.
      </Text>
      <SwimLane steps={moduleSteps(g.key, topics, href)} label={`Diagram modul ${g.name}`} />
    </Box>
  );
}

function Home({ guide, groups, href }) {
  return (
    <>
      <Box sx={{ background: 'linear-gradient(135deg, #04294F 0%, #063A66 45%, #0B5FA5 100%)', color: '#fff', padding: '72px 24px 64px', textAlign: 'center', '@media (max-width: 600px)': { padding: '44px 16px' } }}>
        <Badge variant="outline" size="lg" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.5)', textTransform: 'none' }}>
          Panduan {guide.name}
        </Badge>
        <Text component="h1" sx={{ fontSize: 42, fontWeight: 800, lineHeight: 1.15, margin: '16px 0 10px', '@media (max-width: 600px)': { fontSize: 30 } }}>
          Ada yang bisa kami bantu?
        </Text>
        <Text size="lg" mb="xl" sx={{ opacity: 0.85 }}>
          {guide.hello}
        </Text>
        <SearchBox guide={guide} href={href} big />
      </Box>
      <Box sx={{ maxWidth: 1120, margin: '0 auto', padding: '40px 24px 64px', '@media (max-width: 600px)': { padding: '28px 16px 48px' } }}>
        <ModuleDiagrams groups={groups} topics={guide.topics} href={href} />
        <Box mt={40}>
          <H2>Pilih kategori</H2>
          <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            {groups.map((g) => {
              const Icon = ICONS[g.key] || IconBook2;
              return (
                <Box key={g.key} p="lg" sx={{ background: '#fff', border: '1px solid #E4E8EE', borderRadius: 14 }}>
                  <Icon size={34} stroke={1.5} color="#0B5FA5" />
                  <Text weight={700} size="lg" mt={8}>
                    {g.name}
                  </Text>
                  <Text size="sm" color="dimmed" mb="sm">
                    {g.desc}
                  </Text>
                  <Stack spacing={6}>
                    {g.topics.map((t) => (
                      <Anchor key={t.id} component={Link} to={href(t.id)} size="sm" weight={500}>
                        {t.title}
                      </Anchor>
                    ))}
                  </Stack>
                </Box>
              );
            })}
          </SimpleGrid>
        </Box>
      </Box>
    </>
  );
}

function Article({ role, topic, topics, group, related, prev, next, href }) {
  const [zoom, setZoom] = useState(null);
  const [show, setShow] = useState('all');
  const [current, setCurrent] = useState('alur');
  const mod = MODULE_FLOWS[group.key];
  const toc = [['alur', 'Diagram alur'], ...(mod ? [['modul', `Diagram modul ${group.name}`]] : []), ...(topic.video ? [['video', 'Video']] : []), ...(topic.steps?.length ? [['langkah', 'Langkah-langkah']] : []), ...(topic.process ? [['proses', 'Proses bisnis']] : []), ...topic.shots.map((s, i) => [slug(i), s.title]), ...(topic.checks && topic.forms ? [['wajib', 'Daftar isian wajib']] : []), ...(topic.forms || []).map((x, i) => [`isian-${i + 1}`, x.title]), ...(topic.rules ? [['aturan', 'Aturan dan kondisi']] : []), ...(topic.checks || []).map((x, i) => [`validasi-${i + 1}`, x.title]), ...(topic.table ? [['arti', topic.table[0]]] : []), ...(topic.errors ? [['kesalahan', 'Pesan kesalahan dan solusinya']] : []), ...(topic.faq ? [['tanya', 'Tanya jawab']] : []), ...(topic.tips ? [['tips', 'Tips']] : [])];
  // Tandai bagian yang sedang dibaca di "Di halaman ini".
  useEffect(() => {
    const ids = toc.map(([id]) => id);
    const onScroll = () => setCurrent([...ids].reverse().find((id) => document.getElementById(id)?.getBoundingClientRect().top < 160) || ids[0]);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic]);
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 220px', gap: 40, maxWidth: 1180, margin: '0 auto', padding: '32px 32px 64px', '@media (max-width: 1280px)': { gridTemplateColumns: 'minmax(0, 1fr)' }, '@media (max-width: 600px)': { padding: '20px 16px 48px' } }}>
      <Box component="article" sx={{ minWidth: 0 }}>
        <Breadcrumbs separator={<IconChevronRight size={14} />} sx={{ flexWrap: 'wrap', rowGap: 4 }}>
          <Anchor component={Link} to={href()} size="sm">
            Panduan
          </Anchor>
          <Text size="sm" color="dimmed">
            {group.name}
          </Text>
          <Text size="sm">{topic.title}</Text>
        </Breadcrumbs>
        <Text component="h1" sx={{ fontSize: 34, fontWeight: 800, lineHeight: 1.2, margin: '16px 0 10px', '@media (max-width: 600px)': { fontSize: 27 } }}>
          {topic.title}
        </Text>
        <Text size="lg" mb="md" sx={{ color: '#475467' }}>
          {topic.intro}
        </Text>
        <Button component="a" href={withTutorial(topic.path, topic.id, role)} target="_blank" rel="noreferrer" variant="light" rightIcon={<IconExternalLink size={16} />}>
          Coba langsung di aplikasi
        </Button>
        <Box component="section" id="alur" sx={SECTION}>
          <H2>Diagram alur</H2>
          <Text size="sm" color="dimmed" mb="sm">
            Satu jalur untuk setiap pelaku. Ikuti panah dari kiri ke kanan; kotak bergaris putus-putus adalah cabang atau pengecualian.
            {usesProcess(topic) ? ' Nomor kotak sama dengan nomor di Proses bisnis.' : ''}
          </Text>
          <SwimLane steps={articleSteps(topic)} label={`Diagram alur ${topic.title}`} />
        </Box>
        {mod && (
          <Box component="section" id="modul" sx={SECTION}>
            <H2>Diagram modul {group.name}</H2>
            <Text size="sm" color="dimmed" mb="sm">
              {mod.intro} Kotak bertanda Artikel ini adalah posisi artikel ini; klik kotak lain untuk membuka artikelnya.
            </Text>
            <SwimLane steps={moduleSteps(group.key, topics, href, topic.id)} label={`Diagram modul ${group.name}`} />
          </Box>
        )}
        <Extra topic={topic} onZoom={setZoom} />
        {topic.process && (
          <Box component="section" id="proses" sx={SECTION}>
            <H2>Proses bisnis</H2>
            <Process rows={topic.process} topics={topics} href={href} />
          </Box>
        )}
        {topic.shots.map((s, i) => (
          <Shot key={i} id={slug(i)} shot={s} src={`/panduan/${topic.id}-${i + 1}.jpg`} onZoom={setZoom} />
        ))}
        {topic.checks && topic.forms && (
          <Box component="section" id="wajib" sx={SECTION}>
            <H2>Daftar isian wajib</H2>
            <MustList forms={topic.forms} />
            {topic.copied && <Text size="sm" mt="sm">Isian bertanda <b>Disalin</b> sudah terisi dari kelas terakhir dan boleh diubah.</Text>}
            <Text size="sm" weight={600} mt="lg" mb={6}>Tampilkan penjelasan isian:</Text>
            <SegmentedControl value={show} onChange={setShow} data={[{ value: 'all', label: 'Semua' }, { value: 'must', label: 'Wajib saja' }, { value: 'rule', label: 'Punya aturan' }]} />
          </Box>
        )}
        {topic.forms?.map((x, i) => (
          <FormFields key={x.title} topicId={topic.id} id={`isian-${i + 1}`} form={x} show={show} copied={topic.copied} onZoom={setZoom} />
        ))}
        {topic.rules && (
          <Box component="section" id="aturan" sx={SECTION}>
            <H2>Aturan dan kondisi</H2>
            <Pairs rows={topic.rules} left="Bila:" right="Maka:" />
          </Box>
        )}
        {topic.checks?.map((x, i) => (
          <Box component="section" key={x.title} id={`validasi-${i + 1}`} sx={SECTION}>
            <H2>{x.title}</H2>
            <Box sx={LINE}>
              {x.rows.map(([name, when, message]) => (
                <Box key={name + when} p="md" sx={{ display: 'grid', gridTemplateColumns: '180px 1fr 1.2fr', gap: '4px 20px', '@media (max-width: 768px)': { gridTemplateColumns: '1fr' } }}>
                  <Text size="sm" weight={700}>{name}</Text>
                  <Text size="sm"><b>Ditolak bila:</b> {when}</Text>
                  <Text size="sm" color="dimmed">Tampil: {message}</Text>
                </Box>
              ))}
            </Box>
          </Box>
        ))}
        {topic.table && (
          <Box component="section" id="arti" sx={SECTION}>
            <H2>{topic.table[0]}</H2>
            <Box sx={{ overflowX: 'auto', border: '1px solid #E4E8EE', borderRadius: 12 }}>
              <Table verticalSpacing={12} horizontalSpacing="md">
                <tbody>
                  {topic.table[1].map(([a, b]) => (
                    <tr key={a}>
                      <td>
                        <Text size="sm" weight={700}>
                          {a}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm">{b}</Text>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Box>
          </Box>
        )}
        {topic.errors && (
          <Box component="section" id="kesalahan" sx={SECTION}>
            <H2>Pesan kesalahan dan solusinya</H2>
            <Pairs rows={topic.errors} right="Solusi:" icon={<IconAlertTriangle size={18} color="#E8590C" style={{ flexShrink: 0 }} />} />
          </Box>
        )}
        {topic.faq && (
          <Box component="section" id="tanya" sx={SECTION}>
            <H2>Tanya jawab</H2>
            <Accordion variant="contained">
              {topic.faq.map(([q, a]) => (
                <Accordion.Item key={q} value={q}>
                  <Accordion.Control><Text weight={600} size="sm">{q}</Text></Accordion.Control>
                  <Accordion.Panel><Text size="sm">{a}</Text></Accordion.Panel>
                </Accordion.Item>
              ))}
            </Accordion>
          </Box>
        )}
        {topic.tips && (
          <Box component="section" id="tips" sx={SECTION}>
            <Box p="md" sx={{ background: '#FFF9DB', borderLeft: '4px solid #F59F00', borderRadius: 8 }}>
              <Group spacing={8} mb={4}>
                <IconBulb size={20} color="#E67700" />
                <Text weight={700}>Tips</Text>
              </Group>
              {topic.tips.map((t) => (
                <Text size="sm" key={t}>
                  • {t}
                </Text>
              ))}
            </Box>
          </Box>
        )}
        {related.length > 0 && (
          <Box mt={40} pt="lg" sx={{ borderTop: '1px solid #E4E8EE' }}>
            <H2>Artikel terkait</H2>
            {related.map((t) => (
              <UnstyledButton key={t.id} component={Link} to={href(t.id)} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 4px', borderBottom: '1px solid #E4E8EE', '&:hover': { background: '#F8FAFC' } }}>
                <Text>{t.title}</Text>
                <IconChevronRight size={18} color="#98A2B3" />
              </UnstyledButton>
            ))}
          </Box>
        )}
        <SimpleGrid cols={2} mt={32} breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
          {prev ? (
            <UnstyledButton component={Link} to={href(prev.id)} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12, '&:hover': { borderColor: '#0B5FA5' } }}>
              <Group spacing={6}>
                <IconArrowLeft size={14} />
                <Text size="xs" color="dimmed">
                  Sebelumnya
                </Text>
              </Group>
              <Text weight={600}>{prev.title}</Text>
            </UnstyledButton>
          ) : (
            <span />
          )}
          {next && (
            <UnstyledButton component={Link} to={href(next.id)} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12, textAlign: 'right', '&:hover': { borderColor: '#0B5FA5' } }}>
              <Group spacing={6} position="right">
                <Text size="xs" color="dimmed">
                  Berikutnya
                </Text>
                <IconArrowRight size={14} />
              </Group>
              <Text weight={600}>{next.title}</Text>
            </UnstyledButton>
          )}
        </SimpleGrid>
      </Box>
      <Box component="aside" sx={{ position: 'sticky', top: HEADER + 24, alignSelf: 'start', maxHeight: `calc(100vh - ${HEADER + 48}px)`, overflowY: 'auto', '@media (max-width: 1280px)': { display: 'none' } }}>
        <Text size="xs" weight={700} color="dimmed" mb={8} sx={{ letterSpacing: 1, textTransform: 'uppercase' }}>
          Di halaman ini
        </Text>
        <Stack spacing={6} sx={{ borderLeft: '2px solid #E4E8EE', paddingLeft: 14 }}>
          {toc.map(([id, label]) => (
            <Anchor key={id} href={`#${id}`} size="sm" weight={current === id ? 700 : 400} color={current === id ? 'pelindo.7' : 'dimmed'} aria-current={current === id ? 'location' : undefined}>
              {label}
            </Anchor>
          ))}
        </Stack>
      </Box>
      <Modal opened={!!zoom} onClose={() => setZoom(null)} size="95%" centered title={<Text weight={700}>{zoom?.title}</Text>}>
        <Box sx={{ overflow: 'auto' }}>{zoom && <img src={zoom.src} alt={zoom.title} style={{ width: '100%', minWidth: 900 }} />}</Box>
      </Modal>
    </Box>
  );
}

// Pilih panduan peran lain. Hanya mengganti isi Panduan, bukan peran aktif di aplikasi.
// Artikel yang sedang dibaca tetap terbuka bila peran tujuan juga punya.
function RoleMenu({ role, name, topicId, position = 'bottom-end' }) {
  return (
    <Menu position={position} width={240} shadow="md" withinPortal zIndex={300}>
      <Menu.Target>
        <Button compact radius="xl" px={14} rightIcon={<IconChevronDown size={16} />} aria-label={`Panduan ${name}. Ganti peran`}>
          {name}
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Lihat panduan untuk</Menu.Label>
        {Object.entries(GUIDES).map(([key, g]) => {
          const keep = topicId && guideFor(key).topics.some((t) => t.id === topicId);
          return (
            <Menu.Item key={key} component={Link} to={`/panduan?peran=${key}${keep ? `&topik=${topicId}` : ''}`} aria-current={key === role || undefined} rightSection={key === role ? <IconCheck size={16} color="#0B5FA5" /> : null} sx={key === role ? { fontWeight: 700 } : undefined}>
              {g.name}
            </Menu.Item>
          );
        })}
      </Menu.Dropdown>
    </Menu>
  );
}

export default function GuidePage() {
  const user = useCurrentUser();
  const [params] = useSearchParams();
  const [menu, setMenu] = useState(false);
  const [scroll, scrollTo] = useWindowScroll();
  // Peran mengikuti tautan, supaya tautan Panduan tetap membuka isi yang sama walau
  // peran aktif sudah berganti atau pengguna sudah keluar.
  const asked = params.get('peran');
  const role = Object.keys(GUIDES).includes(asked) ? asked : user?.role || 'peserta';
  const guide = guideFor(role);
  const href = (id) => `/panduan?peran=${role}${id ? `&topik=${id}` : ''}`;
  const { groups } = guide;
  const ordered = groups.flatMap((g) => g.topics);
  const index = ordered.findIndex((t) => t.id === params.get('topik'));
  const topic = ordered[index];
  const group = groups.find((g) => g.topics.includes(topic));

  useEffect(() => {
    document.title = topic ? `${topic.title} · Panduan LMS` : `Panduan ${guide.name} · LMS`;
    window.scrollTo(0, 0);
  }, [topic?.id, role]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Box sx={{ minHeight: '100vh', background: topic ? '#fff' : '#F8FAFC' }}>
      <Box component="header" sx={{ position: 'sticky', top: 0, zIndex: 20, height: HEADER, background: '#fff', borderBottom: '1px solid #E4E8EE', display: 'flex', alignItems: 'center', gap: 16, padding: '0 24px', '@media (max-width: 600px)': { padding: '0 12px', gap: 8 } }}>
        <ActionIcon size={40} variant="subtle" color="gray" onClick={() => setMenu(true)} aria-label="Buka daftar artikel" sx={{ display: 'none', [NARROW]: { display: 'flex' } }}>
          <IconMenu2 size={22} />
        </ActionIcon>
        <UnstyledButton component={Link} to={href()} sx={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <Box sx={{ width: 34, height: 34, borderRadius: 10, background: '#0B5FA5', color: '#fff', fontWeight: 800, fontSize: 19, lineHeight: '34px', textAlign: 'center' }}>p</Box>
          <Box sx={{ '@media (max-width: 600px)': { display: 'none' } }}>
            <Text weight={700} sx={{ lineHeight: 1.1 }}>
              Portaverse Learning
            </Text>
            <Text size="xs" color="dimmed">
              Pusat Panduan
            </Text>
          </Box>
        </UnstyledButton>
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', minWidth: 0 }}>
          {/* Halaman depan sudah punya kotak cari besar. */}
          {topic && <SearchBox guide={guide} href={href} />}
        </Box>
        {/* Di ponsel, pilihan peran ada di daftar artikel supaya kotak cari tidak terhimpit. */}
        <Group spacing="sm" noWrap sx={{ flexShrink: 0, '@media (max-width: 768px)': { display: 'none' } }}>
          <RoleMenu role={role} name={guide.name} topicId={topic?.id} />
          <Text size="sm" color="dimmed">
            {ordered.length} artikel
          </Text>
        </Group>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
        <Box sx={{ width: 290, flexShrink: 0, position: 'sticky', top: HEADER, height: `calc(100vh - ${HEADER}px)`, overflowY: 'auto', borderRight: '1px solid #E4E8EE', background: '#fff', [NARROW]: { display: 'none' } }}>
          <Nav groups={groups} topic={topic} href={href} />
        </Box>
        <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
          {topic ? (
            <Article key={topic.id} role={role} topic={topic} topics={ordered} group={group} related={group.topics.filter((t) => t !== topic)} prev={ordered[index - 1]} next={ordered[index + 1]} href={href} />
          ) : (
            <Home guide={guide} groups={groups} href={href} />
          )}
        </Box>
      </Box>
      <Affix position={{ bottom: 20, right: 20 }}>
        <Transition transition="slide-up" mounted={scroll.y > 500}>
          {(styles) => (
            <ActionIcon size={46} radius="xl" variant="filled" color="pelindo" style={styles} onClick={() => scrollTo({ y: 0 })} aria-label="Kembali ke atas">
              <IconArrowUp size={22} />
            </ActionIcon>
          )}
        </Transition>
      </Affix>
      <Drawer opened={menu} onClose={() => setMenu(false)} size={300} padding={0} title={<Text weight={700} p="md">Daftar artikel</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
        <Box px="md" pb="sm">
          <RoleMenu role={role} name={guide.name} topicId={topic?.id} position="bottom-start" />
        </Box>
        <Nav groups={groups} topic={topic} href={href} onPick={() => setMenu(false)} />
      </Drawer>
    </Box>
  );
}
