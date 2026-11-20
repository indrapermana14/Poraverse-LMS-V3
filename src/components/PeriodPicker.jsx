// Isian Periode kelas memakai plugin daterangepicker v4 (disetujui user
// 2026-11-20): dua kalender berdampingan dan pilihan cepat. Input tetap
// TextInput Mantine supaya label dan gaya sama dengan isian lain.
import { useEffect, useRef } from 'react';
import { CloseButton, TextInput } from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';
import dayjs from 'dayjs';
import DateRangePicker from 'daterangepicker';
import 'daterangepicker/daterangepicker.css';
import './periodPicker.css';

const FORMAT = 'DD/MM/YYYY';
const LOCALE = {
  format: FORMAT,
  separator: ' – ',
  applyLabel: 'Terapkan',
  cancelLabel: 'Batal',
  customRangeLabel: 'Rentang sendiri',
  daysOfWeek: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
  monthNames: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
  firstDay: 1,
};

function presets() {
  const t = dayjs();
  const q = Math.floor(t.month() / 3) * 3;
  const r = (a, b) => [a.toDate(), b.toDate()];
  return {
    'Bulan ini': r(t.startOf('month'), t.endOf('month')),
    'Triwulan ini': r(t.month(q).startOf('month'), t.month(q + 2).endOf('month')),
    'Tahun ini': r(t.startOf('year'), t.endOf('year')),
    '12 bulan terakhir': r(t.subtract(11, 'month').startOf('month'), t.endOf('month')),
    'Tahun lalu': r(t.subtract(1, 'year').startOf('year'), t.subtract(1, 'year').endOf('year')),
  };
}

const text = (v) => (v?.[0] && v?.[1] ? `${dayjs(v[0]).format(FORMAT)}${LOCALE.separator}${dayjs(v[1]).format(FORMAT)}` : '');

// value: [Date|null, Date|null]; onChange([Date, Date]) atau ([null, null]) bila dikosongkan.
export default function PeriodPicker({ value, onChange, clearable = false, placeholder = 'Pilih rentang tanggal', ...rest }) {
  const ref = useRef(null);
  const picker = useRef(null);
  const cb = useRef(onChange);
  cb.current = onChange;

  useEffect(() => {
    picker.current = new DateRangePicker(
      ref.current,
      { autoUpdateInput: false, locale: LOCALE, ranges: presets(), alwaysShowCalendars: true, showCustomRangeLabel: false, opens: 'center', drops: 'auto' },
      (start, end) => cb.current([start.toDate(), end.toDate()]),
    );
    return () => picker.current?.remove();
  }, []);

  // Isian dikendalikan dari luar: tampilkan nilai dan selaraskan kalender.
  useEffect(() => {
    if (ref.current) ref.current.value = text(value);
    if (picker.current && value?.[0] && value?.[1]) {
      picker.current.setStartDate(value[0]);
      picker.current.setEndDate(value[1]);
    }
  }, [value?.[0]?.valueOf(), value?.[1]?.valueOf()]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <TextInput
      ref={ref}
      readOnly
      placeholder={placeholder}
      icon={<IconCalendar size={16} />}
      defaultValue={text(value)}
      rightSection={clearable && value?.[0] ? <CloseButton size="sm" aria-label="Kosongkan periode" onClick={() => onChange([null, null])} /> : null}
      styles={{ input: { cursor: 'pointer' } }}
      {...rest}
    />
  );
}
