// Banner Beranda Portaverse: siapa melihat dan siapa mengelola.
// - Pengelola: Superadmin dan Admin Corpu Pusat (tambah, ubah, urutkan,
//   nonaktifkan). Admin Corpu Entitas hanya melihat.
// - Penonton: semua pegawai di Beranda Portaverse.
// - Banner langsung terbit saat disimpan (tanpa draft); tayang mengikuti masa
//   tayang. Tidak ada hapus: banner dinonaktifkan, atau berakhir sendiri.
import dayjs from 'dayjs';
import { BANNER_IMAGE, BANNER_LIMITS, bannerState, buildBanners } from './bannerData';
import { loadDb, mutate, uid } from './db';
import { entityName, isPusatRole } from './rules';
import { ROLE_LABELS } from './seed';

const wait = () => new Promise((r) => setTimeout(r, 120));
const stamp = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const todayIso = () => dayjs().format('YYYY-MM-DD');
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};
const VERSION = 2;

// Data lama (sebelum fitur ini atau sebelum revisi 2026-12-15) mendapat contoh baru sekali.
function banners(db) {
  if (!db.portalBanners || db.portalBannersVersion !== VERSION) {
    db.portalBanners = buildBanners();
    db.portalBannersVersion = VERSION;
  }
  return db.portalBanners;
}

const enrich = (b) => ({ ...b, state: bannerState(b) });
const byOrder = (a, b) => (a.order || 0) - (b.order || 0);

// Beranda Portaverse: banner yang sedang tayang, urut sesuai atur pengelola.
export async function getPortalBanners() {
  await wait();
  const db = loadDb();
  const rows = banners(db)
    .map(enrich)
    .filter((b) => b.state === 'LIVE')
    .sort(byOrder)
    .slice(0, BANNER_LIMITS.live);
  return structuredClone(rows);
}

// Hitungan tayang: tidak memicu muat ulang layar lain.
export function recordBannerEvent(id, event) {
  if (event !== 'view') return;
  mutate((db) => {
    const b = banners(db).find((x) => x.id === id);
    if (b) b.views = (b.views || 0) + 1;
  });
}

// ---------- Sisi pengelola ----------
const canManage = (scope) => scope?.kind === 'admin' && isPusatRole(scope.role);

export async function getBannerAdmin({ scope } = {}) {
  await wait();
  if (scope?.kind !== 'admin') fail('Halaman ini untuk Superadmin dan Admin Corpu.');
  const db = loadDb();
  return structuredClone({ rows: banners(db).map(enrich).sort(byOrder), canManage: canManage(scope) });
}

function adminRow(db, scope, id) {
  if (!canManage(scope)) fail('Hanya Superadmin dan Admin Corpu Pusat yang mengelola banner.');
  return banners(db).find((b) => b.id === id) || fail('Banner tidak ditemukan.');
}

// data: { title, description, organizer, from, until, image: { id, name, width, height, bytes } }
export async function saveBanner({ user, scope, id, data }) {
  await wait();
  return mutate((db) => {
    if (!canManage(scope)) fail('Hanya Superadmin dan Admin Corpu Pusat yang mengelola banner.');
    const row = id ? adminRow(db, scope, id) : null;
    if (row?.status === 'INACTIVE') fail('Banner nonaktif tidak bisa diubah. Aktifkan lagi dulu.');
    const title = (data.title || '').trim();
    const description = (data.description || '').trim();
    const organizer = (data.organizer || '').trim();
    const image = data.image;
    // Banner contoh boleh tetap memakai gambar bawaannya sampai gambarnya diganti.
    if (!image?.id && !row?.sample) fail('Unggah gambar banner.');
    if (image?.id && (image.width < BANNER_IMAGE.minWidth || image.height < BANNER_IMAGE.minHeight)) fail(`Gambar minimal ${BANNER_IMAGE.minWidth} × ${BANNER_IMAGE.minHeight} piksel.`);
    if (!title) fail('Isi judul banner.');
    if (title.length > BANNER_LIMITS.title) fail(`Judul maksimal ${BANNER_LIMITS.title} karakter.`);
    if (description.length > BANNER_LIMITS.description) fail(`Keterangan maksimal ${BANNER_LIMITS.description} karakter.`);
    if (!organizer) fail('Isi penyelenggara.');
    if (organizer.length > BANNER_LIMITS.organizer) fail(`Penyelenggara maksimal ${BANNER_LIMITS.organizer} karakter.`);
    const from = data.from || todayIso();
    const until = data.until || null;
    if (!until) fail('Isi tanggal berakhir tayang.');
    if (until < from) fail('Tanggal berakhir tayang harus sesudah tanggal mulai.');

    const now = stamp();
    const value = { title, description, organizer, from, until, updatedAt: now };
    if (image?.id) Object.assign(value, { image, sample: null });
    if (row) {
      Object.assign(row, value);
      return 'SAVED';
    }
    const list = banners(db);
    const by = { id: user.id, name: user.name, role: ROLE_LABELS[user.role], org: entityName(scope.entityId) };
    // Banner baru tampil paling depan.
    list.forEach((b) => {
      b.order = (b.order || 0) + 1;
    });
    list.push({ id: uid('bn'), order: 1, status: 'PUBLISHED', views: 0, inactive: null, createdBy: by, createdAt: now, ...value });
    return 'PUBLISHED';
  });
}

export async function setBannerActive({ user, scope, id, active, reason = '' }) {
  await wait();
  return mutate((db) => {
    const b = adminRow(db, scope, id);
    if (active) {
      if (b.status !== 'INACTIVE') fail('Banner ini tidak sedang nonaktif.');
      b.status = 'PUBLISHED';
      b.inactive = null;
    } else {
      if (b.status === 'INACTIVE') fail('Banner ini sudah nonaktif.');
      if (reason.trim().length < 10) fail('Tulis alasan minimal 10 karakter.');
      b.status = 'INACTIVE';
      b.inactive = { at: stamp(), by: `${user.name} · ${ROLE_LABELS[user.role]}`, reason: reason.trim() };
    }
    b.updatedAt = stamp();
    return true;
  });
}

// Geser urutan tampil satu langkah (dir -1 = lebih depan), ditukar dengan banner tayang terdekat.
export async function moveBanner({ scope, id, dir }) {
  await wait();
  return mutate((db) => {
    adminRow(db, scope, id);
    const list = banners(db).sort(byOrder);
    list.forEach((b, n) => {
      b.order = n + 1;
    });
    const live = list.filter((b) => bannerState(b) === 'LIVE');
    const k = live.findIndex((b) => b.id === id);
    const other = live[k + (dir < 0 ? -1 : 1)];
    if (k < 0 || !other) return false;
    [live[k].order, other.order] = [other.order, live[k].order];
    return true;
  });
}
