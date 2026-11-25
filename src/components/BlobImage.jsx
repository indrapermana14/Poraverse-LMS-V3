// Gambar unggahan (disimpan di browser) tampil lewat id-nya.
import { useEffect, useState } from 'react';
import { Text, UnstyledButton } from '@mantine/core';
import { getVideo } from '@/data/videoStore';

export default function BlobImage({ id, alt, onClick }) {
  const [src, setSrc] = useState(undefined);
  useEffect(() => {
    let url;
    let live = true;
    getVideo(id)
      .then((b) => {
        if (!live) return;
        url = b && URL.createObjectURL(b);
        setSrc(url || null);
      })
      .catch(() => live && setSrc(null));
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);
  if (src === undefined) return null;
  if (!src)
    return (
      <Text size="xs" color="dimmed" mt="sm">
        Gambar hanya tersedia di browser tempat diunggah.
      </Text>
    );
  return (
    <UnstyledButton mt="sm" disabled={!onClick} onClick={() => onClick?.(src)} aria-label={`Perbesar: ${alt}`} sx={{ display: 'block' }}>
      <img src={src} alt={alt} style={{ maxWidth: '100%', maxHeight: 420, borderRadius: 8, border: '1px solid #E4E8EE', display: 'block' }} />
    </UnstyledButton>
  );
}
