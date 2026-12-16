// Bagian kecil yang dipakai bersama di Manajemen Wallet.
import { Badge } from '@mantine/core';
import { WALLET_TYPES } from '@/data/seedExtra';

export const digits = (v) => String(v ?? '').replace(/\D/g, '');
// Format isian nominal: "Rp 1.000.000".
export const fmt = (v) => {
  const d = digits(v);
  return d ? `Rp ${d.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}` : '';
};
export const moneyProps = { hideControls: true, parser: digits, formatter: fmt, min: 0 };

// Nominal ringkas untuk grafik dan kartu: "Rp 493,75 M", "Rp 22 jt".
export function rpShort(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const cut = (div, unit) => `${n < 0 ? '−' : ''}Rp ${(abs / div).toLocaleString('id-ID', { maximumFractionDigits: 2 })} ${unit}`;
  if (abs >= 1e12) return cut(1e12, 'T');
  if (abs >= 1e9) return cut(1e9, 'M');
  if (abs >= 1e6) return cut(1e6, 'jt');
  return `${n < 0 ? '−' : ''}Rp ${abs.toLocaleString('id-ID')}`;
}

// Warna tetap per jenis wallet, dipakai di kartu anggaran dan grafik.
export const TYPE_META = {
  IW: { label: 'Individual Wallet', short: 'IW', color: '#F2A93B', badge: 'yellow' },
  CW: { label: 'Corporate Wallet', short: 'CW', color: '#0B5FA5', badge: 'pelindo' },
  GW: { label: 'Group Wallet', short: 'GW', color: '#9C36B5', badge: 'grape' },
  EW: { label: 'Entitas Wallet', short: 'EW', color: '#0C8599', badge: 'cyan' },
};

export const TypeBadge = ({ type }) => (
  <Badge color={TYPE_META[type]?.badge || WALLET_TYPES[type]?.color || 'gray'} variant="light" sx={{ textTransform: 'none' }}>
    {TYPE_META[type]?.label || WALLET_TYPES[type]?.label || 'Anggaran'}
  </Badge>
);
