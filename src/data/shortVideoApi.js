// Video singkat: aturan siapa mengirim, siapa melihat, dan siapa mengelola
// (jawaban BPO 2026-12-09, docs/decisions/2026-12-09-video-singkat.md).
// - Pengirim: Admin Corpu, Vendor, peserta (ulasan kelas yang sudah selesai).
// - Sasaran: Admin Pusat dan Vendor bebas memilih; Admin Entitas hanya entitasnya
//   dan turunannya; video peserta hanya untuk entitas dan rumpun jabatan yang sama.
// - Pengelola: Admin Pusat semua video; Admin Entitas video entitasnya dan turunannya.
// - Persetujuan (keputusan user 2026-12-28): video Admin langsung tayang; video peserta dan
//   Vendor menunggu Admin Corpu entitas pengirim, Admin Pusat, atau Superadmin.
// - Tidak ada hapus fisik: Admin menonaktifkan, atau masa tayang habis.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { positionOf } from './growthApi';
import { learner } from './learner';
import { notify } from './notify';
import { RUMPUN_NAMES } from './orgData';
import { descendantIds, entityName, inScope, isPusatRole } from './rules';
import { ROLE_LABELS } from './seed';
import { PROCESS_SECONDS, VIDEO_KINDS, VIDEO_LIMITS, VIDEO_SOURCES, buildShortVideos, needsReapproval, videoEnd, videoState } from './shortVideoData';

const wait = () => new Promise((r) => setTimeout(r, 120));
const stamp = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const todayIso = () => dayjs().format('YYYY-MM-DD');
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};

// Data lama (sebelum fitur ini) mendapat contoh video sekali.
function videos(db) {
  if (!db.shortVideos) db.shortVideos = buildShortVideos();
  return db.shortVideos;
}

const viewerOf = (user) => ({ id: user.id, entityId: user.entityId, rumpun: positionOf(user.id).rumpun });

// Video peserta: entitas dan rumpun harus sama persis dengan pengirimnya.
// Video Admin/Vendor: sasaran kosong berarti semua; entitas mencakup turunannya.
export function canSee(v, person) {
  const a = v.audience || {};
  if (v.source === 'PESERTA') return a.entityIds?.[0] === person.entityId && a.rumpun?.[0] === person.rumpun;
  const entityOk = !a.entityIds?.length || a.entityIds.some((e) => descendantIds(e).includes(person.entityId));
  return entityOk && (!a.rumpun?.length || a.rumpun.includes(person.rumpun));
}

export function audienceText(v) {
  const a = v.audience || {};
  if (v.source === 'PESERTA') return `${entityName(a.entityIds?.[0])} · rumpun ${a.rumpun?.[0] || '-'}`;
  const parts = [...(a.entityIds || []).map((e) => `${entityName(e)} dan turunannya`), ...(a.rumpun || []).map((r) => `rumpun ${r}`)];
  return parts.join(', ') || 'Semua pegawai';
}

function enrich(db, v) {
  const course = v.courseId ? db.courses.find((c) => c.id === v.courseId) : null;
  const cls = v.classId ? db.classes.find((k) => k.id === v.classId) : null;
  return {
    ...v,
    state: videoState(v),
    endsAt: videoEnd(v),
    courseTitle: course?.title || null,
    className: cls?.name || null,
    // Kursus yang diarsipkan tetap disebut di video, tetapi tidak ditautkan.
    courseOpen: !!course && course.status === 'PUBLISHED' && !course.archived && !course.frozen,
    rejection: v.status === 'REJECTED' ? (v.rejections || []).slice(-1)[0] || null : null,
    ownerName: entityName(v.ownerEntityId),
    audienceText: audienceText(v),
  };
}

const order = (a, b) => Number(b.pinned) - Number(a.pinned) || (b.publishedAt || '').localeCompare(a.publishedAt || '');

