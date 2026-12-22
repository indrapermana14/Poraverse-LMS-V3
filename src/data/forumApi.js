// Forum kursus, kelas, dan chapter (catatan user 2026-12-09, fitur 1).
// Satu penyimpanan untuk tiga tingkat; tiap tulisan mencatat tingkatnya:
//   course  = satu forum per kursus, dibaca peserta semua kelasnya
//   class   = satu forum per kelas
//   chapter = satu forum per chapter di sebuah kelas
// Aturan (disetujui 2026-12-09):
// - Forum hanya bisa diisi selama kelas berjalan. Forum kelas dan chapter:
//   dari tanggal mulai sampai tanggal selesai kelas (kelas tanpa tanggal
//   selesai tetap terbuka). Forum kursus: selama ada kelasnya yang berjalan.
//   Di luar itu forum hanya bisa dibaca.
// - Yang boleh menulis: peserta terdaftar (berjalan atau selesai) dan
//   penyelenggara dalam cakupannya (Admin Corpu, Vendor, Subcon kelas itu).
//   Trainer menulis di forum kelas dan chapter yang ia ajar, tanpa bisa
//   menyembunyikan tulisan orang lain (catatan user 2026-12-22).
// - Balasan satu tingkat. Penulis bisa menghapus tulisannya sendiri.
// - Penyelenggara bisa menyembunyikan tulisan dengan alasan.
// - Penulis diberi tahu saat tulisannya dibalas atau disembunyikan.
// - Trainer kelas diberi tahu saat peserta menulis topik baru di forum kelas atau
//   chapter. Balasan antar peserta tidak dikabarkan supaya loncengnya tidak penuh.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { classTrainerIds, entityName, inScope, isPusatRole, trainerOfUser } from './rules';
import { MIN_REASON, notify, notifyTrainers } from './notify';
import { USERS } from './seed';
import { formatDate } from './format';

const wait = () => new Promise((r) => setTimeout(r, 100));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const todayStr = () => dayjs().format('YYYY-MM-DD');
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};

export const FORUM_MAX = 1000;
export const FORUM_MIN_REASON = MIN_REASON;
export const FORUM_LEVELS = {
  course: { label: 'Forum kursus', short: 'forum kursus' },
  class: { label: 'Forum kelas', short: 'forum kelas' },
  chapter: { label: 'Forum chapter', short: 'forum chapter' },
};
const ENROLLED = ['ONGOING', 'COMPLETED'];
const ORGANIZER_KINDS = ['admin', 'vendor', 'subcon'];

// ---------- Data contoh ----------
// Beberapa tulisan di kelas yang sedang diikuti peserta contoh, supaya forum
// tidak kosong saat pertama dibuka. Dibuat sekali (db.sampleFlags.forumSample).
function buildSamplePosts(db) {
  const enr = (db.enrollments || []).find((e) => e.id === 'e1') || (db.enrollments || [])[0];
  const cls = enr && (db.classes || []).find((k) => k.id === enr.classId);
  const course = cls && (db.courses || []).find((c) => c.id === cls.courseId);
  if (!cls || !course) return [];
  const vendor = (db.vendors || []).find((v) => v.id === course.vendorId);
  const organizer = { authorId: 'u-vendor', authorName: 'Rina Kartika', authorKind: 'vendor', authorOrg: vendor?.name || 'Penyelenggara' };
  const andi = { authorId: 'p1', authorName: 'Andi Saputra', authorKind: 'peserta', authorOrg: entityName('e1') };
  const rizky = { authorId: 'p3', authorName: 'Rizky Pratama', authorKind: 'peserta', authorOrg: entityName('e0') };
  const nurul = { authorId: 'p2', authorName: 'Nurul Hidayah', authorKind: 'peserta', authorOrg: entityName('e11') };
  const chapter = (cls.chapters || [])[0];
  const base = { courseId: course.id, hidden: null, deletedAt: null, sample: true };
  const post = (id, level, who, at, text, parentId = null, extra = {}) => ({ id, level, classId: level === 'course' ? null : cls.id, chapterId: level === 'chapter' ? chapter?.id || null : null, parentId, at, text, ...base, ...who, ...extra });
  const rows = [
    post('fp-s1', 'course', nurul, '2026-11-06T09:12:00', 'Apakah materi kursus ini juga berlaku untuk pekerja di terminal penumpang, atau hanya terminal peti kemas?'),
    post('fp-s2', 'course', organizer, '2026-11-06T13:40:00', 'Berlaku untuk keduanya. Contoh kasusnya memang banyak dari terminal peti kemas, tetapi prinsipnya sama.', 'fp-s1'),
    post('fp-s3', 'course', andi, '2026-11-20T16:05:00', 'Saran: akan membantu kalau ada ringkasan satu halaman yang bisa dicetak untuk ditempel di ruang kerja.'),
    post('fp-s4', 'class', rizky, '2026-11-10T08:30:00', 'Untuk kelas ini, post-test bisa diulang berapa kali kalau belum lulus?'),
    post('fp-s5', 'class', organizer, '2026-11-10T10:15:00', 'Jumlah kesempatan tertulis di halaman post-test sebelum Anda mulai mengerjakan. Nilai terbaik yang dipakai.', 'fp-s4'),
    post('fp-s6', 'class', andi, '2026-11-10T11:02:00', 'Terima kasih, saya juga sempat bingung soal ini.', 'fp-s4'),
    post('fp-s7', 'class', nurul, '2026-11-18T19:45:00', 'Ada yang sudah mencoba daftar periksa di chapter 2 di unit kerjanya? Ingin tahu pengalaman rekan-rekan.'),
  ];
  if (chapter) {
    rows.push(
      post('fp-s8', 'chapter', andi, '2026-11-05T20:10:00', 'Di menit awal disebut area terbatas. Apakah tamu perusahaan boleh masuk kalau didampingi petugas?'),
      post('fp-s9', 'chapter', organizer, '2026-11-06T08:20:00', 'Boleh, selama didampingi petugas berwenang dan memakai alat pelindung diri lengkap.', 'fp-s8'),
    );
  }
  return rows;
}

