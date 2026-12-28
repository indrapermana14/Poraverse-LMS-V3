// Pengingat otomatis. Dihitung dari data saat lonceng dibuka; id tetap per tahap
// (mis. H-7, H-1) supaya tiap pengingat hanya muncul sekali.
// Hari pengingat diatur Admin Corpu Pusat di Kalender Pembelajaran → Atur pengingat
// (reminderSettings.js); nilai bawaannya sama dengan angka yang dulu tertanam di sini.
import dayjs from 'dayjs';
import { CURATION_LISTS, curatedFor } from './curationApi';
import { eval3Rows, supervisorOf } from './eval3Data';
import { travelRows } from './travelData';
import { POSITION } from './growthApi';
import { iwExpiryWarning, iwPolicyView } from './iwPolicy';
import { certRecordStatus, entityName, submissionTitle } from './rules';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { vendorDaysLeft } from './vendorMaster';
import { paymentNotice } from './opsApi';
import { superadminIds } from './accessApi';
import { reminderConfig } from './reminderSettings';
import { adminEntityIds, adminLevelOf, adminLevelsOf } from './notify';
import { CLOSING_ITEMS, CLOSING_KEYS, closingDates, closingYear } from './bookClosing';

export function ensureReminders(db) {
  const today = dayjs().startOf('day');
  const left = (d) => (d ? dayjs(d).startOf('day').diff(today, 'day') : null);
  const since = (d) => (d ? today.diff(dayjs(d).startOf('day'), 'day') : 0);
  // Tahap terkecil yang sudah tercapai: 5 hari lagi → H-7; hari ini → H-1.
  const stage = (n, list) => (n === null || n < 0 ? null : [...list].sort((a, b) => a - b).find((s) => n <= s) ?? null);
  const inDays = (n) => (n === 0 ? 'hari ini' : n === 1 ? 'besok' : `${n} hari lagi`);
  const have = new Set((db.notifications || []).map((n) => n.id));
  const out = [];
  const add = (id, n) => {
    const key = `rm-${id}`;
    if (have.has(key)) return;
    have.add(key);
    out.push({ id: key, at: dayjs().format('YYYY-MM-DDTHH:mm:ss'), state: {}, reminder: true, ...n });
  };
  // Pengaturan: tiap pengingat punya `on` dan `days` (urut dari yang terjauh).
  const cfg = reminderConfig(db);
  const days = (key) => (cfg[key].on ? cfg[key].days : []);
  const waited = (n) => cfg.waiting.on && n >= cfg.waiting.days[0]; // menunggu keputusan sekian hari → diingatkan
  // Pengingat bertahap. Tahap dari pengaturan lama yang sudah terkirim tetap dihitung:
  // setelah hari pengingat diubah, tahap baru hanya dikirim bila lebih dekat ke tanggalnya
  // daripada yang sudah diterima, jadi mengubah pengaturan tidak mengirim ulang kabar yang sama.
  const sent = new Map();
  have.forEach((id) => {
    const m = /^rm-(.+)-(\d+)$/.exec(id);
    if (m) sent.set(m[1], [...(sent.get(m[1]) || []), Number(m[2])]);
  });
  const addStage = (prefix, s, list, n) => {
    if ((sent.get(prefix) || []).some((x) => x <= s && !list.includes(x))) return;
    add(`${prefix}-${s}`, n);
  };
  const course = (id) => db.courses.find((c) => c.id === id);
  const label = (k) => `${course(k.courseId)?.title || ''} · ${k.name}`;

  // ---- Peserta ----
  (db.enrollments || []).filter((e) => e.status === 'ONGOING').forEach((e) => {
    const k = db.classes.find((x) => x.id === e.classId);
    if (!k || k.archived) return;
    const base = { category: 'KURSUS', to: e.userId, subject: label(k), link: `/belajar/kelas/${e.id}` };
    const s = stage(left(k.startDate), days('classStart'));
    if (s) addStage(`start-${e.id}`, s, days('classStart'), { ...base, title: `Kelas dimulai ${inDays(left(k.startDate))}` });
    const x = stage(left(k.endDate), days('classEnd'));
    if (x && left(k.startDate) < 0) addStage(`end-${e.id}`, x, days('classEnd'), { ...base, title: `Kelas berakhir ${inDays(left(k.endDate))}, selesaikan materi Anda` });
    const p = e.progress || {};
    const studied = k.chapters?.length && k.chapters.every((c) => p.chapters?.[c.id]) && (!k.postTest || p.postTest);
    if (studied && !p.evaluation) add(`eval-${e.id}`, { ...base, title: 'Isi penilaian kelas untuk mendapat sertifikat' });
  });
  (db.certRecords || []).filter((r) => (!r.verification || r.verification === 'VERIFIED') && certRecordStatus(r.expiresAt) === 'EXPIRING').forEach((r) =>
    add(`cert-${r.id}`, { category: 'SERTIFIKAT', to: r.ownerId, title: `Sertifikat berakhir ${inDays(left(r.expiresAt))}`, subject: r.title, link: `/belajar/perkembangan?tab=sertifikat&sertifikat=${r.id}` }),
  );
  Object.entries(db.wallets || {}).forEach(([userId, w]) => {
    const warn = iwExpiryWarning(iwPolicyView(db), w.personal?.balance);
    if (warn) add(`iw-${userId}-${warn.validUntil}-${warn.urgent ? 'urgent' : 'awal'}`, { category: 'WALLET', to: userId, title: `Saldo Individual Wallet terakhir bisa dipakai ${inDays(warn.daysLeft)}`, subject: `Rp ${Number(warn.balance).toLocaleString('id-ID')} berlaku sampai ${dayjs(warn.validUntil).format('D MMM YYYY')}`, link: '/belajar/perkembangan#individual-wallet' });
  });
  // Daftar Penugasan dan PICA dengan batas waktu; hanya peserta prototype yang punya data jabatan.
  const me = RESPONDENT_DIRECTORY.find((p) => p.id === 'u-peserta');
  if (me) {
    const person = { ...me, rumpun: POSITION.rumpun, fungsi: POSITION.fungsi };
    CURATION_LISTS.filter((l) => l.due).flatMap((l) => curatedFor(db, l.key, person)).forEach((r) => {
      const s = stage(left(r.due), days('mandatoryDue'));
      const done = db.enrollments.some((e) => e.userId === me.id && e.courseId === r.courseId && e.status === 'COMPLETED');
      if (s && !done) addStage(`due-${me.id}-${r.courseId}`, s, days('mandatoryDue'), { category: 'KURSUS', to: me.id, title: `Batas kursus penugasan ${inDays(left(r.due))}`, subject: course(r.courseId)?.title, link: `/belajar/kursus/${r.courseId}` });
    });
  }

  // ---- Evaluasi Level 3: atasan saat tahap dibuka, 14 hari kemudian, dan saat terlambat; Admin saat terlambat ----
  eval3Rows(db).filter((r) => r.supervisor && ['OPEN', 'LATE'].includes(r.status)).forEach((r) => {
    const n = since(r.openAt);
    const base = { category: 'EVALUASI', subject: `${r.person.name} · ${r.courseTitle}`, to: r.supervisor.id, link: `/tim/nilai/${r.id}` };
    // Cukup pengingat tahap terbaru, supaya lonceng tidak terisi tiga kabar yang sama.
    const key = `ev3-${r.id}-${r.supervisor.id}`;
    // Akhiran "-14" adalah nama pengingat ulang (bukan jumlah hari), jadi tetap sekali per tahap walau harinya diubah.
    const again = cfg.eval3.on && n >= cfg.eval3.days[0];
    if (r.status === 'OPEN' && !again) add(`${key}-open`, { ...base, title: `Nilai hasil pelatihan bawahan, tahap ${r.stage}` });
    if (r.status === 'OPEN' && again) add(`${key}-14`, { ...base, title: `Penilaian tahap ${r.stage} belum diisi ${n} hari` });
    if (r.status === 'LATE') {
      add(`${key}-late`, { ...base, title: `Penilaian tahap ${r.stage} terlambat` });
      add(`ev3a-${r.id}-late`, { ...base, to: `admin:${r.courseEntityId}`, title: `Atasan belum mengisi Evaluasi Level 3 tahap ${r.stage}`, from: r.supervisor.name, link: `/crpu/kursus/${r.courseId}?tab=evaluasi&kelas=${r.classId}` });
    }
  });

  // ---- Perjalanan dinas ----
  travelRows(db).forEach((r) => {
    const subject = `${r.person.name} · ${r.courseTitle}`;
    if (r.status === 'WAITING' && r.supervisor && waited(since(r.requestedAt)))
      add(`trv-${r.id}-${r.requestedAt}`, { category: 'PERJALANAN', to: r.supervisor.id, title: `Izin perjalanan dinas menunggu ${since(r.requestedAt)} hari`, subject, link: '/tim?tab=sppd' });
    const n = left(r.startDate);
    if (r.status === 'SUBMITTED' && waited(since(r.proposal.at)))
      add(`trs-${r.id}-${r.proposal.at}`, { category: 'PERJALANAN', to: `admin:${r.courseEntityId}`, title: `Surat perjalanan dinas menunggu diterbitkan ${since(r.proposal.at)} hari`, subject, link: `/crpu/kursus/${r.courseId}?tab=perjalanan&kelas=${r.classId}` });
    if (cfg.travelLetter.on && ['APPROVED', 'SUBMITTED'].includes(r.status) && n !== null && n >= 0 && n <= cfg.travelLetter.days[0]) {
      const base = { category: 'PERJALANAN', title: `Surat perjalanan dinas belum terbit, kelas mulai ${inDays(n)}`, subject };
      add(`trl-${r.id}-a`, { ...base, to: `admin:${r.courseEntityId}`, link: `/crpu/kursus/${r.courseId}?tab=perjalanan&kelas=${r.classId}` });
      if (r.vendorId) add(`trl-${r.id}-v`, { ...base, to: `vendor:${r.vendorId}`, link: '/vendor/kursus' });
    }
  });

  // ---- Materi: Vendor, Subcon, Admin ----
  // Bawaan H-14 sama dengan batas "mendekati jadwal" di Tugas Saya.
  const matDays = days('material');
  db.classes.filter((k) => !k.archived && k.contentStatus !== 'READY' && stage(left(k.startDate), matDays)).forEach((k) => {
    const c = course(k.courseId);
    if (!c || c.archived) return;
    const s = stage(left(k.startDate), matDays);
    const base = { category: 'MATERI', title: `Materi belum siap, kelas mulai ${inDays(left(k.startDate))}`, subject: label(k) };
    if (k.subconId && k.contentStatus !== 'WAITING_VENDOR') addStage(`mat-sub-${k.id}`, s, matDays, { ...base, to: `subcon:${k.subconId}`, link: `/subcon/materi/${k.id}` });
    if (c.organizerType !== 'corpu' && c.vendorId) addStage(`mat-ven-${k.id}`, s, matDays, { ...base, to: `vendor:${c.vendorId}`, link: `/vendor/tugas/materi/${k.id}` });
    addStage(`mat-adm-${k.id}`, s, matDays, { ...base, to: `admin:${c.entityId}`, link: `/crpu/tugas/materi/${k.id}` });
  });
  db.classes.filter((k) => !k.archived && k.contentStatus === 'WAITING_VENDOR' && waited(since(k.contentSubmittedAt))).forEach((k) => {
    const c = course(k.courseId);
    if (c?.vendorId && c.organizerType !== 'corpu') add(`conf-${k.id}-${k.contentSubmittedAt}`, { category: 'MATERI', to: `vendor:${c.vendorId}`, title: `Materi menunggu konfirmasi ${since(k.contentSubmittedAt)} hari`, subject: label(k), link: `/vendor/tugas/materi/${k.id}` });
  });

  // ---- Menunggu keputusan ----
  (db.submissions || []).forEach((s) => {
    const n = since(s.status === 'IN_REVIEW' ? s.submittedAt : s.updatedAt);
    if (!waited(n)) return;
    if (s.status === 'IN_REVIEW') add(`rev-${s.id}-${s.submittedAt}`, { category: 'PENGAJUAN', to: `admin:${s.targetEntityId}`, title: `Pengajuan menunggu review ${n} hari`, subject: submissionTitle(s, db.courses), from: s.vendorName, link: `/crpu/review/${s.id}` });
    if (s.status === 'REVISION' && s.createdBy === 'vendor') add(`fix-${s.id}-${s.updatedAt}`, { category: 'PENGAJUAN', to: `vendor:${s.vendorId}`, title: `Revisi belum dikirim ${n} hari`, subject: submissionTitle(s, db.courses), link: `/vendor/pengajuan/${s.id}/ubah` });
  });
  (db.courseRequests || []).filter((r) => r.status === 'SENT' && waited(since(r.createdAt))).forEach((r) =>
    add(`req-${r.id}`, { category: 'PENGAJUAN', to: `vendor:${r.vendorId}`, title: `Permintaan kursus belum dijawab ${since(r.createdAt)} hari`, subject: r.title, from: r.requesterName, link: `/vendor/tugas?permintaan=${r.id}` }),
  );
  (db.enrollments || []).filter((e) => e.status === 'PENDING_APPROVAL' && waited(since(e.enrolledAt))).forEach((e) =>
    add(`enr-${e.id}`, { category: 'KURSUS', to: `admin:${course(e.courseId)?.entityId}`, title: `Pendaftaran menunggu persetujuan ${since(e.enrolledAt)} hari`, subject: course(e.courseId)?.title, link: '/crpu/persetujuan#pendaftaran' }),
  );
  (db.topups || []).filter((t) => t.status === 'PENDING' && waited(since(t.at))).forEach((t) =>
    add(`top-${t.id}`, { category: 'WALLET', to: t.approval?.bossId || `admin:${t.entityId || 'e0'}`, title: `Top up menunggu keputusan ${since(t.at)} hari`, subject: `${t.userName} · Rp ${Number(t.amount).toLocaleString('id-ID')}`, link: t.approval?.bossId ? '/tim?tab=topup' : '/crpu/persetujuan#topup' }),
  );
  (db.certRecords || []).filter((r) => r.verification === 'PENDING' && r.submittedAt && waited(since(r.submittedAt))).forEach((r) =>
    add(`cv-${r.id}`, { category: 'SERTIFIKAT', to: `admin:${r.entityId}`, title: `Sertifikat menunggu persetujuan ${since(r.submittedAt)} hari`, subject: `${r.name} · ${r.title}`, link: `/crpu/persetujuan?sertifikat=${r.id}` }),
  );
  (db.trainers || []).filter((t) => t.status === 'PENDING' && waited(since(t.addedAt))).forEach((t) =>
    add(`tr-${t.id}`, { category: 'TRAINER', to: `admin:${t.entityId || 'e0'}`, title: `Trainer menunggu verifikasi ${since(t.addedAt)} hari`, subject: t.name, link: '/crpu/persetujuan#trainer' }),
  );
  (db.skillRequests || []).filter((r) => r.status === 'PENDING' && waited(since(r.at))).forEach((r) =>
    add(`skr-${r.id}`, { category: 'TRAINER', to: 'admin:e0', title: `Perubahan keahlian trainer menunggu keputusan ${since(r.at)} hari`, subject: (db.trainers || []).find((t) => t.id === r.trainerId)?.name || '', link: '/crpu/persetujuan#keahlian' }),
  );
  (db.lmsWallets || []).forEach((w) =>
    w.transactions.filter((t) => t.type === 'DEBIT' && t.status === 'PENDING' && waited(since(t.at))).forEach((t) =>
      add(`wp-${t.id}`, { category: 'WALLET', to: paymentNotice(w, (t.steps || [])[(t.approvals || []).length]).to, title: `Pembayaran kelas menunggu keputusan ${since(t.at)} hari`, subject: `${t.courseTitle} · ${t.className} · ${paymentNotice(w, (t.steps || [])[(t.approvals || []).length]).approvers}`, link: '/crpu/persetujuan#pembayaran' }),
    ),
  );
  // Diingatkan ke pemegang langkah yang sedang menunggu: Atasan, lalu semua Superadmin.
  (db.roleRequests || []).filter((r) => r.status === 'WAITING' && waited(since(r.at))).forEach((r) => {
    const step = r.steps.find((s) => s.status === 'WAITING')?.step;
    const boss = step === 'ATASAN' ? supervisorOf(r.userId) : null;
    const base = { category: 'AKSES', title: `Permintaan role menunggu ${since(r.at)} hari`, subject: db.users?.find((u) => u.id === r.userId)?.name || '' };
    if (boss) add(`role-${r.id}-atasan`, { ...base, to: boss.id, link: `/tim?tab=role&permintaan=${r.id}` });
    else superadminIds(db).forEach((id) => add(`role-${r.id}-${step}-${id}`, { ...base, to: id, link: '/admin/user-role?tab=role' }));
  });

  // ---- Masa berlaku Vendor ----
  (db.vendors || []).filter((v) => v.status === 'ACTIVE').forEach((v) => {
    const n = vendorDaysLeft(v);
    const s = stage(n, days('contract'));
    if (!s) return;
    const base = { category: 'MITRA', title: `Masa berlaku Vendor berakhir ${inDays(n)}`, subject: `${v.name} · ${entityName(v.entityId)}` };
    addStage(`ven-${v.id}-${v.validUntil}`, s, days('contract'), { ...base, to: `vendor:${v.id}`, link: '/vendor' });
    addStage(`vena-${v.id}-${v.validUntil}`, s, days('contract'), { ...base, to: `admin:${v.entityId}`, link: '/crpu/vendor' });
  });

  // ---- Masa berlaku Subcon (catatan user 2026-12-16) ----
  (db.subcons || []).filter((x) => x.status === 'ACTIVE').forEach((x) => {
    const n = vendorDaysLeft(x);
    const s = stage(n, days('subconContract'));
    if (!s) return;
    const v = (db.vendors || []).find((y) => y.id === x.vendorId);
    const base = { category: 'MITRA', title: `Masa berlaku Subcon berakhir ${inDays(n)}`, subject: `${x.name} · ${v?.name || '-'}`, reason: 'Setelah tanggal berakhir, Subcon otomatis dinonaktifkan sampai masa berlakunya diperpanjang.' };
    const list = days('subconContract');
    addStage(`sub-${x.id}-${x.validUntil}`, s, list, { ...base, to: `subcon:${x.id}`, link: '/subcon/profil' });
    addStage(`subv-${x.id}-${x.validUntil}`, s, list, { ...base, to: `vendor:${x.vendorId}`, link: '/vendor/subcon' });
    if (v) addStage(`suba-${x.id}-${x.validUntil}`, s, list, { ...base, to: `admin:${v.entityId}`, link: '/crpu/subcon' });
  });

  // ---- Vendor dan Subcon yang masih Freeze: Senin dan Rabu (catatan user 2026-12-22) ----
  // Satu kabar per jenis mitra per hari pengingat. Bila lonceng baru dibuka sesudahnya,
  // kabar hari pengingat terakhir yang dikirim. Yang baru dibekukan hari itu sudah
  // dikabarkan lewat perubahan statusnya, jadi baru ikut di hari berikutnya.
  if (cfg.partnerFreeze.on) {
    let day = today;
    while (!cfg.partnerFreeze.days.includes(day.day())) day = day.subtract(1, 'day');
    const iso = day.format('YYYY-MM-DD');
    const at = day.isSame(today) ? dayjs().format('YYYY-MM-DDTHH:mm:ss') : `${iso}T08:00:00`;
    const vendorOfSub = (x) => (db.vendors || []).find((v) => v.id === x.vendorId);
    [
      ['vendor', 'Vendor', db.vendors, (x) => x.entityId, (x) => entityName(x.entityId)],
      ['subcon', 'Subcon', db.subcons, (x) => vendorOfSub(x)?.entityId, (x) => vendorOfSub(x)?.name || '-'],
    ].forEach(([kind, name, list, entityOf, owner]) => {
      const byLevel = new Map();
      (list || [])
        .filter((x) => x.status === 'FREEZE' && dayjs(x.statusHistory?.[0]?.at || x.addedAt || 0).isBefore(day))
        .forEach((x) => adminLevelsOf(db, entityOf(x)).forEach((lv) => byLevel.set(lv, [...(byLevel.get(lv) || []), x])));
      byLevel.forEach((rows, lv) => {
        const names = rows.slice(0, 3).map((x) => `${x.name} (${owner(x)})`).join(', ');
        add(`freeze-${kind}-${lv}-${iso}`, { at, category: 'MITRA', to: `admin:${lv}`, title: `${rows.length} ${name} masih Freeze`, subject: `${names}${rows.length > 3 ? `, dan ${rows.length - 3} lainnya` : ''}`, from: 'Pengingat Senin dan Rabu', link: `/crpu/${kind}?status=FREEZE` });
      });
    });
  }

  // ---- Tutup buku: hanya bila jadwal tahun berjalan sudah diatur; tanggal yang sama digabung. ----
  if (db.bookClosing?.[closingYear(db)]) {
    const dates = closingDates(db);
    const list = days('bookClosing');
    [...new Set(Object.values(dates))].forEach((d) => {
      const s = stage(left(d), list);
      if (!s) return;
      const keys = CLOSING_KEYS.filter((k) => dates[k] === d);
      const base = { category: 'WALLET', title: `Tutup buku ${inDays(left(d))}` };
      const until = `terakhir ${dayjs(d).format('D MMM YYYY')}`;
      adminEntityIds(db).forEach((id) => addStage(`close-${id}-${d}`, s, list, { ...base, to: `admin:${id}`, subject: `${keys.length === CLOSING_KEYS.length ? 'Semua wallet dan pembelian kursus' : keys.map((k) => CLOSING_ITEMS[k].label).join(', ')} · ${until}`, link: '/crpu/tutup-buku' }));
      if (keys.includes('PURCHASE')) RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta').forEach((p) => addStage(`close-${p.id}-${d}`, s, list, { ...base, to: p.id, title: `Pembelian kursus ditutup ${inDays(left(d))}`, subject: `Pendaftaran kelas berbayar ${until}`, link: '/belajar/jelajah?harga=paid' }));
    });
  }

  // Perubahan status otomatis karena masa berlaku habis sudah dikabarkan ke mitra dan
  // admin entitasnya (vendorMaster.js); Admin Corpu Pusat dikabari di sini bila berbeda.
  [
    ['vendor', (db.vendors || []).filter((v) => v.status === 'FREEZE' && v.frozenBySystem), (x) => x.entityId, 'Vendor dibekukan otomatis, masa berlaku habis'],
    ['subcon', (db.subcons || []).filter((x) => x.status === 'INACTIVE' && (x.expiredBySystem || x.statusHistory?.[0]?.by === 'Sistem')), (x) => (db.vendors || []).find((v) => v.id === x.vendorId)?.entityId, 'Subcon dinonaktifkan otomatis, masa berlaku habis'],
  ].forEach(([kind, list, entityOf, title]) =>
    list.filter((x) => adminLevelOf(db, entityOf(x)) !== 'e0').forEach((x) =>
      add(`expired-${kind}-${x.id}-${x.validUntil}`, { category: 'MITRA', to: 'admin:e0', title, subject: `${x.name} · ${entityName(entityOf(x))}`, from: 'Sistem', link: `/crpu/${kind}?status=${x.status}` }),
    ),
  );

  if (!out.length) return false;
  db.notifications = [...out, ...(db.notifications || [])];
  return true;
}
