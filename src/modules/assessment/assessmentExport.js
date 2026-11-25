// Unduh data assessment: CSV (data mentah), Excel (.xls berbasis tabel HTML,
// terbuka di Excel tanpa library), dan PDF lewat dialog cetak browser.
import { formatDate, formatDateTime } from '@/data/format';
import { csvCell, textStyle } from '@/data/sheetSafe';
import { OTHER, plainText } from '@/data/assessmentApi';
import { analyticsOf, predicate, questionStats } from './AssessmentBits';

const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60);
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const shownName = (a, r, i) => (a.anonymous ? `Responden #${i + 1}` : r.name);

function answerText(q, v, answers = {}) {
  if (v === undefined || v === null || v === '') return '';
  const other = (answers[`${q.id}${OTHER}`] || '').trim();
  const label = (id) => (id === OTHER ? `Lainnya: ${other}` : q.options.find((o) => o.id === id)?.label || '');
  if (q.type === 'single') return label(v);
  if (q.type === 'multi') return (v || []).map(label).filter(Boolean).join('; ');
  return String(v);
}

function responseRows(a) {
  return a.responses.map((r, i) => [
    shownName(a, r, i),
    a.anonymous ? '-' : r.nipp,
    r.entityName,
    formatDateTime(r.submittedAt),
    Math.round(r.durationSec / 6) / 10,
    a.maxScore ? r.score : '-',
    ...a.questions.map((q) => answerText(q, r.answers[q.id], r.answers)),
  ]);
}
const responseHead = (a) => ['Responden', 'NIPP', 'Entitas', 'Tanggal mengisi', 'Durasi (menit)', 'Skor', ...a.questions.map((q, i) => `P${i + 1}. ${q.text}`)];

function download(content, type, name) {
  const blob = new Blob([content], { type });
  const el = document.createElement('a');
  el.href = URL.createObjectURL(blob);
  el.download = name;
  document.body.appendChild(el);
  el.click();
  el.remove();
  URL.revokeObjectURL(el.href);
}

export function exportCsv(a) {
  const lines = [responseHead(a).map(csvCell).join(','), ...responseRows(a).map((row) => row.map(csvCell).join(','))];
  download(`﻿${lines.join('\n')}`, 'text/csv;charset=utf-8', `${slug(a.title)}-data.csv`);
}

function summaryTables(a) {
  const an = analyticsOf(a);
  const kv = [
    ['Judul', a.title],
    ['Kategori', a.category],
    ['Modul', a.module],
    ['Inisiator', a.initiator],
    ['Periode', `${formatDate(a.schedule.start)} – ${formatDate(a.schedule.end)}`],
    ['Total responden', `${a.responseCount} dari ±${a.targetCount}`],
    ['Tingkat respon', `${a.responseRate}%`],
    ['Skor rata-rata', a.maxScore ? `${a.avgScore ?? '-'} / ${a.maxScore}${an.scorePct !== null ? ` (${predicate(an.scorePct).label})` : ''}` : '-'],
    ['Indeks kepuasan', a.avgRating !== null ? `${a.avgRating} / 5` : '-'],
    ['Net Promoter Score', an.nps !== null ? `${an.nps > 0 ? '+' : ''}${an.nps}` : '-'],
    ['Durasi rata-rata', `${an.duration} menit`],
    ['Kesimpulan', an.conclusion],
  ];
  const perQ = a.questions
    .map((qq, i) => {
      const st = questionStats(qq, a.responses);
      const body = st.texts
        ? st.texts.map((t) => `<tr><td colspan="3" style="${textStyle(t)}">${esc(t)}</td></tr>`).join('')
        : st.rows.map((r) => `<tr><td style="${textStyle(r.label)}">${esc(r.label)}</td><td>${r.count}</td><td>${st.answered ? Math.round((r.count / st.answered) * 100) : 0}%</td></tr>`).join('');
      return `<h3>P${i + 1}. ${esc(qq.text)}</h3><table border="1" cellpadding="4"><tr><th>Jawaban</th><th>Jumlah</th><th>%</th></tr>${body}</table>`;
    })
    .join('');
  return {
    an,
    summary: `<table border="1" cellpadding="4">${kv.map(([k, v]) => `<tr><th align="left">${esc(k)}</th><td style="${textStyle(v)}">${esc(v)}</td></tr>`).join('')}</table>`,
    perQ,
  };
}

export function exportExcel(a) {
  const { summary, perQ } = summaryTables(a);
  const rows = responseRows(a)
    .map((row) => `<tr>${row.map((c) => `<td style="${textStyle(c)}">${esc(c)}</td>`).join('')}</tr>`)
    .join('');
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>
<h2>${esc(a.title)}</h2>${summary}<br/>${perQ}<br/><h3>Jawaban responden</h3>
<table border="1" cellpadding="4"><tr>${responseHead(a).map((h) => `<th>${esc(h)}</th>`).join('')}</tr>${rows}</table></body></html>`;
  download(html, 'application/vnd.ms-excel;charset=utf-8', `${slug(a.title)}-laporan.xls`);
}

// Laporan siap cetak; pengguna memilih "Simpan sebagai PDF" di dialog cetak.
export function exportPdf(a) {
  const { summary, perQ } = summaryTables(a);
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(a.title)}</title>
<style>body{font-family:Inter,Arial,sans-serif;color:#1f2937;margin:32px}h1{font-size:22px;margin:0 0 4px}h3{font-size:14px;margin:18px 0 6px}
table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #d0d7de;padding:6px 8px;text-align:left;vertical-align:top}th{background:#f3f5f8}
.muted{color:#667085;font-size:12px;margin-bottom:16px}</style></head><body>
<h1>${esc(a.title)}</h1><div class="muted">Laporan assessment · ${esc(plainText(a.description)).slice(0, 200)}</div>${summary}${perQ}
<script>window.onload=function(){window.print();}<\/script></body></html>`);
  w.document.close();
  return true;
}