// Balasan contoh dari trainer (sekali), di kelas contoh yang ia ajar.
function addTrainerPosts(d) {
  d.sampleFlags = { ...(d.sampleFlags || {}), forumTrainerSample: true };
  const { id, name, org, trainerId } = USERS.trainer;
  const trainer = { authorId: id, authorName: name, authorKind: 'trainer', authorOrg: org, authorTrainerId: trainerId };
  [
    ['fp-t1', 'fp-s7', '2026-11-19T08:15:00', 'Boleh dibagikan hasilnya di sini. Dari pengalaman saya di lapangan, yang paling sering terlewat adalah memeriksa jalur evakuasi di awal giliran kerja.'],
    ['fp-t2', 'fp-s8', '2026-11-06T09:05:00', 'Tambahan dari saya: tamu juga perlu mendapat penjelasan keselamatan singkat sebelum masuk.'],
  ].forEach(([pid, parentId, at, text]) => {
    const parent = d.forum.posts.find((p) => p.id === parentId && !p.deletedAt && !p.hidden);
    const k = parent && (d.classes || []).find((x) => x.id === parent.classId);
    if (!classTrainerIds(k).includes(trainerId)) return;
    const { level, courseId, classId, chapterId } = parent;
    d.forum.posts.push({ id: pid, level, courseId, classId, chapterId, parentId, at, text, hidden: null, deletedAt: null, sample: true, ...trainer });
  });
}

function ensure() {
  const db = loadDb();
  if (db.forum && db.sampleFlags?.forumSample) {
    if (!db.sampleFlags.forumTrainerSample) mutate(addTrainerPosts);
    return loadDb();
  }
  return mutate((d) => {
    d.forum = d.forum || { posts: [] };
    if (!d.sampleFlags?.forumSample) {
      d.sampleFlags = { ...(d.sampleFlags || {}), forumSample: true };
      const have = new Set(d.forum.posts.map((p) => p.id));
      d.forum.posts.push(...buildSamplePosts(d).filter((p) => !have.has(p.id)));
    }
    if (!d.sampleFlags.forumTrainerSample) addTrainerPosts(d);
    return d;
  });
}

// ---------- Masa forum ----------
// state: OPEN (bisa diisi), UPCOMING (kelas belum mulai), CLOSED (kelas sudah
// selesai), INACTIVE (kelas atau kursus sedang tidak aktif: Freeze, arsip, batal).
export function classForumPeriod(k, course, today = todayStr()) {
  if (!k) return { state: 'CLOSED', from: null, until: null };
  if (k.archived || course?.archived || k.frozen || course?.frozen || k.salesResult?.result === 'CANCELLED') return { state: 'INACTIVE', from: k.startDate || null, until: k.endDate || null };
  if (k.startDate && k.startDate > today) return { state: 'UPCOMING', from: k.startDate, until: k.noEndDate ? null : k.endDate || null };
  if (!k.noEndDate && k.endDate && k.endDate < today) return { state: 'CLOSED', from: k.startDate || null, until: k.endDate };
  return { state: 'OPEN', from: k.startDate || null, until: k.noEndDate ? null : k.endDate || null };
}

