// Gambar dan dokumen profil mitra disimpan di IndexedDB browser (penyimpanan
// yang sama dengan video dan gambar unggahan lain), bukan di localStorage.
// Data profil hanya menyimpan id berkasnya. Berkas hanya tersedia di browser
// tempat diunggah (batasan prototype tanpa server).
import { useEffect, useState } from 'react';
import { Box } from '@mantine/core';
import { compressImage } from '@/components/imageTools';
import { getVideo, putVideo } from '@/data/videoStore';

const newId = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const IMAGE_ACCEPT = 'image/png,image/jpeg';
export const IMAGE_RULE = {
  logo: { maxWidth: 400, maxHeight: 400, maxBytes: 5 * 1024 * 1024 },
  cover: { maxWidth: 1600, maxHeight: 520, maxBytes: 5 * 1024 * 1024 },
  gallery: { maxWidth: 1280, maxHeight: 960, maxBytes: 5 * 1024 * 1024 },
};

// Gambar diperkecil dulu, lalu disimpan sebagai berkas di browser.
export async function storeImage(file, rule) {
  const out = await compressImage(file, rule);
  const blob = await (await fetch(out.dataUrl)).blob();
  return putVideo(newId('pp-img'), blob);
}

export const storeFile = (file) => putVideo(newId('pp-doc'), file);

// Hapus berkas yang tidak dipakai lagi. Gagal menghapus tidak mengganggu pengguna.
export function removeMedia(id) {
  if (!id || !window.indexedDB) return;
  try {
    const req = window.indexedDB.open('lms-proto-media', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('videos');
    req.onsuccess = () => {
      try {
        req.result.transaction('videos', 'readwrite').objectStore('videos').delete(id);
      } catch {
        // Diabaikan: berkas yatim tidak tampil di mana pun.
      }
    };
  } catch {
    // Diabaikan.
  }
}

// undefined = masih memuat, null = tidak ada di browser ini.
export function useMediaUrl(id) {
  const [src, setSrc] = useState(id ? undefined : null);
  useEffect(() => {
    if (!id) {
      setSrc(null);
      return undefined;
    }
    let url;
    let live = true;
    setSrc(undefined);
    getVideo(id)
      .then((blob) => {
        if (!live) return;
        url = blob ? URL.createObjectURL(blob) : null;
        setSrc(url);
      })
      .catch(() => live && setSrc(null));
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);
  return src;
}

// Gambar tersimpan yang mengisi wadahnya; `fallback` tampil bila berkas tidak ada.
export function MediaImage({ id, alt = '', fit = 'cover', fallback = null, sx }) {
  const src = useMediaUrl(id);
  if (!src) return fallback;
  return <Box component="img" src={src} alt={alt} sx={{ width: '100%', height: '100%', objectFit: fit, display: 'block', ...sx }} />;
}

// Unduh dokumen tersimpan. Mengembalikan false bila berkas tidak ada di browser ini.
export async function downloadMedia(id, name) {
  const blob = await getVideo(id).catch(() => null);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name || 'dokumen';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}
