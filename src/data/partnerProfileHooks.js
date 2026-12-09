// Hook Profil Vendor/Subcon dan evaluasi mitra. Dipisah dari hooks.js supaya
// modulnya berdiri sendiri; pola kunci dan pemberitahuannya sama.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showNotification } from '@mantine/notifications';
import { useCurrentUser, useScope } from './hooks';
import * as api from './partnerProfileApi';

const k = (...parts) => ['db', ...parts];

function useProfileMutation(fn, success) {
  const qc = useQueryClient();
  return useMutation(fn, {
    onSuccess: (data, vars) => {
      qc.invalidateQueries(['db']);
      const msg = typeof success === 'function' ? success(data, vars) : success;
      if (msg) showNotification({ message: msg, color: 'teal' });
    },
    onError: (err) => {
      qc.invalidateQueries(['db']);
      showNotification({ title: 'Tidak bisa diproses', message: err.userMessage || 'Terjadi kesalahan. Coba lagi.', color: 'red' });
    },
  });
}

export const usePartnerProfile = (kind, id) => {
  const scope = useScope();
  const user = useCurrentUser();
  return useQuery(k('partnerProfile', kind, id, scope.role), () => api.getPartnerProfile({ scope, user, kind, id }), { enabled: !!id, retry: false });
};

// Semua perubahan membawa cakupan dan pengguna aktif.
const useActor = (fn, success) => {
  const scope = useScope();
  const user = useCurrentUser();
  return useProfileMutation((v) => fn({ scope, user, by: user?.name, ...v }), success);
};

export const useSavePartnerProfile = () => useActor(api.savePartnerProfile, 'Profil tersimpan');
export const useSavePartnerContact = () => useActor(api.savePartnerContact, (_, v) => (v.contact?.id ? 'Kontak diperbarui' : 'Kontak ditambahkan'));
export const useDeletePartnerContact = () => useActor(api.deletePartnerContact, 'Kontak dihapus');
export const useAddGalleryItem = () => useActor(api.addGalleryItem, 'Gambar ditambahkan ke galeri');
export const useDeleteGalleryItem = () => useActor(api.deleteGalleryItem, 'Gambar dihapus dari galeri');
export const useAddPartnerDocument = () => useActor(api.addPartnerDocument, 'Dokumen diunggah');
export const useDeletePartnerDocument = () => useActor(api.deletePartnerDocument, 'Dokumen dihapus');
export const useSavePartnerEvaluation = () => useActor(api.savePartnerEvaluation, (replaced) => (replaced ? 'Evaluasi periode ini diperbarui' : 'Evaluasi tersimpan dan dikirim ke mitra'));
