// Pembatalan otomatis kelas (MOM rapat 2026-12-01, diubah catatan user
// 2026-12-03). Dijalankan setiap data dimuat (seperti masa berlaku Vendor dan
// saldo IW). "Penjualan ditutup" hanya menghentikan pendaftaran. Pengecekan
// peserta minimum dilakukan H-1 sebelum kelas mulai, hanya untuk kelas
// Individual Wallet (CW dan GW tidak dibatalkan otomatis):
// - pendaftar ≥ peserta minimum → kelas berjalan;
// - pendaftar < minimum → kelas batal otomatis, pendaftaran dibatalkan, saldo
//   Individual Wallet dikembalikan, peserta, Vendor, dan Admin Corpu dikabari.
// Notifikasi ditulis langsung (bukan lewat notify.js) supaya tidak ada import
// melingkar dengan seed.js.
// Tidak mengimpor rules.js (rules.js mengimpor seed.js) supaya tidak melingkar.
const ENDED_ENROLLMENT = ['REJECTED', 'CANCELLED'];
const isoDate = (d) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const todayIso = () => isoDate(new Date());
const addDays = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number);
  return isoDate(new Date(y, m - 1, d + n));
};

const stamp = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const fmt = (iso) => {
  const [y, m, d] = iso.split('-');
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
};
const rupiah = (n) => `Rp ${Math.round(n || 0).toLocaleString('id-ID')}`;

export function applySalesClose(db, today = todayIso()) {
  let changed = false;
  const at = stamp();
  (db.classes || [])
    // salesCloseDate hanya ada di kelas yang dijual sejak aturan ini berlaku, jadi
    // kelas lama yang sudah lewat tidak ikut diperiksa.
    .filter((k) => k.salesCloseDate && !k.salesResult && !k.archived && !k.frozen && (k.paymentMethod || 'IW') === 'IW' && Number(k.minParticipants) > 0 && k.startDate && addDays(k.startDate, -1) <= today)
    .forEach((k) => {
      const course = (db.courses || []).find((c) => c.id === k.courseId);
      // Kursus/kelas Freeze: penjualan dijeda, jadi tidak dibatalkan otomatis selama Freeze.
      if (course?.frozen) return;
      const active = (db.enrollments || []).filter((e) => e.classId === k.id && !ENDED_ENROLLMENT.includes(e.status));
      const min = Number(k.minParticipants) || 0;
      changed = true;
      if (active.length >= min) {
        k.salesResult = { at, result: 'RUN', count: active.length, min };
        return;
      }
      const reason = `Pendaftar ${active.length} orang, kurang dari peserta minimum ${min} orang pada H-1 sebelum kelas mulai (${fmt(addDays(k.startDate, -1))}).`;
      k.salesResult = { at, result: 'CANCELLED', count: active.length, min, reason };
      const title = course?.title || 'Kelas';
      const notes = [];
      active.forEach((e) => {
        e.status = 'CANCELLED';
        e.cancelledAt = at;
        e.cancelReason = reason;
        // Kembalikan pembayaran Individual Wallet kelas ini.
        const paid = (db.walletTx || []).filter((t) => t.userId === e.userId && t.classId === k.id && t.action === 'reduction');
        const refund = paid.reduce((s, t) => s + (Number(t.amount) || 0), 0);
        if (refund > 0) {
          const walletKey = paid[0].wallet || 'personal';
          const wallet = db.wallets?.[e.userId]?.[walletKey];
          if (wallet) wallet.balance += refund;
          db.walletTx = [
            ...(db.walletTx || []),
            { id: `wt-refund-${k.id}-${e.userId}`, userId: e.userId, wallet: walletKey, action: 'addition', amount: refund, at, note: 'Pengembalian, kelas batal', courseId: k.courseId, courseTitle: title, classId: k.id, className: k.name },
          ];
        }
        notes.push({
          id: `nt-batal-${k.id}-${e.userId}`,
          to: e.userId,
          category: 'KURSUS',
          title: refund > 0 ? `Kelas dibatalkan, saldo ${rupiah(refund)} dikembalikan` : 'Kelas dibatalkan',
          subject: `${title} · ${k.name}`,
          reason,
          link: `/belajar/kursus/${k.courseId}`,
        });
      });
      const staff = { subject: `${title} · ${k.name}`, reason, title: 'Kelas dibatalkan otomatis, peserta kurang dari minimum' };
      if (course?.organizerType === 'vendor' && course.vendorId) notes.push({ ...staff, id: `nt-batal-v-${k.id}`, to: `vendor:${course.vendorId}`, category: 'KURSUS', link: '/vendor/kursus' });
      if (course?.entityId) notes.push({ ...staff, id: `nt-batal-a-${k.id}`, to: `admin:${course.entityId}`, category: 'KURSUS', link: `/crpu/kursus/${course.id}` });
      db.notifications = [...notes.map((n) => ({ at, state: {}, from: 'Sistem', ...n })), ...(db.notifications || [])];
    });
  return changed;
}

