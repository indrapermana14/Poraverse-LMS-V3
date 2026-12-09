// Impor chapter dan soal dari berkas CSV yang diisi di Excel (keputusan user
// 2026-12-09: tanpa library .xlsx). Berkas dibaca menjadi daftar baris berstatus
// supaya pengguna melihat pratinjau dan galat per baris sebelum apa pun disimpan.
// Kelengkapan tiap baris diperiksa dengan aturan yang sama dengan editor materi.
import { uid } from '@/data/db';
import { CHAPTER_TYPES, QUESTION_TYPES, missingChapter, missingQuestion, missingTestQuestion } from '@/data/rules';
import { decodeBytes, downloadCsvFile, looksLikeExcel, parseCsv } from './csv';

export const IMPORT_STATUS = {
  ok: { label: 'Siap diimpor', color: 'teal' },
  warn: { label: 'Siap, perlu dilengkapi', color: 'yellow' },
  error: { label: 'Perlu diperbaiki', color: 'red' },
  skip: { label: 'Dilewati', color: 'gray' },
};

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const SAVE_HINT = '# Simpan dari Excel lewat File > Save As > "CSV UTF-8 (Comma delimited)" atau "CSV", lalu unggah berkasnya di halaman materi.';
const EXAMPLE_HINT = '# Baris yang kolom No-nya berisi "contoh" tidak ikut diimpor. Baris yang diawali tanda # juga diabaikan.';

const norm = (v) => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
// Judul kolom dicocokkan tanpa keterangan di dalam kurung.
const headKey = (h) => norm(h).split(' (')[0];
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Chapter ----------

export const CHAPTER_COLUMNS = [
  'No',
  'Nama chapter',
  'Tipe chapter (Artikel / Link / Video / Dokumen / Kuis)',
  'Learning Hours (menit)',
  'Isi artikel atau tautan materi',
  'Ringkasan (opsional)',
  'Poin penting (opsional, pisahkan dengan tanda |)',
];
// Tipe yang isinya bisa ditulis di sel; sisanya hanya diimpor kerangkanya.
const FULL_IMPORT = ['artikel', 'link'];
const SKELETON_NOTE = {
  video: 'Berkas video diunggah di halaman ini setelah impor.',
  dokumen: 'Berkas dokumen dipilih di halaman ini setelah impor.',
  kuis: 'Soal kuis ditambahkan atau diimpor di halaman ini setelah impor.',
};
const CHAPTER_ALIASES = { tautan: 'link', url: 'link', article: 'artikel', teks: 'artikel', document: 'dokumen', berkas: 'dokumen', quiz: 'kuis' };

function chapterType(raw) {
  const s = norm(raw);
  if (!s) return '';
  if (CHAPTER_ALIASES[s]) return CHAPTER_ALIASES[s];
  return Object.keys(CHAPTER_TYPES).find((k) => k === s || CHAPTER_TYPES[k].label.toLowerCase() === s);
}

// "45", "45 menit", atau "1 jam 30 menit" menjadi menit; selain itu undefined.
function toMinutes(raw) {
  const s = norm(raw);
  if (!s) return '';
  if (/^\d+$/.test(s)) return Number(s);
  const m = s.match(/^(?:(\d+)\s*jam)?\s*(?:(\d+)\s*(?:menit|mnt|m))?$/);
  if (m && (m[1] || m[2])) return Number(m[1] || 0) * 60 + Number(m[2] || 0);
  return undefined;
}

export function downloadChapterTemplate() {
  downloadCsvFile('templat-impor-chapter.csv', [
    ['# TEMPLAT IMPOR CHAPTER. Isi mulai di bawah baris judul kolom, satu baris untuk satu chapter. Urutan baris menjadi urutan chapter.'],
    ['# Tipe Artikel: kolom "Isi" berisi teks artikel. Tipe Link: kolom "Isi" berisi alamat halaman, diawali https://'],
    ['# Tipe Video, Dokumen, dan Kuis hanya diimpor kerangkanya (nama, Learning Hours, ringkasan). Berkas video, berkas dokumen, dan soal kuis dilengkapi di halaman materi setelah impor.'],
    [SAVE_HINT],
    [EXAMPLE_HINT],
    CHAPTER_COLUMNS,
    ['contoh', 'Mengenal alat pelindung diri', 'Artikel', 20, 'Alat pelindung diri wajib dipakai di area dermaga. Tulis isi artikel di sel ini; baris baru di dalam sel boleh dipakai.', 'Jenis alat pelindung diri dan kapan dipakai.', 'Helm dan rompi wajib di dermaga | Periksa alat sebelum dipakai'],
    ['contoh', 'Peraturan keselamatan pelabuhan', 'Link', 15, 'https://contoh.id/peraturan-keselamatan', 'Bacaan dari halaman luar Portaverse.', ''],
    ['contoh', 'Video: cara memakai harness', 'Video', 10, '', 'Berkas video diunggah setelah impor.', ''],
    ['contoh', 'Panduan tanggap darurat', 'Dokumen', 30, '', 'Berkas PDF dipilih setelah impor.', ''],
    ['contoh', 'Kuis akhir chapter', 'Kuis', 10, '', 'Soal kuis diisi setelah impor.', ''],
  ]);
}