export function courseForumPeriod(classes, course, today = todayStr()) {
  const periods = classes.map((k) => classForumPeriod(k, course, today));
  const open = periods.filter((p) => p.state === 'OPEN');
  if (open.length) return { state: 'OPEN', from: null, until: open.some((p) => !p.until) ? null : open.map((p) => p.until).sort().pop() };
  const upcoming = periods.filter((p) => p.state === 'UPCOMING');
  if (upcoming.length) return { state: 'UPCOMING', from: upcoming.map((p) => p.from).sort()[0], until: null };
  const closed = periods.filter((p) => p.state === 'CLOSED');
  if (closed.length) return { state: 'CLOSED', from: null, until: closed.map((p) => p.until).sort().pop() };
  return { state: periods.length ? 'INACTIVE' : 'CLOSED', from: null, until: null };
}

// ---------- Konteks satu forum ----------
function contextOf(db, { level, courseId, classId, chapterId }) {
  if (!FORUM_LEVELS[level]) fail('Forum tidak dikenali.');
  const cls = level === 'course' ? null : (db.classes || []).find((k) => k.id === classId);
  if (level !== 'course' && !cls) fail('Kelas tidak ditemukan.');
  const course = (db.courses || []).find((c) => c.id === (cls?.courseId || courseId));
  if (!course) fail('Kursus tidak ditemukan.');
  const chapterIndex = level === 'chapter' ? (cls.chapters || []).findIndex((c) => c.id === chapterId) : -1;
  if (level === 'chapter' && chapterIndex < 0) fail('Chapter tidak ditemukan.');
  const classes = (db.classes || []).filter((k) => k.courseId === course.id && !k.archived);
  const period = level === 'course' ? courseForumPeriod(classes, course) : classForumPeriod(cls, course);
  return { level, course, cls, classes, chapter: chapterIndex >= 0 ? cls.chapters[chapterIndex] : null, chapterNo: chapterIndex + 1, period };
}

const sameThread = (p, ctx) =>
  p.level === ctx.level &&
  p.courseId === ctx.course.id &&
  (ctx.level === 'course' || p.classId === ctx.cls.id) &&
  (ctx.level !== 'chapter' || p.chapterId === ctx.chapter.id);

// Siapa yang sedang membuka forum dan apa yang boleh ia lakukan.
function viewerOf(db, user, scope, ctx) {
  const guest = { kind: 'guest', member: false, organizer: false, org: '', id: null, name: '' };
  if (!user || !scope?.kind) return guest;
  const { course, cls, classes, level } = ctx;
  if (scope.kind === 'peserta') {
    const mine = (db.enrollments || []).filter((e) => e.userId === user.id && e.courseId === course.id && ENROLLED.includes(e.status));
    return { kind: 'peserta', id: user.id, name: user.name, organizer: false, org: entityName(user.entityId || 'e0'), member: level === 'course' ? mine.length > 0 : mine.some((e) => e.classId === cls.id) };
  }
  if (scope.kind === 'admin') {
    return { kind: 'admin', id: user.id, name: user.name, organizer: true, org: `Admin Corpu ${entityName(user.entityId || 'e0')}`, member: isPusatRole(scope.role) || inScope(scope, course.entityId) };
  }
  if (scope.kind === 'vendor') {
    const vendor = (db.vendors || []).find((v) => v.id === scope.vendorId);
    return { kind: 'vendor', id: user.id, name: user.name, organizer: true, org: vendor?.name || user.org || 'Vendor', member: !!course.vendorId && course.vendorId === scope.vendorId };
  }
  if (scope.kind === 'subcon') {
    const subcon = (db.subcons || []).find((s) => s.id === scope.subconId);
    const own = (k) => !!k?.subconId && k.subconId === scope.subconId;
    return { kind: 'subcon', id: user.id, name: user.name, organizer: true, org: subcon?.name || user.org || 'Subcon', member: level === 'course' ? classes.some(own) : own(cls) };
  }
  if (scope.kind === 'trainer') {
    return { kind: 'trainer', id: user.id, trainerId: scope.trainerId, name: user.name, organizer: false, org: user.org || '', member: level !== 'course' && classTrainerIds(cls).includes(scope.trainerId) };
  }
  return guest;
}

