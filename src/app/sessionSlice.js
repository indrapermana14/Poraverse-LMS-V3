import { createSlice } from '@reduxjs/toolkit';

// State klien global: peran yang sedang dicoba dan status sidebar.
const ROLE_KEY = 'lms-proto-role';
const SIDEBAR_KEY = 'lms-proto-sidebar';

const read = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // abaikan
  }
};

// "Coba langsung di aplikasi" di Panduan (?tutorial=…&peran=…): mulai sebagai peran
// panduan yang dibaca, sebelum penjaga halaman memilih peran lain.
const ROLES = ['peserta', 'atasan', 'vendor', 'subcon', 'crpu', 'entitas', 'superadmin'];
const params = new URLSearchParams(window.location.search);
if (params.has('tutorial') && ROLES.includes(params.get('peran'))) write(ROLE_KEY, params.get('peran'));

const sessionSlice = createSlice({
  name: 'session',
  initialState: {
    role: read(ROLE_KEY, null),
    sidebarCollapsed: read(SIDEBAR_KEY, 'false') === 'true',
  },
  reducers: {
    setRole(state, action) {
      state.role = action.payload;
      write(ROLE_KEY, action.payload);
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      write(SIDEBAR_KEY, String(state.sidebarCollapsed));
    },
  },
});

export const { setRole, toggleSidebar } = sessionSlice.actions;
export default sessionSlice.reducer;
