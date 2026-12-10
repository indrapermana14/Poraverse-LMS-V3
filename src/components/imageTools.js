// Gambar unggahan diperkecil di browser sebelum disimpan, supaya penyimpanan
// lokal prototype (localStorage, ±5 MB) tidak cepat penuh.
export function compressImage(file, { maxWidth = 1200, maxHeight = 400, maxBytes = 2 * 1024 * 1024, quality = 0.82, keepAlpha = false } = {}) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('Tidak ada berkas.'));
    if (!/image\/(png|jpe?g)/.test(file.type)) return reject(new Error('Format gambar harus PNG atau JPG.'));
    if (file.size > maxBytes) return reject(new Error(`Ukuran gambar maksimal ${Math.round(maxBytes / 1024 / 1024)} MB.`));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gambar tidak bisa dibaca.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Gambar tidak bisa dibaca.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        // keepAlpha: logo dan tanda tangan tetap berlatar transparan (PNG).
        if (!keepAlpha) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({ dataUrl: keepAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality), name: file.name, width: canvas.width, height: canvas.height, naturalWidth: img.width, naturalHeight: img.height });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
