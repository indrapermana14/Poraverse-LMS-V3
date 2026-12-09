// Penyimpanan berkas video chapter di IndexedDB browser. localStorage terlalu
// kecil untuk video, jadi data chapter hanya menyimpan metadata (nama, ukuran,
// durasi, id) dan berkasnya disimpan di sini. Hanya tersedia di browser yang
// sama tempat video diunggah (batasan prototype tanpa server).

// Batas video materi chapter (catatan user 2026-12-09): berkas asli sampai 2 GB,
// dikompres di browser. Hasil diusahakan di bawah 100 MB dan paling besar 200 MB
// selama gambar masih tajam; video yang lebih panjang boleh lebih besar.
export const LESSON_VIDEO_LIMITS = { sourceBytes: 2 * 1024 ** 3, aimBytes: 100 * 1024 ** 2, capBytes: 200 * 1024 ** 2 };

const DB_NAME = 'lms-proto-media';
const STORE = 'videos';

function open() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('Browser tidak mendukung penyimpanan video.'));
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Penyimpanan video tidak bisa dibuka.'));
  });
}

export async function putVideo(id, blob) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(blob, id);
    tx.oncomplete = () => resolve(id);
    tx.onerror = () => reject(tx.error || new Error('Video gagal disimpan. Ruang penyimpanan browser mungkin penuh.'));
  });
}

export async function getVideo(id) {
  if (!id) return null;
  const db = await open();
  return new Promise((resolve) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

// Durasi video (detik) dibaca dari metadata berkas.
export function readDuration(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.onloadedmetadata = () => {
      const d = Number.isFinite(v.duration) ? Math.round(v.duration) : null;
      URL.revokeObjectURL(url);
      resolve(d);
    };
    v.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    v.src = url;
  });
}

export const formatDuration = (sec) => {
  if (!sec && sec !== 0) return '-';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
};

export const formatSize = (bytes) => {
  if (!bytes) return '';
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
};
