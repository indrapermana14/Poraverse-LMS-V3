// Berkas jawaban soal "unggah file". Prototype tanpa server: berkas disimpan di
// IndexedDB browser (penyimpanan yang sama dengan video materi), jadi hanya bisa
// dibuka di browser tempat peserta mengunggahnya. Data tes menyimpan metadatanya.
import { getVideo, putVideo } from '@/data/videoStore';

// `files`: { [idSoal]: File }. Mengembalikan { [idSoal]: { key, name, size, type } }.
// Bila penyimpanan gagal (mis. mode privat), nama berkas tetap tercatat.
export async function storeAnswerFiles(enrollmentId, test, files = {}) {
  const out = {};
  await Promise.all(
    Object.entries(files).map(async ([qid, file]) => {
      if (!file) return;
      const meta = { key: null, name: file.name, size: file.size, type: file.type };
      try {
        meta.key = await putVideo(`ans-${enrollmentId}-${test}-${qid}-${Date.now().toString(36)}`, file);
      } catch {
        meta.key = null;
      }
      out[qid] = meta;
    }),
  );
  return out;
}

// Membuka berkas jawaban di tab baru. false bila berkasnya tidak ada di browser ini.
export async function openAnswerFile(meta) {
  if (!meta?.key) return false;
  const blob = await getVideo(meta.key).catch(() => null);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return true;
}
