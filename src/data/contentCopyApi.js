// Menyalin satu chapter atau satu tes ke kelas lain di kursus yang sama.
// Penulisan tetap lewat saveContent supaya aturan kunci materi, tanda "diubah
// Vendor/Admin", dan perubahan status mengikuti editor materi.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { saveContent } from './api';
import { CONTENT_STATUS, canEditContent, inScope } from './rules';

const wait = (ms = 80) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

const ACTOR = { subcon: 'Subcon', vendor: 'Vendor', admin: 'Admin Corpu' };
const TEST_KEY = { pre: 'preTest', post: 'postTest' };
const TEST_LABEL = { pre: 'pre-test', post: 'post-test' };
const isAdmin = (role, scope) => role === 'admin' || scope?.kind === 'admin';

// Kelas milik pengguna ini: sama dengan cakupan daftar materi kelas.
function ownsClass(db, k, scope) {
  const course = db.courses.find((c) => c.id === k.courseId);
  if (!course) return false;
  if (scope?.kind === 'admin') return inScope(scope, course.entityId);
  if (scope?.kind === 'vendor') return course.vendorId === scope.vendorId;
  if (scope?.kind === 'subcon') return k.subconId === scope.subconId;
  return false;
}

// Alasan kelas tidak bisa menerima salinan; null bila bisa.
function blocked(db, k, role, kind) {
  const course = db.courses.find((c) => c.id === k.courseId);
  if (k.archived || course?.archived) return 'Kelas sudah diarsipkan.';
  if (TEST_KEY[kind] && !k[TEST_KEY[kind]]) return `Kelas ini tidak memakai ${TEST_LABEL[kind]}.`;
  if (canEditContent(k, role)) return null;
  if (role === 'subcon') return k.contentStatus === 'WAITING_VENDOR' ? 'Sudah dikirim ke Vendor, materinya terkunci.' : 'Materi sudah dikonfirmasi Vendor.';
  if (k.contentStatus === 'READY') return 'Materi sudah dikonfirmasi dan dipakai peserta.';
  return 'Subcon masih menyusun materi kelas ini.';
}

// Kelas lain di kursus yang sama yang terlihat oleh pengguna, beserta bisa-tidaknya disalin.
export async function getCopyTargets({ classId, role, scope, kind = 'chapter' }) {
  await wait();
  const db = loadDb();
  const src = db.classes.find((x) => x.id === classId);
  if (!src) fail('Kelas tidak ditemukan.');
  return clone(
    db.classes
      .filter((k) => k.courseId === src.courseId && k.id !== src.id && ownsClass(db, k, scope))
      .map((k) => {
        const reason = blocked(db, k, role, kind);
        return {
          id: k.id,
          name: k.name,
          statusLabel: CONTENT_STATUS[k.contentStatus]?.label || '',
          statusColor: CONTENT_STATUS[k.contentStatus]?.color || 'gray',
          chapterCount: (k.chapters || []).length,
          questionCount: TEST_KEY[kind] ? (k[TEST_KEY[kind]]?.questions || []).length : null,
          eligible: !reason,
          reason,
          // Materi yang sudah siap langsung dipakai peserta; hanya Admin yang bisa sampai sini.
          live: !reason && k.contentStatus === 'READY',
        };
      }),
  );
}

const reid = (q, i) => ({ ...q, id: `${uid('q')}${i}` });

// `kind`: 'chapter' (dengan `chapter`) atau 'pre' / 'post' (dengan `test`).
// Chapter selalu ditambahkan di akhir. Soal tes ditambahkan, atau menggantikan
// soal yang ada bila `replace` (durasi ikut disalin). Mengembalikan hasil per kelas.
export async function copyContentToClasses({ classId, role, scope, kind = 'chapter', chapter, test, targetIds = [], replace = false }) {
  await wait();
  const src = loadDb().classes.find((x) => x.id === classId);
  if (!src) fail('Kelas sumber tidak ditemukan.');
  if (!ownsClass(loadDb(), src, scope)) fail('Anda tidak punya akses ke kelas ini.');
  if (!targetIds.length) fail('Pilih minimal satu kelas tujuan.');
  if (kind === 'chapter' ? !chapter : !test) fail('Tidak ada isi yang disalin.');
  const actor = isAdmin(role, scope) ? ACTOR.admin : ACTOR[role] || 'Sistem';
  const results = [];

  for (const targetId of targetIds) {
    const db = loadDb();
    const k = db.classes.find((x) => x.id === targetId);
    const name = k?.name || 'Kelas';
    try {
      if (!k || k.courseId !== src.courseId || k.id === src.id) fail('Kelas tujuan harus kelas lain di kursus yang sama.');
      if (!ownsClass(db, k, scope)) fail('Anda tidak punya akses ke kelas ini.');
      const reason = blocked(db, k, role, kind);
      if (reason) fail(reason);

      const chapters = clone(k.chapters || []);
      let note = '';
      if (kind === 'chapter') {
        const copy = clone(chapter);
        chapters.push({ ...copy, id: uid('ch'), editedByVendor: null, questions: copy.questions ? copy.questions.map(reid) : copy.questions });
        note = `Chapter "${chapter.title || 'Tanpa nama'}" dari ${src.name}`;
        await saveContent({ classId: k.id, role, chapters });
      } else {
        const key = TEST_KEY[kind];
        const current = clone(k[key]);
        const copied = clone(test.questions || []).map(reid);
        const next = replace
          ? { ...current, questions: copied, durationMinutes: test.durationMinutes || current.durationMinutes }
          : { ...current, questions: [...(current.questions || []), ...copied] };
        note = `${copied.length} soal ${TEST_LABEL[kind]} dari ${src.name}${replace ? ' (menggantikan soal sebelumnya)' : ''}`;
        await saveContent({ classId: k.id, role, chapters, [key]: next });
      }
      mutate((d) => {
        const t = d.classes.find((x) => x.id === k.id);
        if (!t.contentHistory) t.contentHistory = [];
        t.contentHistory.push({ at: now(), actor, by: isAdmin(role, scope) ? null : scope?.userName || null, action: 'Menyalin dari kelas lain', note });
      });
      results.push({ id: targetId, name, ok: true });
    } catch (err) {
      results.push({ id: targetId, name, ok: false, message: err.userMessage || 'Gagal menyalin. Coba lagi.' });
    }
  }
  return results;
}