// Kalimat untuk peserta/penyelenggara: kenapa forum bisa atau tidak bisa diisi.
function periodText(ctx) {
  const { period, level, cls } = ctx;
  const d = (v) => formatDate(v);
  const scopeName = level === 'course' ? 'kursus ini' : 'kelas ini';
  if (period.state === 'UPCOMING') return level === 'course' ? `Forum dibuka saat kelas pertama dimulai, ${d(period.from)}.` : `Forum dibuka saat kelas dimulai, ${d(period.from)}.`;
  if (period.state === 'CLOSED') return level === 'course' ? `Forum ditutup karena tidak ada kelas yang sedang berjalan${period.until ? ` sejak ${d(period.until)}` : ''}. Tulisan lama tetap bisa dibaca.` : `Forum ditutup karena kelas sudah selesai pada ${d(period.until)}. Tulisan lama tetap bisa dibaca.`;
  if (period.state === 'INACTIVE') return `Forum ditutup karena ${scopeName} sedang tidak aktif. Tulisan lama tetap bisa dibaca.`;
  if (level === 'course') return period.until ? `Terbuka selama ada kelas yang berjalan, saat ini sampai ${d(period.until)}.` : 'Terbuka selama ada kelas yang berjalan.';
  return cls?.noEndDate || !period.until ? 'Terbuka selama kelas berjalan.' : `Terbuka selama kelas berjalan, sampai ${d(period.until)}.`;
}

function scopeText(ctx) {
  if (ctx.level === 'course') return 'Dibaca peserta semua kelas (batch) kursus ini.';
  if (ctx.level === 'class') return `Untuk peserta dan trainer ${ctx.cls.name || 'kelas ini'}.`;
  return `Untuk peserta dan trainer, khusus chapter ${ctx.chapterNo} di ${ctx.cls.name || 'kelas ini'}.`;
}

const visiblePosts = (db, ctx) => (db.forum?.posts || []).filter((p) => sameThread(p, ctx));

export async function getForum({ user, scope, level, courseId, classId, chapterId }) {
  await wait();
  const db = ensure();
  const ctx = contextOf(db, { level, courseId, classId, chapterId });
  const viewer = viewerOf(db, user, scope, ctx);
  const open = ctx.period.state === 'OPEN';
  const all = visiblePosts(db, ctx);
  const moderator = viewer.organizer && viewer.member;
  const shape = (p) => {
    const mine = !!viewer.id && p.authorId === viewer.id;
    const hidden = !!p.hidden;
    const seeHidden = hidden && (mine || moderator);
    return {
      id: p.id,
      parentId: p.parentId || null,
      at: p.at,
      author: { name: p.authorName, org: p.authorOrg || '', organizer: ORGANIZER_KINDS.includes(p.authorKind), trainer: p.authorKind === 'trainer' },
      mine,
      deleted: !!p.deletedAt,
      hidden,
      hiddenReason: seeHidden ? p.hidden.reason : '',
      hiddenBy: seeHidden ? p.hidden.by : '',
      // Tulisan tersembunyi hanya terbaca oleh penulisnya dan penyelenggara.
      text: p.deletedAt ? '' : hidden && !seeHidden ? '' : p.text,
      canDelete: open && mine && !p.deletedAt && !hidden,
      canHide: moderator && !p.deletedAt && !hidden,
      canUnhide: moderator && hidden && !p.deletedAt,
      sample: !!p.sample,
    };
  };
  const tops = all
    .filter((p) => !p.parentId)
    .map((p) => {
      const replies = all
        .filter((r) => r.parentId === p.id && !r.deletedAt)
        .sort((a, b) => a.at.localeCompare(b.at))
        .map(shape);
      return { ...shape(p), replies, canReply: open && viewer.member && !p.deletedAt && !p.hidden };
    })
    // Tulisan yang dihapus hanya tetap tampil bila masih punya balasan.
    .filter((p) => !p.deleted || p.replies.length > 0)
    .sort((a, b) => b.at.localeCompare(a.at));
  const count = tops.reduce((s, p) => s + (p.deleted ? 0 : 1) + p.replies.length, 0);
  const cannot = !open
    ? ''
    : viewer.member
      ? ''
      : viewer.kind === 'peserta'
        ? level === 'course'
          ? 'Hanya peserta yang terdaftar di salah satu kelas kursus ini yang bisa menulis.'
          : 'Hanya peserta yang terdaftar di kelas ini yang bisa menulis.'
        : viewer.kind === 'trainer'
          ? 'Hanya trainer yang mengajar kelas ini yang bisa menulis.'
          : viewer.organizer
            ? 'Anda bisa membaca forum ini, tetapi kursus ini di luar cakupan Anda.'
            : 'Masuk sebagai peserta terdaftar untuk menulis.';
  return clone({
    level,
    title: FORUM_LEVELS[level].label,
    scopeText: scopeText(ctx),
    state: ctx.period.state,
    periodText: periodText(ctx),
    canPost: open && viewer.member,
    cannotPostText: cannot,
    canModerate: moderator,
    viewer: { kind: viewer.kind, trainer: viewer.kind === 'trainer', organizer: viewer.organizer, name: viewer.name, org: viewer.org },
    posts: tops,
    count,
    hasSample: all.some((p) => p.sample),
  });
}

