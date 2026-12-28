// Pengaturan pengingat otomatis (catatan user 2026-12-09): hari pengingat yang
// tadinya tertanam di reminders.js kini bisa diatur Admin Corpu Pusat dan
// Superadmin. Nilai bawaan sama dengan angka lama, jadi tanpa perubahan
// pengingat berjalan persis seperti sebelumnya.
// Tidak mengatur batas beli kelas maupun aturan wallet.
import dayjs from 'dayjs';
import { loadDb, mutate } from './db';
import { isPusatRole } from './rules';

const wait = (ms = 80) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

export const REMINDER_DAY_MIN = 1;
export const REMINDER_DAY_MAX = 90;
export const REMINDER_STAGE_MAX = 4;

// kind 'stages': dikirim sekali di tiap hari yang didaftar (mis. H-7 lalu H-1).
// kind 'single': dikirim sekali setelah/saat batas harinya tercapai.
// kind 'weekly': `defaults` = hari dalam minggu (1 = Senin); harinya tetap, hanya bisa dinyalakan/dimatikan.
export const REMINDER_DEFS = [
  {
    key: 'classStart',
    group: 'Masa kelas',
    label: 'Kelas akan dimulai',
    hint: 'Diingatkan sekian hari sebelum tanggal mulai kelas.',
    recipients: 'Peserta yang terdaftar di kelas',
    kind: 'stages',
    prefix: 'H-',
    defaults: [7, 1],
  },
  {
    key: 'classEnd',
    group: 'Masa kelas',
    label: 'Kelas akan berakhir',
    hint: 'Diingatkan sekian hari sebelum tanggal selesai kelas, supaya materi diselesaikan.',
    recipients: 'Peserta yang kelasnya sedang berjalan',
    kind: 'stages',
    prefix: 'H-',
    defaults: [7, 1],
  },
  {
    key: 'mandatoryDue',
    group: 'Masa kelas',
    label: 'Batas kursus penugasan',
    hint: 'Diingatkan sekian hari sebelum batas waktu kursus penugasan (Penugasan dan PICA).',
    recipients: 'Peserta yang belum menyelesaikan kursus penugasannya',
    kind: 'stages',
    prefix: 'H-',
    defaults: [30, 7, 1],
  },
  {
    key: 'material',
    group: 'Persiapan kelas',
    label: 'Materi belum siap',
    hint: 'Diingatkan sekian hari sebelum kelas dimulai bila chapter dan tes belum siap.',
    recipients: 'Subcon penyusun, Vendor penyelenggara, dan Admin Corpu',
    kind: 'stages',
    prefix: 'H-',
    defaults: [14, 7, 1],
  },
  {
    key: 'travelLetter',
    group: 'Persiapan kelas',
    label: 'Surat perjalanan dinas belum terbit',
    hint: 'Diingatkan bila kelas dimulai dalam sekian hari dan surat belum terbit.',
    recipients: 'Admin Corpu dan Vendor penyelenggara',
    kind: 'single',
    prefix: 'H-',
    defaults: [7],
  },
  {
    key: 'waiting',
    group: 'Menunggu keputusan',
    label: 'Menunggu keputusan',
    hint: 'Diingatkan bila pengajuan, pendaftaran, top up, sertifikat, trainer, pembayaran kelas, izin perjalanan, atau permintaan role belum diputuskan selama sekian hari.',
    recipients: 'Pihak yang harus memutuskan: Admin Corpu, Vendor, Atasan, atau Superadmin',
    kind: 'single',
    suffix: 'hari menunggu',
    defaults: [3],
  },
  {
    key: 'eval3',
    group: 'Menunggu keputusan',
    label: 'Evaluasi Level 3 belum diisi',
    hint: 'Diingatkan lagi bila penilaian belum diisi sekian hari sejak tahapnya dibuka.',
    recipients: 'Atasan peserta',
    kind: 'single',
    suffix: 'hari sejak dibuka',
    defaults: [14],
  },
  {
    key: 'bookClosing',
    group: 'Tutup buku',
    label: 'Tutup buku wallet dan pembelian kursus',
    hint: 'Diingatkan sekian hari sebelum tanggal di menu Jadwal Tutup Buku.',
    recipients: 'Semua Admin Corpu, dan pegawai untuk pembelian kursus',
    kind: 'stages',
    prefix: 'H-',
    defaults: [30, 7, 1],
  },
  {
    key: 'contract',
    group: 'Mitra',
    label: 'Masa berlaku Vendor berakhir',
    hint: 'Diingatkan sekian hari sebelum tanggal berakhir kontrak Vendor.',
    recipients: 'Vendor yang bersangkutan dan Admin Corpu entitasnya',
    kind: 'stages',
    prefix: 'H-',
    defaults: [30, 7],
  },
  {
    key: 'subconContract',
    group: 'Mitra',
    label: 'Masa berlaku Subcon berakhir',
    hint: 'Diingatkan sekian hari sebelum tanggal berakhir kontrak Subcon. Setelah tanggal itu Subcon otomatis dinonaktifkan.',
    recipients: 'Subcon yang bersangkutan, Vendor induknya, dan Admin Corpu entitas Vendor',
    kind: 'stages',
    prefix: 'H-',
    defaults: [30, 7],
  },
  {
    key: 'partnerFreeze',
    group: 'Mitra',
    label: 'Vendor dan Subcon masih Freeze',
    hint: 'Diingatkan dua kali seminggu selama masih ada Vendor atau Subcon berstatus Freeze.',
    recipients: 'Admin Corpu Pusat (semua mitra) dan Admin Corpu Entitas (mitra entitasnya dan turunannya)',
    kind: 'weekly',
    text: 'Setiap Senin dan Rabu',
    defaults: [3, 1],
  },
];

