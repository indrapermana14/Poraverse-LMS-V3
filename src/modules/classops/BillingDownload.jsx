// Tombol "Unduh lampiran penagihan" (usulan layar Tahap 2, 2026-12-28): satu berkas Excel
// per kelas berisi Ringkasan, Peserta, Kehadiran, dan Penyelesaian. Dipasang di sebelah
// pilihan "Daftar peserta | Absensi" pada detail kursus (Admin Corpu) dan Kursus Saya (Vendor).
// Isi berkas disusun di src/data/billingAttachment.js.
import { useState } from 'react';
import { Button } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconDownload } from '@tabler/icons-react';
import { useScope } from '@/data/hooks';
import { getBillingAttachment } from '@/data/billingAttachment';
import { downloadWorkbook } from '@/components/download';
import { rupiah } from '@/data/format';

// unsaved: ada absensi yang belum disimpan di layar; berkas hanya memuat absensi tersimpan.
export default function BillingDownload({ classId, unsaved = false }) {
  const scope = useScope();
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      const file = await getBillingAttachment({ scope, classId });
      await downloadWorkbook(file.fileName, file.sheets);
      const s = file.summary;
      showNotification({
        color: 'teal',
        title: 'Lampiran penagihan diunduh',
        message: `${s.counted} dari ${s.participants} peserta dihitung, total biaya ${s.total ? rupiah(s.total) : 'Rp 0'}.${unsaved ? ' Absensi yang belum disimpan tidak ikut.' : ''}`,
      });
    } catch (err) {
      showNotification({ color: 'red', title: 'Lampiran penagihan belum bisa diunduh', message: err.userMessage || 'Terjadi kesalahan. Coba lagi.' });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button
      variant="default"
      leftIcon={<IconDownload size={16} />}
      loading={busy}
      disabled={!classId}
      onClick={download}
      title="Satu berkas Excel berisi ringkasan biaya, daftar peserta, kehadiran, dan penyelesaian kelas ini"
      styles={{ root: { maxWidth: '100%' } }}
    >
      Unduh lampiran penagihan
    </Button>
  );
}