// Kelas yang sudah diselesaikan peserta dan belum pernah diulasnya.
function reviewable(db, userId) {
  const mine = videos(db).filter((v) => v.createdBy.id === userId && v.source === 'PESERTA' && v.status !== 'INACTIVE');
  return db.enrollments
    .filter((e) => e.userId === userId && e.status === 'COMPLETED')
    .map((e) => {
      const course = db.courses.find((c) => c.id === e.courseId);
      const cls = db.classes.find((k) => k.id === e.classId);
      return course ? { value: e.classId, label: `${course.title}${cls ? ` · ${cls.name}` : ''}`, courseId: course.id, completedAt: e.completedAt, reviewed: mine.some((v) => v.classId === e.classId) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || ''));
}

// ---------- Sisi peserta ----------
export async function getShortVideoFeed({ user = learner() } = {}) {
  await wait();
  const db = loadDb();
  const person = viewerOf(user);
  const all = videos(db).map((v) => enrich(db, v));
  return structuredClone({
    feed: all.filter((v) => v.state === 'LIVE' && canSee(v, person)).sort(order),
    mine: all.filter((v) => v.createdBy.id === user.id).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')),
    reviewable: reviewable(db, user.id),
    viewer: { entityName: entityName(person.entityId), rumpun: person.rumpun },
  });
}

// Hitungan tonton: tidak memicu muat ulang layar lain.
export function recordShortVideoEvent(id, event) {
  const field = { view: 'views', complete: 'completes', course: 'courseClicks' }[event];
  if (!field) return;
  mutate((db) => {
    const v = videos(db).find((x) => x.id === id);
    if (v) v[field] = (v[field] || 0) + 1;
  });
}

// ---------- Sisi pengelola (Admin Corpu dan Vendor) ----------
const manages = (scope, v) => (scope.kind === 'admin' ? inScope(scope, v.ownerEntityId) : scope.kind === 'vendor' && v.vendorId === scope.vendorId);
// Admin hanya mengubah isi video buatan Admin di cakupannya; video Vendor dan
// peserta hanya bisa ditonton, disematkan, dan dinonaktifkan.
const editable = (scope, v) => manages(scope, v) && v.source === (scope.kind === 'admin' ? 'ADMIN' : 'VENDOR') && v.status !== 'INACTIVE';

const UNDECIDED = ['PENDING', 'REJECTED'];
export const pendingVideos = (db, scope) => (scope?.kind === 'admin' ? videos(db).filter((v) => v.status === 'PENDING' && manages(scope, v)).length : 0);

export async function getShortVideoAdmin({ scope } = {}) {
  await wait();
  if (!['admin', 'vendor'].includes(scope?.kind)) fail('Halaman ini untuk Admin Corpu dan Vendor.');
  const db = loadDb();
  const rows = videos(db)
    .filter((v) => manages(scope, v))
    .map((v) => ({ ...enrich(db, v), editable: editable(scope, v), canToggle: scope.kind === 'admin' && !UNDECIDED.includes(v.status), canDecide: scope.kind === 'admin' && v.status === 'PENDING' }))
    // Yang menunggu keputusan selalu di atas.
    .sort((a, b) => Number(b.status === 'PENDING') - Number(a.status === 'PENDING') || (b.updatedAt || '').localeCompare(a.updatedAt || ''));
  const mineCourse = (c) => scope.kind === 'admin' || c.vendorId === scope.vendorId;
  const courses = db.courses.filter((c) => c.status === 'PUBLISHED' && !c.archived && mineCourse(c));
  return structuredClone({
    rows,
    courses: courses.map((c) => ({ value: c.id, label: c.title })),
    classes: db.classes.filter((k) => !k.archived && courses.some((c) => c.id === k.courseId)).map((k) => ({ value: k.id, label: k.name, courseId: k.courseId })),
    storage: { bytes: rows.reduce((s, v) => s + (v.file?.size || 0), 0), files: rows.filter((v) => v.file).length },
  });
}

function actor(user, scope) {
  if (scope.kind === 'admin') return { source: 'ADMIN', ownerEntityId: scope.entityId, vendorId: null, createdBy: { id: user.id, name: user.name, role: ROLE_LABELS[user.role], org: entityName(scope.entityId) } };
  if (scope.kind === 'vendor') {
    const vendor = loadDb().vendors.find((x) => x.id === scope.vendorId);
    if (!vendor) fail('Data Vendor tidak ditemukan.');
    if (vendor.status === 'INACTIVE') fail('Vendor nonaktif tidak bisa mengirim video.');
    return { source: 'VENDOR', ownerEntityId: vendor.entityId, vendorId: vendor.id, createdBy: { id: user.id, name: user.name, role: 'Vendor', org: vendor.name } };
  }
  return { source: 'PESERTA', ownerEntityId: user.entityId, vendorId: null, createdBy: { id: user.id, name: user.name, role: 'Peserta', org: user.org } };
}

// data: { title, caption, kind, courseId, classId, audience, from, until, file, poster, seconds, consent }
export async function saveShortVideo({ user, scope, id, data, publish }) {
  await wait();
  if (!user) fail('Masuk dulu untuk mengirim video.');
  return mutate((db) => {
    const who = actor(user, scope);
    const row = id ? videos(db).find((v) => v.id === id) : null;
    const learnerVideo = who.source === 'PESERTA';
    // Peserta hanya memperbaiki videonya yang ditolak.
    const allowed = row && (learnerVideo ? row.source === 'PESERTA' && row.createdBy.id === user.id && row.status === 'REJECTED' : editable(scope, row));
    if (id && !allowed) fail('Video ini tidak bisa Anda ubah.');

    const title = (data.title || '').trim();
    const caption = (data.caption || '').trim();
    if (!title) fail('Isi judul video.');
    if (title.length > VIDEO_LIMITS.title) fail(`Judul maksimal ${VIDEO_LIMITS.title} karakter.`);
    if (caption.length > VIDEO_LIMITS.caption) fail(`Keterangan maksimal ${VIDEO_LIMITS.caption} karakter.`);
    const file = data.file || row?.file || null;
    if (!file && !row?.sample) fail('Unggah berkas video dulu.');
    if (file && (file.size > VIDEO_LIMITS.bytes || (file.duration || 0) > VIDEO_LIMITS.seconds)) fail('Video melebihi batas durasi atau ukuran.');

    let { kind, courseId = null, classId = null } = data;
    let audience = { entityIds: data.audience?.entityIds || [], rumpun: data.audience?.rumpun || [] };
    let { from = null, until = null } = data;
    if (learnerVideo) {
      // Ulasan: wajib untuk kelas yang sudah selesai, sasaran dan masa tayang ditetapkan sistem.
      const pick = reviewable(db, user.id).find((r) => r.value === classId) || fail('Pilih kelas yang sudah Anda selesaikan.');
      if (pick.reviewed && row?.classId !== classId) fail('Anda sudah mengirim video ulasan untuk kelas ini.');
      kind = 'REVIEW';
      courseId = pick.courseId;
      audience = { entityIds: [user.entityId], rumpun: [positionOf(user.id).rumpun] };
      from = todayIso();
      until = null;
      if (!publish) fail('Video ulasan harus dikirim untuk disetujui.');
    } else {
      if (!VIDEO_KINDS[kind]) fail('Pilih jenis video.');
      if (courseId) {
        const course = db.courses.find((c) => c.id === courseId && c.status === 'PUBLISHED');
        if (!course || (who.source === 'VENDOR' && course.vendorId !== who.vendorId)) fail(who.source === 'VENDOR' ? 'Pilih kursus milik Vendor Anda.' : 'Pilih kursus yang sudah terbit.');
        if (classId && !db.classes.some((k) => k.id === classId && k.courseId === courseId)) fail('Kelas tidak termasuk kursus tersebut.');
      } else classId = null;
      if (audience.rumpun.some((r) => !RUMPUN_NAMES.includes(r))) fail('Rumpun jabatan tidak dikenal.');
      // Admin Entitas: hanya entitasnya dan turunannya; kosong berarti seluruh cakupannya.
      if (who.source === 'ADMIN' && !isPusatRole(scope.role)) {
        if (audience.entityIds.some((e) => !inScope(scope, e))) fail('Sasaran entitas di luar cakupan Anda.');
        if (!audience.entityIds.length) audience.entityIds = [scope.entityId];
      }
      from = from || todayIso();
      if (until && until < from) fail('Tanggal berakhir harus sesudah tanggal mulai.');
    }
    if (publish && !data.consent) fail('Centang pernyataan izin orang yang tampil di video.');

    const now = stamp();
    const value = { title, caption, kind, courseId, classId, audience, from, until, consent: !!data.consent, updatedAt: now };
    if (data.file) Object.assign(value, { file: data.file, poster: data.poster || null, seconds: data.file.duration || 0, sample: false });
    // Peserta dan Vendor: menunggu persetujuan, termasuk bila isi video yang sudah tayang diganti.
    const submit = who.source !== 'ADMIN' && (row?.status === 'PUBLISHED' ? needsReapproval(row, data) : publish);
    // Sematan dilepas, supaya batas video tersemat tidak terlampaui saat video ini disetujui lagi.
    if (submit) Object.assign(value, { status: 'PENDING', submittedAt: now, pinned: false });
    const goLive = who.source === 'ADMIN' && publish && row?.status !== 'PUBLISHED';
    if (goLive) {
      // Berkas baru "diolah" sebentar sebelum tayang (tiruan proses di server).
      Object.assign(value, { status: 'PUBLISHED', publishedAt: now, readyAt: dayjs().add(file && !row?.sample ? PROCESS_SECONDS : 0, 'second').format('YYYY-MM-DDTHH:mm:ss') });
    }
    if (row) Object.assign(row, value);
    else
      db.shortVideos = [
        { id: uid('sv'), ...who, cover: Math.floor(Math.random() * 8), poster: null, file: null, sample: false, seconds: 0, pinned: false, status: 'DRAFT', publishedAt: null, readyAt: null, createdAt: now, inactive: null, views: 0, completes: 0, courseClicks: 0, rejections: [], ...value },
        ...videos(db),
      ];
    if (submit) {
      const vid = row?.id || db.shortVideos[0].id;
      notify(db, { category: 'KURSUS', to: `admin:${who.ownerEntityId}`, title: `Video singkat ${VIDEO_SOURCES[who.source]} menunggu persetujuan`, subject: title, from: `${who.createdBy.name} · ${who.createdBy.org}`, link: `/crpu/video-singkat?tinjau=${vid}` });
    }
    return submit ? 'PENDING' : goLive ? 'PUBLISHED' : 'SAVED';
  });
}

const senderTarget = (v) => (v.source === 'VENDOR' ? `vendor:${v.vendorId}` : v.createdBy.id);
const senderLink = (v) => (v.source === 'VENDOR' ? '/vendor/video-singkat' : v.source === 'PESERTA' ? '/belajar/video?tab=saya' : '/crpu/video-singkat');

// Setujui dan tayangkan, atau tolak dengan alasan. Masa tayang video peserta mulai saat disetujui.
export async function decideShortVideo({ user, scope, id, approve, reason = '' }) {
  await wait();
  return mutate((db) => {
    const v = adminRow(db, scope, id);
    if (v.status !== 'PENDING') fail('Video ini sudah diputuskan.');
    const by = `${ROLE_LABELS[user.role]} · ${entityName(scope.entityId)}`;
    const now = stamp();
    if (approve) {
      if (v.until && v.until < todayIso()) fail('Tanggal berakhir video ini sudah lewat. Tolak dengan alasan supaya pengirim memperbaruinya.');
      Object.assign(v, { status: 'PUBLISHED', publishedAt: now, readyAt: now });
      if (v.source === 'PESERTA') v.from = todayIso();
    } else {
      if (reason.trim().length < 10) fail('Tulis alasan minimal 10 huruf.');
      Object.assign(v, { status: 'REJECTED', rejections: [...(v.rejections || []), { at: now, by, reason: reason.trim() }] });
    }
    Object.assign(v, { decidedAt: now, decidedBy: by, updatedAt: now });
    const title = !approve ? 'Video singkat Anda ditolak, bisa diperbaiki dan dikirim ulang' : videoState(v) === 'SCHEDULED' ? 'Video singkat Anda disetujui dan terjadwal' : 'Video singkat Anda disetujui dan tayang';
    notify(db, { category: 'KURSUS', to: senderTarget(v), title, subject: v.title, reason: reason.trim(), approved: approve, from: by, link: senderLink(v) });
    return v.status;
  });
}

function adminRow(db, scope, id) {
  if (scope?.kind !== 'admin') fail('Hanya Admin Corpu yang bisa melakukan ini.');
  const v = videos(db).find((x) => x.id === id) || fail('Video tidak ditemukan.');
  if (!inScope(scope, v.ownerEntityId)) fail('Video ini milik entitas di luar cakupan Anda.');
  return v;
}

// Nonaktifkan (soft delete) atau aktifkan lagi. Berkas video tetap tersimpan.
export async function setShortVideoActive({ user, scope, id, active, reason = '' }) {
  await wait();
  return mutate((db) => {
    const v = adminRow(db, scope, id);
    const by = `${ROLE_LABELS[user.role]} · ${entityName(scope.entityId)}`;
    if (active) {
      if (v.status !== 'INACTIVE') fail('Video ini tidak sedang nonaktif.');
      v.status = v.publishedAt ? 'PUBLISHED' : 'DRAFT';
      v.inactive = null;
    } else {
      if (v.status === 'INACTIVE') fail('Video ini sudah nonaktif.');
      if (UNDECIDED.includes(v.status)) fail('Video ini belum tayang.');
      if (reason.trim().length < 10) fail('Tulis alasan minimal 10 karakter.');
      v.status = 'INACTIVE';
      v.pinned = false;
      v.inactive = { at: stamp(), by, reason: reason.trim() };
      if (v.createdBy.id !== user.id)
        notify(db, { category: 'KURSUS', to: senderTarget(v), title: 'Video singkat Anda dinonaktifkan', subject: v.title, reason: reason.trim(), from: by, link: senderLink(v) });
    }
    v.updatedAt = stamp();
    return true;
  });
}

export async function pinShortVideo({ scope, id, pinned }) {
  await wait();
  return mutate((db) => {
    const v = adminRow(db, scope, id);
    if (pinned) {
      if (videoState(v) !== 'LIVE') fail('Hanya video yang sedang tayang yang bisa disematkan.');
      const count = videos(db).filter((x) => x.pinned && inScope(scope, x.ownerEntityId) && videoState(x) === 'LIVE').length;
      if (count >= VIDEO_LIMITS.pinned) fail(`Maksimal ${VIDEO_LIMITS.pinned} video disematkan. Lepas salah satu dulu.`);
    }
    v.pinned = !!pinned;
    return true;
  });
}