// ---------- Soal ----------

// `scoring` = pre-test/post-test (poin per pilihan); tanpa itu = kuis chapter
// (pilihan ganda dengan satu jawaban benar, tanpa poin).
export function questionColumns(scoring) {
  return ['No', `Tipe soal (${Object.values(QUESTION_TYPES).join(' / ')})`, 'Pertanyaan', ...LETTERS.map((l) => `Pilihan ${l}`), 'Jawaban benar (huruf pilihan, mis. B atau A,C)', ...(scoring ? ['Poin', 'Wajib diisi (Ya/Tidak)'] : [])];
}
const QUESTION_ALIASES = {
  pg: 'mc',
  'multiple choice': 'mc',
  'kotak centang': 'checkbox',
  'pilihan jamak': 'checkbox',
  'jawaban lebih dari satu': 'checkbox',
  esai: 'essay',
  essai: 'essay',
  uraian: 'essay',
  upload: 'upload',
  'upload file': 'upload',
  'unggah berkas': 'upload',
};
function questionType(raw) {
  const s = norm(raw);
  if (!s) return '';
  if (QUESTION_ALIASES[s]) return QUESTION_ALIASES[s];
  return Object.keys(QUESTION_TYPES).find((k) => k === s || QUESTION_TYPES[k].toLowerCase() === s);
}

export function downloadQuestionTemplate({ scoring = false, allowed } = {}) {
  const types = allowed || (scoring ? ['mc', 'checkbox', 'essay', 'upload'] : ['mc', 'essay', 'upload']);
  const cols = questionColumns(scoring);
  const row = (type, text, options, answer, points) => {
    const base = ['contoh', QUESTION_TYPES[type], text, ...LETTERS.map((_, i) => options[i] || ''), answer];
    return scoring ? [...base, points, 'Ya'] : base;
  };
  const examples = {
    mc: row('mc', 'Alat pelindung kepala yang wajib dipakai di dermaga adalah…', ['Topi kain', 'Helm keselamatan', 'Kacamata'], 'B', 10),
    checkbox: row('checkbox', 'Mana saja yang termasuk alat pelindung diri?', ['Helm', 'Rompi', 'Payung', 'Sepatu keselamatan'], 'A,B,D', 5),
    essay: row('essay', 'Jelaskan langkah pertama saat melihat tumpahan minyak di dermaga.', [], '', 20),
    upload: row('upload', 'Unggah foto daftar periksa alat pelindung diri yang sudah Anda isi.', [], '', 20),
  };
  downloadCsvFile(scoring ? 'templat-impor-soal-tes.csv' : 'templat-impor-soal-kuis.csv', [
    [`# TEMPLAT IMPOR SOAL ${scoring ? 'PRE-TEST / POST-TEST' : 'KUIS'}. Isi mulai di bawah baris judul kolom, satu baris untuk satu soal.`],
    [`# Tipe soal yang diterima: ${types.map((t) => QUESTION_TYPES[t]).join(', ')}.`],
    ['# Tulis pilihan jawaban di kolom Pilihan A sampai F (minimal 2). Kolom "Jawaban benar" diisi huruf pilihannya.'],
    ...(scoring
      ? [
          ['# Kolom "Poin": untuk soal pilihan, poin diberikan ke setiap pilihan yang benar. Untuk Essay dan Unggah file, itu poin soalnya. Kosong dianggap 1.'],
          ['# Soal "Pilihan lebih dari satu": tulis semua huruf yang benar dipisah koma. Peserta boleh mencentang sebanyak jumlah jawaban benar.'],
        ]
      : []),
    ...(types.some((t) => t === 'essay' || t === 'upload') ? [['# Essay dan Unggah file tidak memakai kolom pilihan dan jawaban benar.']] : []),
    [SAVE_HINT],
    [EXAMPLE_HINT],
    cols,
    ...types.map((t) => examples[t]),
  ]);
}

