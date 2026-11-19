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
    changed = true;
  });
  return changed;
}