// Data contoh antrean review bertanggal tetap dan dibuat sebelum aturan tanggal
// tutup penjualan: tanggal mulainya lama-lama terlewat dan tanggal tutupnya kosong,
// sehingga "Setujui dan terbitkan" terkunci. Selama masih menunggu review, tanggal
// kelasnya digeser ke depan per minggu dan tanggal tutup diisi bawaan (7 hari
// sebelum mulai). Dijalankan setiap data dimuat.
const REVIEW_SAMPLES = ['PGJ-2026-0041', 'PGJ-2026-0042', 'PGJ-2026-0043'];
export function refreshReviewSamples(db, today = todayIso()) {
  let changed = false;
  const soonest = addDays(today, 8);
  (db.submissions || [])
    .filter((s) => REVIEW_SAMPLES.includes(s.id) && s.status === 'IN_REVIEW')
    .forEach((s) =>
      (s.classes || []).forEach((k) => {
        if (!k.startDate) return;
        if (k.startDate < soonest) {
          const days = Math.ceil((new Date(soonest) - new Date(k.startDate)) / 864e5 / 7) * 7;
          k.startDate = addDays(k.startDate, days);
          if (k.endDate) k.endDate = addDays(k.endDate, days);
          changed = true;
        }
        const sold = k.paymentMethod !== 'CW' && !k.noEndDate;
        if (sold && (!k.salesCloseDate || k.salesCloseDate < today || k.salesCloseDate >= k.startDate)) {
          k.salesCloseDate = addDays(k.startDate, -7);
          changed = true;
        }
      }),
    );
  return changed;
}

// Data contoh (sekali): kelas baru k79-sale (salinan k79, Individual Wallet)
// mulai besok (hari ini H-1), penjualan ditutup kemarin, 3 pendaftar dari
// minimum 10, sehingga batal otomatis dan saldo dikembalikan; kelas mendatang lain diberi tanggal tutup bawaan (7 hari sebelum mulai).
export function seedSalesSample(db, today = todayIso()) {
  if (db.sampleFlags?.salesCloseV1) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), salesCloseV1: true };
  const published = new Set((db.courses || []).filter((c) => c.status === 'PUBLISHED' && !c.archived).map((c) => c.id));
  const hasTarget = (k) => ['individuals', 'groups', 'positions'].some((x) => (k.target?.[x] || []).length);
  (db.classes || [])
    .filter((k) => published.has(k.courseId) && !k.archived && !k.noEndDate && !hasTarget(k) && k.startDate > today && !k.salesCloseDate)
    .forEach((k) => {
      const week = addDays(k.startDate, -7);
      k.salesCloseDate = week >= today ? week : addDays(k.startDate, -1);
      if (!(Number(k.minParticipants) > 0)) k.minParticipants = Math.min(10, Number(k.quota) || 10);
    });
  const base = (db.classes || []).find((x) => x.id === 'k79');
  const start = addDays(today, 1);
  if (!base || start <= today || db.classes.some((x) => x.id === 'k79-sale')) return true;
  const k = {
    ...JSON.parse(JSON.stringify(base)),
    id: 'k79-sale',
    name: 'Batch 3 — Januari',
    batch: db.classes.filter((x) => x.courseId === base.courseId).length + 1,
    startDate: start,
    endDate: addDays(today, 3),
    paymentMethod: 'IW',
    walletId: '',
    target: { individuals: [], groups: [], positions: [] },
    seatsTaken: 0,
    salesCloseDate: addDays(today, -1),
    minParticipants: 10,
  };
  db.classes.push(k);
  const course = db.courses.find((c) => c.id === k.courseId);
  const price = Number(k.price) || 0;
  ['u-peserta', 'p3', 'd4'].forEach((userId, i) => {
    if (db.enrollments.some((e) => e.userId === userId && e.classId === k.id)) return;
    const wallet = db.wallets?.[userId]?.personal;
    const at = `${addDays(today, -10 + i)}T09:00:00`;
    // Peserta contoh: alokasi awal ditambah sebesar harga, jadi saldo sekarang
    // sudah "setelah membeli" dan riwayat wallet tetap cocok. Pegawai lain: saldo dipotong.
    const opening = userId === 'u-peserta' ? (db.walletTx || []).find((t) => t.id === 'wt-seed-1') : null;
    const canPay = price > 0 && wallet && (opening || wallet.balance >= price);
    if (canPay) {
      if (opening) opening.amount += price;
      else wallet.balance -= price;
      db.walletTx = [...(db.walletTx || []), { id: `wt-sale-${k.id}-${userId}`, userId, wallet: 'personal', action: 'reduction', amount: price, at, note: 'Pembelian kursus', courseId: k.courseId, courseTitle: course?.title || '', classId: k.id, className: k.name }];
    }
    db.enrollments.push({
      id: `e-sale-${k.id}-${userId}`,
      userId,
      courseId: k.courseId,
      classId: k.id,
      status: 'ONGOING',
      paidWith: canPay ? 'personal' : null,
      pricePaid: canPay ? price : 0,
      assigned: false,
      enrolledAt: at,
      completedAt: null,
      learningSeconds: 0,
      progress: { preTest: null, chapters: {}, postTest: null, evaluation: null },
      certificates: [],
    });
    k.seatsTaken = (k.seatsTaken || 0) + 1;
  });
  return true;
}
