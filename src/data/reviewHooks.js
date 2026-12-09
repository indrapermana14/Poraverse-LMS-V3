// Hook daftar ulasan kursus. Kuncinya berawalan ['db'], jadi ikut segar setelah
// peserta mengirim penilaian kelas.
import { useQuery } from '@tanstack/react-query';
import { getCourseReviews, REVIEW_PAGE } from './reviewApi';
import { useCurrentUser } from './hooks';

const k = (...parts) => ['db', ...parts];

export const useCourseReviews = ({ courseId, star = null, sort = 'new', limit = REVIEW_PAGE }) => {
  const user = useCurrentUser();
  return useQuery(k('courseReviews', courseId, user?.id || null, star, sort, limit), () => getCourseReviews({ courseId, userId: user?.id || null, star, sort, limit }), { enabled: !!courseId, keepPreviousData: true, retry: false });
};

// Hanya angka ringkasan (rata-rata, jumlah, sebaran bintang) untuk kepala halaman.
export const useCourseReviewSummary = (courseId) => {
  const q = useCourseReviews({ courseId, limit: 0 });
  return { ...q, data: q.data?.summary || null };
};