function excerpt(text, n = 140) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

// Tautan yang dibuka penerima notifikasi, sesuai perannya.
function linkFor(db, post, ctx) {
  if (post.authorKind === 'admin') return `/crpu/kursus/${ctx.course.id}`;
  if (post.authorKind === 'vendor') return '/vendor/kursus';
  if (post.authorKind === 'subcon') return '/subcon';
  if (post.authorKind === 'trainer') return ctx.level === 'chapter' ? `/trainer/kelas/${ctx.cls.id}/chapter/${ctx.chapterNo}` : `/trainer/kelas/${ctx.cls.id}?tab=forum`;
  if (ctx.level !== 'course') {
    const enr = (db.enrollments || []).find((e) => e.userId === post.authorId && e.classId === ctx.cls.id && ENROLLED.includes(e.status));
    if (enr) return `/belajar/kelas/${enr.id}`;
  }
  return `/belajar/kursus/${ctx.course.id}`;
}

// Tulisan trainer dikabarkan ke trainernya, supaya sampai juga di panelnya.
const authorTo = (post) => (post.authorTrainerId ? { category: 'TRAINER', to: `trainer:${post.authorTrainerId}` } : { category: 'KURSUS', to: post.authorId });
const signature = (viewer) => (viewer.organizer ? `${viewer.name} (Penyelenggara)` : viewer.kind === 'trainer' ? `${viewer.name} (Trainer)` : viewer.name);

// Tulisan yang dihapus atau disembunyikan: kabarnya yang belum dibaca trainer ikut ditarik,
// karena kabar itu memuat potongan isinya.
function withdrawNotice(db, postId) {
  db.notifications = (db.notifications || []).filter((n) => n.forumPostId !== postId || Object.values(n.state || {}).some((s) => s.read));
}

const threadName = (ctx) =>
  ctx.level === 'course' ? ctx.course.title : ctx.level === 'class' ? `${ctx.course.title} · ${ctx.cls.name || 'Kelas'}` : `${ctx.course.title} · Chapter ${ctx.chapterNo}: ${ctx.chapter.title}`;

function assertOpenMember(ctx, viewer) {
  if (ctx.period.state !== 'OPEN') fail(periodText(ctx));
  if (!viewer.member) fail(viewer.kind === 'peserta' ? 'Hanya peserta terdaftar yang bisa menulis di forum ini.' : 'Forum ini di luar cakupan Anda.');
}