// ---------- Membaca berkas ----------

// Mengembalikan { records } atau { fatal } bila berkas tidak bisa dipakai.
export async function readImportFile(file) {
  const buffer = await file.arrayBuffer();
  if (looksLikeExcel(buffer) || /\.xlsx?$/i.test(file.name || '')) {
    return { fatal: 'Berkas ini masih berformat Excel (.xlsx). Di Excel pilih File > Save As, pilih jenis "CSV UTF-8 (Comma delimited)", lalu unggah berkas .csv-nya.' };
  }
  return { records: parseCsv(decodeBytes(buffer)) };
}

// Baris judul kolom dan pencari sel per judul.
function withHeader(records, required, kindLabel) {
  if (!records.length) return { fatal: 'Berkas kosong. Isi templat yang diunduh dari halaman ini, lalu unggah lagi.' };
  const [head, ...rows] = records;
  const keys = head.cells.map(headKey);
  const missing = required.filter((r) => !keys.includes(r.toLowerCase()));
  if (missing.length) {
    return { fatal: `Kolom "${missing[0]}" tidak ditemukan di baris judul. Gunakan templat ${kindLabel} yang diunduh dari halaman ini dan jangan ubah judul kolomnya.` };
  }
  if (!rows.length) return { fatal: 'Berkas belum berisi baris data di bawah judul kolom.' };
  const cellOf = (r, name) => {
    const i = keys.indexOf(name.toLowerCase());
    return i < 0 ? '' : String(r.cells[i] ?? '').trim();
  };
  return { rows, cellOf, hasColumn: (name) => keys.includes(name.toLowerCase()) };
}
const isExample = (no) => norm(no).startsWith('contoh');
const withPrefix = (line, list) => list.map((m) => `Baris ${line}: ${m}`);
const finish = (items) => ({
  items,
  count: {
    ready: items.filter((x) => x.value).length,
    error: items.filter((x) => x.status === 'error').length,
    skip: items.filter((x) => x.status === 'skip').length,
  },
});

export function parseChapterRows(records) {
  const h = withHeader(records, ['Nama chapter', 'Tipe chapter', 'Learning Hours'], 'chapter');
  if (h.fatal) return { fatal: h.fatal, items: [], count: { ready: 0, error: 0, skip: 0 } };
  return finish(
    h.rows.map((r, n) => {
      const title = h.cellOf(r, 'Nama chapter');
      const rawType = h.cellOf(r, 'Tipe chapter');
      if (isExample(h.cellOf(r, 'No'))) return { line: r.line, status: 'skip', title, typeLabel: rawType, messages: ['Baris contoh dari templat, tidak diimpor.'], value: null };
      const errors = [];
      const notes = [];
      const type = chapterType(rawType);
      if (rawType && !type) errors.push(`Tipe chapter "${rawType}" tidak dikenali. Pilih salah satu: ${Object.values(CHAPTER_TYPES).map((t) => t.label).join(', ')}.`);
      const rawMinutes = h.cellOf(r, 'Learning Hours');
      const minutes = toMinutes(rawMinutes);
      if (minutes === undefined) errors.push(`Learning Hours "${rawMinutes}" bukan angka menit. Tulis angkanya saja, misalnya 45.`);
      else if (minutes !== '' && (minutes < 1 || minutes > 600)) errors.push('Learning Hours harus antara 1 dan 600 menit.');
      const content = h.cellOf(r, 'Isi artikel atau tautan materi');
      const chapter = {
        id: `${uid('ch')}${n}`, // nomor baris mencegah id kembar dalam satu impor
        title,
        type: type || '',
        minutes: typeof minutes === 'number' ? minutes : '',
        url: '',
        summary: h.cellOf(r, 'Ringkasan'),
        points: h.cellOf(r, 'Poin penting').split(/\s*\|\s*|\n/).map((p) => p.trim()).filter(Boolean),
      };
      if (type === 'artikel') chapter.body = content;
      if (type === 'link') {
        chapter.url = content;
        if (content && !/^https?:\/\/\S+$/i.test(content)) errors.push('Tautan materi harus berupa satu alamat yang diawali https://');
      }
      if (type === 'kuis') chapter.questions = [];
      if (type && !FULL_IMPORT.includes(type)) {
        notes.push(SKELETON_NOTE[type]);
        if (content) notes.push(type === 'video' ? 'Kolom "Isi" tidak dipakai: video harus diunggah, tidak bisa lewat tautan. Pakai tipe Link bila videonya ada di halaman lain.' : 'Kolom "Isi" tidak dipakai untuk tipe ini.');
      }
      // Aturan kelengkapan editor; isian berkas dan soal kuis dilengkapi setelah impor.
      const later = type && !FULL_IMPORT.includes(type) ? [CHAPTER_TYPES[type].fieldLabel, 'Minimal satu soal kuis'] : [];
      missingChapter(chapter)
        .filter((m) => !later.includes(m))
        .forEach((m) => {
          if (m === 'Learning Hours' && errors.some((e) => e.startsWith('Learning Hours'))) return;
          if (m === 'Tipe chapter' && errors.some((e) => e.startsWith('Tipe chapter'))) return;
          errors.push(`${m} wajib diisi.`);
        });
      const status = errors.length ? 'error' : notes.length ? 'warn' : 'ok';
      return { line: r.line, status, title, typeLabel: type ? CHAPTER_TYPES[type].label : rawType, detail: typeof minutes === 'number' ? `${minutes} menit` : '', messages: withPrefix(r.line, errors.length ? errors : notes), value: errors.length ? null : chapter };
    }),
  );
}

