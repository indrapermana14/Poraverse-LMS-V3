// Hook forum kursus, kelas, dan chapter. Dipisah dari hooks.js supaya fitur ini
// berdiri sendiri; kuncinya tetap berawalan ['db'] agar ikut segar bersama data lain.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showNotification } from '@mantine/notifications';
import * as forum from './forumApi';
import { useCurrentUser, useScope } from './hooks';

const k = (...parts) => ['db', ...parts];

// Sama seperti useApiMutation di hooks.js: segarkan semua data, tampilkan pesan.
function useForumMutation(fn, success) {
  const qc = useQueryClient();
  const user = useCurrentUser();
  const scope = useScope();
  return useMutation((v) => fn({ user, scope, ...v }), {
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

// thread: { level: 'course' | 'class' | 'chapter', courseId, classId, chapterId }
export const useForum = ({ level, courseId, classId, chapterId }) => {
  const user = useCurrentUser();
  const scope = useScope();
  const ready = level === 'course' ? !!courseId : level === 'chapter' ? !!classId && !!chapterId : !!classId;
  return useQuery(k('forum', level, courseId || null, classId || null, chapterId || null, user?.id || null), () => forum.getForum({ user, scope, level, courseId, classId, chapterId }), { enabled: ready, retry: false, keepPreviousData: false });
};
export const usePostForum = () => useForumMutation(forum.postForum, (_, v) => (v.parentId ? 'Balasan terkirim' : 'Tulisan terkirim'));
export const useDeleteForumPost = () => useForumMutation(forum.deleteForumPost, 'Tulisan dihapus');
export const useSetForumPostHidden = () => useForumMutation(forum.setForumPostHidden, (_, v) => (v.hidden ? 'Tulisan disembunyikan. Penulisnya sudah diberi tahu.' : 'Tulisan ditampilkan lagi'));