export async function postForum({ user, scope, level, courseId, classId, chapterId, parentId = null, text }) {
  await wait();
  ensure();
  return mutate((db) => {
    const ctx = contextOf(db, { level, courseId, classId, chapterId });
    const viewer = viewerOf(db, user, scope, ctx);
    assertOpenMember(ctx, viewer);
    const body = String(text || '').trim();
    if (!body) fail('Tulis dulu pertanyaan atau tanggapan Anda.');
    if (body.length > FORUM_MAX) fail(`Tulisan terlalu panjang. Maksimal ${FORUM_MAX} karakter.`);
    let parent = null;
    if (parentId) {
      parent = db.forum.posts.find((p) => p.id === parentId && sameThread(p, ctx));
      // Balasan hanya satu tingkat: membalas sebuah balasan masuk ke tulisan induknya.
      if (parent?.parentId) parent = db.forum.posts.find((p) => p.id === parent.parentId);
      if (!parent || parent.deletedAt || parent.hidden) fail('Tulisan yang dibalas sudah tidak tersedia.');
    }
    // Cegah kirim ganda: tulisan sama dari orang yang sama dalam 10 detik.
    const twin = db.forum.posts.find((p) => p.authorId === viewer.id && sameThread(p, ctx) && (p.parentId || null) === (parent?.id || null) && p.text === body && !p.deletedAt && dayjs().diff(dayjs(p.at), 'second') < 10);
    if (twin) return twin.id;
    const post = {
      id: uid('fp'),
      level,
      courseId: ctx.course.id,
      classId: ctx.cls?.id || null,
      chapterId: ctx.chapter?.id || null,
      parentId: parent?.id || null,
      authorId: viewer.id,
      authorName: viewer.name,
      authorKind: viewer.kind,
      authorOrg: viewer.org,
      ...(viewer.trainerId ? { authorTrainerId: viewer.trainerId } : {}),
      text: body,
      at: now(),
      hidden: null,
      deletedAt: null,
    };
    db.forum.posts.push(post);
    if (parent && parent.authorId && parent.authorId !== viewer.id) {
      notify(db, {
        ...authorTo(parent),
        title: `Tulisan Anda di ${FORUM_LEVELS[level].short} dibalas`,
        subject: threadName(ctx),
        reason: excerpt(body),
        approved: true,
        from: signature(viewer),
        link: linkFor(db, parent, ctx),
      });
    }
    if (!parent && viewer.kind === 'peserta' && ctx.cls) {
      // Pegawai yang mengajar kelas ini dan menulis sebagai peserta tidak dikabari tulisannya sendiri.
      const own = trainerOfUser(db, user)?.id;
      notifyTrainers(
        db,
        ctx.cls,
        { title: `Tulisan baru dari peserta di ${FORUM_LEVELS[level].short}`, subject: threadName(ctx), reason: excerpt(body), approved: true, from: viewer.name, link: linkFor(db, { authorKind: 'trainer' }, ctx), forumPostId: post.id },
        classTrainerIds(ctx.cls).filter((id) => id !== own),
      );
    }
    return post.id;
  });
}

export async function deleteForumPost({ user, scope, id }) {
  await wait();
  ensure();
  return mutate((db) => {
    const post = db.forum.posts.find((p) => p.id === id);
    if (!post || post.deletedAt) fail('Tulisan tidak ditemukan.');
    const ctx = contextOf(db, post);
    const viewer = viewerOf(db, user, scope, ctx);
    if (post.authorId !== viewer.id) fail('Anda hanya bisa menghapus tulisan Anda sendiri.');
    if (ctx.period.state !== 'OPEN') fail('Forum sudah ditutup, tulisan tidak bisa dihapus lagi.');
    if (post.hidden) fail('Tulisan ini sedang disembunyikan penyelenggara.');
    post.deletedAt = now();
    withdrawNotice(db, post.id);
    return true;
  });
}

// Penyelenggara menyembunyikan (hidden: true, alasan wajib) atau menampilkan lagi.
export async function setForumPostHidden({ user, scope, id, hidden, reason }) {
  await wait();
  ensure();
  return mutate((db) => {
    const post = db.forum.posts.find((p) => p.id === id);
    if (!post || post.deletedAt) fail('Tulisan tidak ditemukan.');
    const ctx = contextOf(db, post);
    const viewer = viewerOf(db, user, scope, ctx);
    if (!viewer.organizer || !viewer.member) fail('Hanya penyelenggara kursus ini yang bisa menyembunyikan tulisan.');
    if (!hidden) {
      post.hidden = null;
      return false;
    }
    const why = String(reason || '').trim();
    if (why.length < MIN_REASON) fail(`Tulis alasan minimal ${MIN_REASON} karakter supaya penulis tahu apa yang perlu diperbaiki.`);
    post.hidden = { by: viewer.name, byOrg: viewer.org, reason: why, at: now() };
    withdrawNotice(db, post.id);
    if (post.authorId && post.authorId !== viewer.id) {
      notify(db, {
        ...authorTo(post),
        title: `Tulisan Anda di ${FORUM_LEVELS[post.level].short} disembunyikan`,
        subject: threadName(ctx),
        reason: why,
        from: `${viewer.name} (Penyelenggara)`,
        link: linkFor(db, post, ctx),
      });
    }
    return true;
  });
}