// Huruf jawaban ("B", "a, c", "A;C") menjadi daftar huruf besar.
const answerLetters = (raw) => [...new Set(String(raw ?? '').toUpperCase().split(/[\s,;/|&]+|DAN/).map((s) => s.trim()).filter(Boolean))];
const QUESTION_MESSAGES = {
  pertanyaan: 'Pertanyaan wajib diisi.',
  'minimal 2 pilihan jawaban': 'Isi minimal 2 pilihan jawaban.',
  'jawaban benar': 'Jawaban benar wajib diisi dengan huruf pilihan yang terisi.',
  'poin pada minimal satu pilihan': 'Poin harus lebih dari 0 supaya jawaban benar bernilai.',
};

export function parseQuestionRows(records, { scoring = false, allowed } = {}) {
  const types = allowed || (scoring ? ['mc', 'checkbox', 'essay', 'upload'] : ['mc', 'essay', 'upload']);
  const h = withHeader(records, ['Tipe soal', 'Pertanyaan'], 'soal');
  if (h.fatal) return { fatal: h.fatal, items: [], count: { ready: 0, error: 0, skip: 0 } };
  return finish(
    h.rows.map((r, n) => {
      const text = h.cellOf(r, 'Pertanyaan');
      const rawType = h.cellOf(r, 'Tipe soal');
      if (isExample(h.cellOf(r, 'No'))) return { line: r.line, status: 'skip', title: text, typeLabel: rawType, messages: ['Baris contoh dari templat, tidak diimpor.'], value: null };
      const errors = [];
      const notes = [];
      // Tipe kosong dianggap pilihan ganda, sama seperti soal baru di editor.
      const type = rawType ? questionType(rawType) : 'mc';
      if (!type) errors.push(`Tipe soal "${rawType}" tidak dikenali. Pilih salah satu: ${types.map((t) => QUESTION_TYPES[t]).join(', ')}.`);
      else if (!types.includes(type)) errors.push(`Soal ${QUESTION_TYPES[type]} tidak bisa dipakai di sini. Yang diterima: ${types.map((t) => QUESTION_TYPES[t]).join(', ')}.`);
      const cells = LETTERS.map((l) => h.cellOf(r, `Pilihan ${l}`));
      const filled = LETTERS.filter((_, i) => cells[i]);
      const letters = answerLetters(h.cellOf(r, 'Jawaban benar'));
      const withOptions = type === 'mc' || type === 'checkbox';
      let question = { id: `${uid('q')}${n}`, type: type || 'mc', text };
      let detail = '';

      if (withOptions) {
        const unknown = letters.filter((l) => !LETTERS.includes(l));
        const empty = letters.filter((l) => LETTERS.includes(l) && !filled.includes(l));
        if (unknown.length) errors.push(`Jawaban benar "${unknown.join(', ')}" bukan huruf pilihan. Tulis huruf A sampai F.`);
        if (empty.length) errors.push(`Jawaban benar ${empty.join(', ')} menunjuk pilihan yang masih kosong.`);
        if (type === 'mc' && letters.length > 1) errors.push('Soal Pilihan ganda hanya punya satu jawaban benar. Untuk beberapa jawaban benar, pakai tipe "Pilihan lebih dari satu".');
        const correct = letters.filter((l) => filled.includes(l));
        const options = filled.map((l) => cells[LETTERS.indexOf(l)]);
        detail = `${options.length} pilihan${correct.length ? ` · benar: ${correct.join(', ')}` : ''}`;
        if (scoring) {
          const rawPoints = h.cellOf(r, 'Poin');
          const points = rawPoints === '' ? 1 : Number(rawPoints.replace(',', '.'));
          if (!Number.isInteger(points) || points < 0 || points > 100) errors.push(`Poin "${rawPoints}" harus angka bulat 0 sampai 100.`);
          else detail += ` · ${points} poin`;
          if (!letters.length) errors.push(QUESTION_MESSAGES['jawaban benar']);
          question = {
            ...question,
            required: !/^(tidak|t|no|n|false|0)$/i.test(h.cellOf(r, 'Wajib diisi')),
            options,
            points: filled.map((l) => (correct.includes(l) && Number.isInteger(points) ? points : 0)),
            ...(type === 'checkbox' ? { minSelect: 1, maxSelect: Math.max(1, correct.length) } : {}),
          };
        } else {
          question = { ...question, options, answer: correct.length === 1 ? filled.indexOf(correct[0]) : null };
        }
      } else if (type) {
        if (filled.length || letters.length) notes.push(`Kolom pilihan dan jawaban benar tidak dipakai untuk soal ${QUESTION_TYPES[type]}.`);
        if (scoring) {
          const rawPoints = h.cellOf(r, 'Poin');
          const points = rawPoints === '' ? 1 : Number(rawPoints.replace(',', '.'));
          if (!Number.isInteger(points) || points < 0 || points > 100) errors.push(`Poin "${rawPoints}" harus angka bulat 0 sampai 100.`);
          else detail = `${points} poin`;
          question = { ...question, required: !/^(tidak|t|no|n|false|0)$/i.test(h.cellOf(r, 'Wajib diisi')), points: Number.isInteger(points) ? points : 0 };
        }
      }
      // Aturan kelengkapan editor, tanpa mengulang galat yang sudah lebih jelas di atas.
      if (type && types.includes(type)) {
        (scoring ? missingTestQuestion(question) : missingQuestion(question)).forEach((m) => {
          const msg = QUESTION_MESSAGES[m] || `${capital(m)}.`;
          const covered = (m === 'jawaban benar' || m === 'poin pada minimal satu pilihan') && errors.length > 0;
          if (!covered && !errors.includes(msg)) errors.push(msg);
        });
      }
      const status = errors.length ? 'error' : notes.length ? 'warn' : 'ok';
      return { line: r.line, status, title: text, typeLabel: type ? QUESTION_TYPES[type] : rawType, detail, messages: withPrefix(r.line, errors.length ? errors : notes), value: errors.length ? null : question };
    }),
  );
}

export async function importChapters(file) {
  const read = await readImportFile(file);
  return read.fatal ? { fatal: read.fatal, items: [], count: { ready: 0, error: 0, skip: 0 } } : parseChapterRows(read.records);
}
export async function importQuestions(file, opts) {
  const read = await readImportFile(file);
  return read.fatal ? { fatal: read.fatal, items: [], count: { ready: 0, error: 0, skip: 0 } } : parseQuestionRows(read.records, opts);
}

// ---------- Duplikat ----------

const reidQuestions = (list) => (list ? list.map((q, i) => ({ ...q, id: `${uid('q')}${i}` })) : list);
// Salinan chapter dengan id baru; tanda "diubah Vendor" tidak ikut.
export function cloneChapter(chapter, suffix = ' (salinan)') {
  const c = JSON.parse(JSON.stringify(chapter));
  return { ...c, id: uid('ch'), title: c.title ? `${c.title}${suffix}` : '', editedByVendor: null, questions: reidQuestions(c.questions) };
}
export const cloneQuestion = (q) => ({ ...JSON.parse(JSON.stringify(q)), id: uid('q') });
