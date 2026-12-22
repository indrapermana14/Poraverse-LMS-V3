// Master Vendor: masa berlaku dan Freeze otomatis (Fase 4). Tanpa import supaya
// bisa dipakai seed.js tanpa import melingkar.

// Sisa hari masa berlaku; negatif = sudah lewat; null = tanpa tanggal.
export function vendorDaysLeft(v, today = new Date()) {
  if (!v?.validUntil) return null;
  // 0 = hari terakhir masih berlaku, -1 = kemarin sudah berakhir.
  const end = new Date(`${v.validUntil}T00:00:00`);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((end - start) / 86400000);
}

// Masa berlaku habis → otomatis Freeze (keputusan Fase 4). Dipanggil saat data dimuat.
export function applyVendorExpiry(db, today = new Date()) {
  let changed = false;
  (db.vendors || []).forEach((v) => {
    if (v.status !== 'ACTIVE') return;
    const left = vendorDaysLeft(v, today);
    if (left === null || left >= 0) return;
    v.statusHistory = v.statusHistory || [];
    v.statusHistory.unshift({ at: today.toISOString(), by: 'Sistem', from: 'ACTIVE', to: 'FREEZE', reason: `Masa berlaku habis (${v.validUntil})` });
    v.status = 'FREEZE';
    v.statusReason = 'Masa berlaku habis';
    v.frozenBySystem = true;
    // Ditulis langsung (bukan lewat notify.js) supaya tidak ada import melingkar dengan seed.js.
    const p = (n) => String(n).padStart(2, '0');
    const at = `${today.getFullYear()}-${p(today.getMonth() + 1)}-${p(today.getDate())}T${p(today.getHours())}:${p(today.getMinutes())}:${p(today.getSeconds())}`;
    const [y, mo, d] = v.validUntil.split('-');
    const end = `${Number(d)} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(mo) - 1]} ${y}`;
    const reason = `Masa berlaku berakhir ${end}. Kelas berjalan tetap bisa diselesaikan; pengajuan baru dibuka lagi setelah tanggal berakhir diperpanjang.`;
    const base = { at, state: {}, category: 'MITRA', subject: v.name, reason, from: 'Sistem' };
    db.notifications = [
      { ...base, id: `nt-freeze-${v.id}-${v.validUntil}`, to: `vendor:${v.id}`, title: 'Status Vendor menjadi Freeze', link: '/vendor' },
      { ...base, id: `nt-freeze-adm-${v.id}-${v.validUntil}`, to: `admin:${v.entityId}`, title: 'Vendor dibekukan otomatis, masa berlaku habis', link: '/crpu/vendor' },
      ...(db.notifications || []),
    ];
    changed = true;
  });
  return changed;
}


// Masa berlaku Subcon (catatan user 2026-12-16): yang habis otomatis Nonaktif, bukan
// Freeze (dikonfirmasi user 2026-12-22); Subcon, Vendor induk, dan Admin diberi tahu.
export function applySubconExpiry(db, today = new Date()) {
  let changed = false;
  (db.subcons || []).forEach((s) => {
    if (s.status !== 'ACTIVE' && s.status !== 'FREEZE') return;
    const left = vendorDaysLeft(s, today);
    if (left === null || left >= 0) return;
    s.statusHistory = s.statusHistory || [];
    s.statusHistory.unshift({ at: today.toISOString(), by: 'Sistem', from: s.status, to: 'INACTIVE', reason: `Masa berlaku habis (${s.validUntil})` });
    // Yang tadinya Freeze tidak ikut aktif lagi hanya karena tanggalnya diperpanjang.
    s.expiredBySystem = s.status === 'ACTIVE';
    s.status = 'INACTIVE';
    s.statusReason = 'Masa berlaku habis';
    const v = (db.vendors || []).find((x) => x.id === s.vendorId);
    const p = (n) => String(n).padStart(2, '0');
    const at = `${today.getFullYear()}-${p(today.getMonth() + 1)}-${p(today.getDate())}T${p(today.getHours())}:${p(today.getMinutes())}:${p(today.getSeconds())}`;
    const [y, mo, d] = s.validUntil.split('-');
    const end = `${Number(d)} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][Number(mo) - 1]} ${y}`;
    const reason = `Masa berlaku berakhir ${end}. Tugas yang sudah ada tetap berjalan; Subcon bisa dipilih lagi setelah tanggal berakhir diperpanjang.`;
    const base = { at, state: {}, category: 'MITRA', subject: s.name, reason, from: 'Sistem' };
    db.notifications = [
      { ...base, id: `nt-sub-exp-own-${s.id}-${s.validUntil}`, to: `subcon:${s.id}`, title: 'Status Subcon menjadi Nonaktif', link: '/subcon' },
      { ...base, id: `nt-sub-exp-${s.id}-${s.validUntil}`, to: `vendor:${s.vendorId}`, title: 'Subcon dinonaktifkan otomatis, masa berlaku habis', link: '/vendor/subcon' },
      ...(v ? [{ ...base, id: `nt-sub-exp-adm-${s.id}-${s.validUntil}`, to: `admin:${v.entityId}`, title: 'Subcon dinonaktifkan otomatis, masa berlaku habis', link: '/crpu/subcon' }] : []),
      ...(db.notifications || []),
    ];
    changed = true;
  });
  return changed;
}
