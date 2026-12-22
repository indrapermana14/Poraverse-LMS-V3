// Analitik mengajar di Dashboard Panel Trainer (catatan user 2026-12-22): jam, kelas, dan
// peserta per tahun dan per bulan, serta status belajar pesertanya. Kelas dihitung pada bulan
// selesainya, dengan aturan yang sama seperti kartu Jam mengajar (isTaught).
import dayjs from 'dayjs';
import { classParticipants } from './opsApi';
import { classTotalMinutes, classTrainerIds, entityName } from './rules';
import { isTaught, skillClasses } from './trainerSkills';

const blank = () => ({ minutes: 0, classes: 0, participants: 0 });
const add = (sum, x) => {
  sum.minutes += x.minutes;
  sum.classes += x.classes;
  sum.participants += x.participants;
};

// Isi contoh kelas riwayat: materinya dibagi dari lama mengajar, pesertanya sebanyak jumlah tercatat.
function pastDetail(db, k, today) {
  const parts = [`Pengantar ${k.courseTitle}`, 'Materi inti dan studi kasus', 'Praktik dan pembahasan', 'Rangkuman dan tanya jawab'];
  const titles = k.minutes < 120 ? [parts[0], parts[1]] : k.minutes < 240 ? parts.slice(0, 3) : parts;
  const each = Math.floor(k.minutes / titles.length / 15) * 15;
  const chapters = titles.map((title, i) => ({ id: `${k.id}-c${i + 1}`, title, minutes: i === 1 ? k.minutes - each * (titles.length - 1) : each }));
  const people = classParticipants(db, { ...k, chapters, seatsTaken: k.participants }, today);
  return { chapters, people: people.map((p) => ({ id: p.id, name: p.name, nipp: p.nipp, entity: entityName(p.entityId), completed: p.status === 'COMPLETED' })) };
}

export function teachingAnalytics(db, t) {
  const today = dayjs().format('YYYY-MM-DD');
  const thisYear = dayjs().year();
  const learners = []; // satu baris per peserta per kelas
  const entries = (t.baseHistory || []).map((h) => ({ ...h, classes: 1, done: true }));
  const people = (k) => classParticipants(db, k, today).filter((p) => !['REJECTED', 'CANCELLED'].includes(p.status));
  const joined = {}; // jumlah peserta per kelas
  let undated = 0;
  let notReady = 0;
  (db.classes || [])
    .filter((k) => classTrainerIds(k).includes(t.id))
    .forEach((k) => {
      const taught = isTaught(k, today);
      const stopped = k.salesResult?.result === 'CANCELLED' || k.archived || k.frozen || (db.courses || []).find((c) => c.id === k.courseId)?.frozen;
      if (stopped && !taught) return;
      const list = people(k);
      joined[k.id] = list.length;
      list.forEach((p) => {
        // Sedang belajar tanpa progres = belum mulai (sama dengan daftar peserta kelas).
        // Menunggu izin perjalanan dinas (PENDING_TRAVEL) ikut Menunggu persetujuan.
        const step = p.status.startsWith('PENDING') ? 'PENDING_APPROVAL' : p.status === 'ONGOING' && !p.progress ? 'NOT_STARTED' : p.status;
        const course = (db.courses || []).find((c) => c.id === k.courseId);
        learners.push({ id: p.id, name: p.name, nipp: p.nipp, entity: entityName(p.entityId), progress: p.progress || 0, step, classId: k.id, className: k.name, courseTitle: course?.title || k.name });
      });
      if (!k.endDate || k.noEndDate) undated += 1;
      else if (taught || k.endDate >= today) entries.push({ month: k.endDate.slice(0, 7), minutes: classTotalMinutes(k), classes: 1, participants: list.length, done: taught });
      else notReady += 1; // sudah lewat, tetapi materinya tidak pernah siap
    });
  const years = [thisYear, ...entries.map((e) => Number(e.month.slice(0, 4)))];
  const first = Math.min(...years);
  return {
    // Tahun tanpa kelas tetap ada supaya jedanya terlihat. Tiap tahun punya 12 bulan.
    years: Array.from({ length: Math.max(...years) - first + 1 }, (_, i) => {
      const year = first + i;
      const months = Array.from({ length: 12 }, () => ({ done: blank(), planned: blank() }));
      const total = { done: blank(), planned: blank() };
      entries
        .filter((e) => e.month.startsWith(`${year}-`))
        .forEach((e) => {
          const key = e.done ? 'done' : 'planned';
          add(months[Number(e.month.slice(5, 7)) - 1][key], e);
          add(total[key], e);
        });
      return { year, ...total, months };
    }),
    empty: !entries.length,
    earlier: (t.baseHistory || []).length,
    undated,
    notReady,
    learners,
    // Kelas di balik jam tiap keahlian, terbaru dulu.
    skillClasses: Object.fromEntries(
      (t.skills || []).map(({ category }) => [
        category,
        skillClasses(db, t, category)
          .map((k) => (k.past ? { ...k, ...pastDetail(db, k, today) } : { ...k, participants: joined[k.id] || 0 }))
          .sort((a, b) => b.endDate.localeCompare(a.endDate)),
      ]),
    ),
  };
}
