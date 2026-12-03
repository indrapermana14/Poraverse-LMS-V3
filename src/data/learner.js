// Pemilik portal peserta yang sedang dibuka. Atasan juga pegawai biasa: memakai
// Beranda dan Pengembangan Saya dengan datanya sendiri.
import { USERS } from './seed';

export function learner() {
  let role = null;
  try {
    role = localStorage.getItem('lms-proto-role');
  } catch {
    // abaikan
  }
  return USERS[role === 'atasan' ? 'atasan' : 'peserta'];
}