export const defaultReminderItems = () => Object.fromEntries(REMINDER_DEFS.map((d) => [d.key, { on: true, days: [...d.defaults] }]));
const sortDesc = (list) => [...list].sort((a, b) => b - a);

// Dipakai reminders.js: pengaturan tersimpan digabung dengan bawaan, jadi
// pengingat baru di versi berikutnya otomatis memakai nilai bawaannya.
export function reminderConfig(db) {
  const saved = db?.reminderSettings?.items || {};
  const out = {};
  REMINDER_DEFS.forEach((d) => {
    const s = saved[d.key];
    const days = Array.isArray(s?.days) && s.days.length ? s.days.map(Number).filter((n) => Number.isInteger(n) && n >= 0) : d.defaults;
    out[d.key] = { on: s ? s.on !== false : true, days: sortDesc(days.length ? days : d.defaults) };
  });
  return out;
}

// Pesan salah per pengingat; kosong berarti boleh disimpan. Dipakai layar dan API.
export function reminderProblems(items = {}) {
  const errors = {};
  REMINDER_DEFS.forEach((d) => {
    const it = items[d.key];
    if (!it || it.on === false) return;
    const days = it.days || [];
    if (!days.length) errors[d.key] = 'Isi minimal satu hari.';
    else if (days.some((n) => n === '' || n === null || n === undefined)) errors[d.key] = 'Isi semua kotak hari atau hapus yang kosong.';
    else if (days.some((n) => !Number.isInteger(Number(n)) || Number(n) < REMINDER_DAY_MIN || Number(n) > REMINDER_DAY_MAX)) errors[d.key] = `Isi angka bulat ${REMINDER_DAY_MIN} sampai ${REMINDER_DAY_MAX} hari.`;
    else if (new Set(days.map(Number)).size !== days.length) errors[d.key] = 'Hari yang sama tidak boleh diisi dua kali.';
    else if (d.kind === 'single' && days.length > 1) errors[d.key] = 'Pengingat ini hanya punya satu batas hari.';
    else if (days.length > REMINDER_STAGE_MAX) errors[d.key] = `Paling banyak ${REMINDER_STAGE_MAX} kali pengingat.`;
  });
  return errors;
}

export const reminderIsDefault = (key, item) => {
  const d = REMINDER_DEFS.find((x) => x.key === key);
  return !!d && item?.on !== false && sortDesc((item?.days || []).map(Number)).join(',') === sortDesc(d.defaults).join(',');
};

export async function getReminderSettings({ scope } = {}) {
  await wait();
  const db = loadDb();
  return clone({
    items: reminderConfig(db),
    updatedAt: db.reminderSettings?.updatedAt || null,
    updatedBy: db.reminderSettings?.updatedBy || null,
    canEdit: isPusatRole(scope?.role),
  });
}

export async function saveReminderSettings({ scope, user, items }) {
  await wait();
  if (!isPusatRole(scope?.role)) fail('Pengingat hanya bisa diatur Superadmin atau Admin Corpu Pusat.');
  const errors = reminderProblems(items);
  const first = REMINDER_DEFS.find((d) => errors[d.key]);
  if (first) fail(`${first.label}: ${errors[first.key]}`);
  return mutate((db) => {
    const current = reminderConfig(db);
    const next = {};
    REMINDER_DEFS.forEach((d) => {
      const it = items?.[d.key];
      // Pengingat yang dimatikan menyimpan hari terakhirnya, supaya saat dinyalakan lagi tidak perlu diisi ulang.
      const days = it && it.on !== false ? sortDesc(it.days.map(Number)) : current[d.key].days;
      next[d.key] = { on: it ? it.on !== false : current[d.key].on, days };
    });
    db.reminderSettings = { items: next, updatedAt: dayjs().format('YYYY-MM-DDTHH:mm:ss'), updatedBy: user?.name || 'Admin Corpu Pusat' };
    return true;
  });
}
