import { convertLegacyDesign, toQrSignatureDesign } from './certDesign';
import {
  TRAINER_PROFILES,
  upgradeAssessment,
  buildAssessmentResponses,
  buildAssessments,
  buildLmsWallets,
  buildSignatures,
  RESPONDENT_DIRECTORY,
  buildCertRecords,
  buildCertTemplates,
  OLD_TEMPLATE_CATEGORY,
} from './seedExtra';
import { backfillNotifications } from './notifBackfill';
import { alignSampleTargets } from './targets';
import { seedEval3 } from './eval3Data';
import { seedTickets } from './ticketData';
import { buildShortVideos, seedVideoModeration } from './shortVideoData';
import { seedTravel, seedVendorTravel } from './travelData';
import { ensureVersions, snapshotIfChanged } from './templateVersions';
import { ensureIwPolicy } from './iwPolicy';
import { ensureBookClosing } from './bookClosing';
import { addFinishedClassSkills, upgradeSkillHours, upgradeTeachingHistory } from './trainerSkills';
import { applyBudgetRollover, ensureEntityWallets, ensureWalletBudget, ensureTopupApprovals, routeTopupsToPusat, seedEntityWalletClass, seedWalletLogSamples } from './walletBudget';
import { applySubconExpiry, applyVendorExpiry } from './vendorMaster';
import { applySalesClose, refreshReviewSamples, seedSalesSample } from './salesClose';
import { CATEGORY_NOW } from './classOptions';
import { ALL_RUMPUN, COMPETENCIES, LEGACY_CATEGORY, LEGACY_COMPETENCY, LEGACY_JOB_FAMILY, LEGACY_JOB_FUNCTION, ORGANIZERS, RUMPUN_NAMES, functionsOf } from './orgData';
// Data contoh prototype. Semua nama orang dan perusahaan fiktif.

export const TODAY = '2026-11-12';

export const USERS = {
  superadmin: {
    id: 'u-sa',
    role: 'superadmin',
    name: 'Arif Nugroho',
    firstName: 'Arif',
    nipp: '102233',
    title: 'Superadmin',
    org: 'PT Pelabuhan Indonesia (Persero)',
    entityId: 'e0',
  },
  vendor: {
    id: 'u-vendor',
    role: 'vendor',
    name: 'Rina Kartika',
    firstName: 'Rina',
    nipp: 'V-0142',
    title: 'PIC Pelatihan',
    org: 'PMLI',
    vendorId: 'v1',
  },
  crpu: {
    id: 'u-crpu',
    role: 'crpu',
    name: 'Bagus Prasetyo',
    firstName: 'Bagus',
    nipp: '104522',
    title: 'Admin Corpu Pusat',
    org: 'PT Pelabuhan Indonesia (Persero)',
    entityId: 'e0',
  },
  entitas: {
    id: 'u-entitas',
    role: 'entitas',
    name: 'Sari Indrawati',
    firstName: 'Sari',
    nipp: '110288',
    title: 'Admin Corpu Entitas',
    org: 'PT Pelindo Multi Terminal',
    entityId: 'e1',
  },
  subcon: {
    id: 'u-subcon',
    role: 'subcon',
    name: 'Hendra Wijaya',
    firstName: 'Hendra',
    nipp: 'S-0031',
    title: 'PIC Materi',
    org: 'CV Mitra Materi Edukasi',
    subconId: 's1',
  },
  // Contoh trainer eksternal; trainer internal (Bambang) memakai akun pegawainya.
  trainer: {
    id: 'u-tr1',
    role: 'trainer',
    name: 'Ir. Sutanto Wibisono',
    firstName: 'Sutanto',
    nipp: 'T-0011',
    title: 'Trainer Eksternal',
    org: 'PT Enviro Pelabuhan Konsultan',
    entityId: 'e1',
    trainerId: 't4',
  },
  // Contoh atasan (Evaluasi Level 3); namanya sudah ada di data pegawai contoh.
  atasan: {
    id: 'u-atasan',
    role: 'atasan',
    name: 'Bambang Sudarsono',
    firstName: 'Bambang',
    nipp: '104410',
    title: 'Senior Manajer Manajemen Risiko',
    org: 'PT Pelabuhan Indonesia (Persero)',
    entityId: 'e0',
  },
  peserta: {
    id: 'u-peserta',
    role: 'peserta',
    name: 'Dewi Anggraini',
    firstName: 'Dewi',
    nipp: '118734',
    title: 'Staf Operasi Terminal',
    org: 'Regional 2 Tanjung Priok',
    entityId: 'e0',
  },
};

export const ROLE_LABELS = {
  superadmin: 'Superadmin',
  crpu: 'Admin Corpu Pusat',
  entitas: 'Admin Corpu Entitas',
  vendor: 'Vendor',
  subcon: 'Subcon',
  trainer: 'Trainer',
  atasan: 'Atasan',
  peserta: 'Peserta',
};

// "Kategori" kursus = Rumpun Jabatan (tb_jobfam); tb_lms_course tidak punya
// kolom kategori sendiri. Lihat orgData.js.
export const CATEGORIES = RUMPUN_NAMES;

export const LEVELS = ['Dasar', 'Menengah', 'Lanjutan'];

// Sampul kursus: prototype tidak memakai unggahan gambar.
export const COVERS = [
  { bg: '#0B5C8F', fg: '#E8F3FB' },
  { bg: '#0E7C66', fg: '#E3F6F0' },
  { bg: '#8A4B0F', fg: '#FBEFDD' },
  { bg: '#5B3FA6', fg: '#EFEBFB' },
  { bg: '#9C2F4E', fg: '#FBE9EF' },
  { bg: '#2F4858', fg: '#E6EEF2' },
];

let seq = 0;
const nid = (p) => `${p}${++seq}`;

const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function chapter(title, minutes, type, points) {
  const summary = `Materi ini membahas ${title.toLowerCase()} dalam konteks pekerjaan sehari-hari di lingkungan pelabuhan.`;
  return {
    id: nid('ch'),
    title,
    minutes,
    type, // 'video' | 'artikel' | 'dokumen' | 'link' | 'kuis'
    summary,
    points,
    // Isi sesuai tipe supaya materi contoh lolos pemeriksaan kelengkapan.
    ...(type === 'video' ? { url: `https://video.contoh.id/${slug(title)}` } : {}),
    ...(type === 'artikel' ? { body: `${summary}\n\n${points.join('\n')}` } : {}),
    ...(type === 'dokumen' ? { fileName: `${slug(title)}.pdf` } : {}),
  };
}

function test(rows, extra = {}) {
  return {
    durationMinutes: 15,
    questions: rows.map(([text, options, answer]) => ({
      id: nid('q'),
      text,
      options,
      answer,
    })),
    ...extra,
  };
}

export function makeSampleChapters(className) {
  const label = className || 'kelas ini';
  return [
    chapter(`Pengantar ${label}`, 30, 'video', [
      'Tujuan belajar dan hasil yang diharapkan.',
      'Gambaran susunan materi dari awal sampai akhir.',
    ]),
    chapter('Konsep dan istilah utama', 45, 'artikel', [
      'Istilah yang dipakai sepanjang kelas.',
      'Hubungan antar konsep dan contoh sederhana.',
    ]),
    chapter('Penerapan di tempat kerja', 45, 'video', [
      'Langkah penerapan pada situasi kerja nyata.',
      'Kesalahan umum dan cara menghindarinya.',
    ]),
    chapter('Rangkuman dan tindak lanjut', 30, 'dokumen', [
      'Ringkasan pokok materi.',
      'Rencana penerapan setelah kelas selesai.',
    ]),
  ];
}

export function makeSampleTest() {
  return test([
    [
      'Apa tujuan utama mengikuti kelas ini?',
      [
        'Memahami materi dan menerapkannya di tempat kerja',
        'Mengumpulkan sertifikat sebanyak mungkin',
        'Mengisi waktu luang',
      ],
      0,
    ],
    [
      'Kapan sebaiknya materi kelas mulai diterapkan?',
      [
        'Menunggu perintah tertulis',
        'Segera setelah kelas selesai, sesuai rencana tindak lanjut',
        'Tidak perlu diterapkan',
      ],
      1,
    ],
    [
      'Apa yang dilakukan bila menemukan bagian materi yang belum dipahami?',
      [
        'Melewatinya',
        'Menebak jawabannya',
        'Mengulang chapter terkait atau bertanya kepada trainer',
      ],
      2,
    ],
  ]);
}

function buildCatalog() {
  const courses = [];
  const classes = [];

  const add = (course, quiz, classList) => {
    const id = nid('c');
    courses.push({
      id,
      vendorId: 'v1',
      vendorName: 'PMLI',
      organizerType: 'vendor',
      entityId: 'e1',
      archived: false,
      changeLog: [],
      status: 'PUBLISHED',
      isExternal: false,
      procurementNote: '',
      ...course,
    });
    classList.forEach((cls) => {
      classes.push({
        id: nid('k'),
        courseId: id,
        batch: 1,
        seatsTaken: 0,
        trainerId: 't6',
        subconId: 's1',
        contentStatus: 'READY',
        contentSubmittedAt: null,
        contentConfirmedAt: '2026-06-10T10:00:00',
        contentHistory: [],
        contactPerson: 'Rina Kartika',
        archived: false,
        description: '',
        needApproval: false,
        preTestGraded: false,
        sampleMaterial: false,
        preTest: cls.noPreTest ? null : test(quiz),
        postTest: cls.noPostTest ? null : test(quiz, { maxAttempts: 3 }),
        ...cls,
      });
    });
    return id;
  };

  add(
    {
      title: 'Dasar Keselamatan Kerja Pelabuhan',
      entityId: 'e0',
      category: 'Keselamatan Kerja',
      level: 'Dasar',
      cover: 0,
      fundamental:
        'Angka insiden ringan di area dermaga masih terjadi pada pekerja baru. Kursus ini menjadi bekal wajib sebelum bertugas di lapangan.',
      objective:
        'Peserta mampu mengenali bahaya di area pelabuhan dan menerapkan prosedur keselamatan dasar.',
      outcomes: { skill: true, knowledge: true, behaviour: true },
      description:
        'Kursus pengantar keselamatan dan kesehatan kerja untuk seluruh pekerja yang beraktivitas di area pelabuhan. Materi disusun dari kejadian nyata di lapangan dan dilengkapi contoh langkah pencegahan.',
      outline:
        'Mengenal area kerja pelabuhan\nJenis bahaya dan cara mengenalinya\nAlat pelindung diri\nProsedur darurat\nPelaporan kejadian',
      rating: 4.7,
      ratingCount: 312,
      enrolledCount: 1284,
      publishedAt: '2026-08-04',
    },
    [
      [
        'Alat pelindung diri wajib dipakai kapan?',
        [
          'Hanya saat ada pemeriksaan',
          'Setiap kali memasuki area kerja yang mewajibkannya',
          'Saat cuaca buruk saja',
        ],
        1,
      ],
      [
        'Apa langkah pertama saat melihat kondisi tidak aman?',
        [
          'Mengamankan diri lalu melapor ke petugas berwenang',
          'Mengabaikannya bila tidak mengganggu pekerjaan',
          'Memperbaikinya sendiri tanpa izin',
        ],
        0,
      ],
      [
        'Jalur evakuasi sebaiknya dikenali kapan?',
        ['Saat keadaan darurat terjadi', 'Setelah diingatkan atasan', 'Sebelum mulai bekerja di area tersebut'],
        2,
      ],
    ],
    [
      {
        name: 'Kelas mandiri — sepanjang triwulan',
        trainerId: 't2',
        subconId: 's1',
        method: 'osl',
        startDate: '2026-10-01',
        endDate: '2026-12-31',
        location: '',
        quota: 500,
        seatsTaken: 318,
        price: 0,
        certificates: ['attendance', 'completion'],
        passingGrade: 70,
        chapters: [
          chapter('Mengenal area kerja pelabuhan', 30, 'video', [
            'Pembagian zona dermaga, lapangan penumpukan, dan gerbang.',
            'Area terbatas dan rambu yang wajib dipatuhi.',
          ]),
          chapter('Jenis bahaya dan cara mengenalinya', 45, 'artikel', [
            'Bahaya dari alat berat, muatan gantung, dan lalu lintas kendaraan.',
            'Cara melakukan pengamatan singkat sebelum mulai bekerja.',
          ]),
          chapter('Alat pelindung diri', 30, 'video', [
            'Helm, rompi, sepatu keselamatan, dan pelindung lain sesuai area.',
            'Cara memeriksa kelayakan alat sebelum dipakai.',
          ]),
          chapter('Prosedur darurat', 45, 'video', [
            'Titik kumpul dan jalur evakuasi.',
            'Peran setiap pekerja saat alarm berbunyi.',
          ]),
          chapter('Pelaporan kejadian', 30, 'dokumen', [
            'Apa yang perlu dilaporkan dan kepada siapa.',
            'Contoh laporan singkat yang benar.',
          ]),
        ],
      },
    ],
  );

  add(
    {
      title: 'Operasional Terminal Peti Kemas',
      entityId: 'e1',
      category: 'Operasional Pelabuhan',
      level: 'Menengah',
      cover: 1,
      fundamental:
        'Standarisasi operasi terminal menuntut pemahaman yang sama tentang alur bongkar muat di seluruh regional.',
      objective:
        'Peserta mampu menjelaskan alur operasi terminal peti kemas dan perannya di setiap tahap.',
      outcomes: { skill: true, knowledge: true, behaviour: false },
      description:
        'Membahas alur peti kemas dari kedatangan kapal sampai keluar gerbang, termasuk perencanaan lapangan penumpukan dan koordinasi antar bagian.',
      outline:
        'Alur kedatangan kapal\nPerencanaan sandar dan bongkar muat\nPengelolaan lapangan penumpukan\nOperasi gerbang\nIndikator kinerja terminal',
      rating: 4.5,
      ratingCount: 148,
      enrolledCount: 562,
      publishedAt: '2026-09-15',
    },
    [
      [
        'Apa tujuan perencanaan lapangan penumpukan?',
        [
          'Mengurangi perpindahan peti kemas yang tidak perlu',
          'Menambah jumlah alat berat',
          'Memperpanjang waktu sandar kapal',
        ],
        0,
      ],
      [
        'Bagian mana yang memeriksa dokumen saat peti kemas keluar terminal?',
        ['Perencanaan kapal', 'Operasi gerbang', 'Pemeliharaan alat'],
        1,
      ],
      [
        'Indikator mana yang menggambarkan kecepatan bongkar muat?',
        ['Jumlah pegawai', 'Luas lapangan', 'Jumlah boks per jam per alat'],
        2,
      ],
    ],
    [
      {
        name: 'Batch 1 — November',
        trainerId: 't1',
        subconId: 's2',
        method: 'olv',
        startDate: '2026-11-23',
        endDate: '2026-11-25',
        location: 'Tautan rapat daring dikirim setelah terdaftar',
        quota: 40,
        seatsTaken: 28,
        price: 750000,
        certificates: ['attendance', 'completion'],
        passingGrade: 70,
        chapters: [
          chapter('Alur kedatangan kapal', 45, 'video', [
            'Tahapan sejak kapal dijadwalkan sampai sandar.',
            'Informasi yang harus tersedia sebelum kapal tiba.',
          ]),
          chapter('Perencanaan sandar dan bongkar muat', 60, 'video', [
            'Penentuan dermaga dan urutan bongkar muat.',
            'Koordinasi dengan bagian alat dan lapangan.',
          ]),
          chapter('Pengelolaan lapangan penumpukan', 60, 'artikel', [
            'Prinsip penempatan peti kemas.',
            'Cara mengurangi perpindahan ulang.',
          ]),
          chapter('Operasi gerbang', 45, 'video', [
            'Pemeriksaan dokumen dan fisik.',
            'Penanganan antrean kendaraan.',
          ]),
          chapter('Indikator kinerja terminal', 30, 'dokumen', [
            'Indikator yang dipantau harian.',
            'Membaca laporan kinerja sederhana.',
          ]),
        ],
      },
    ],
  );

  add(
    {
      title: 'Manajemen Risiko Kepelabuhanan',
      entityId: 'e0',
      vendorId: 'v2',
      vendorName: 'Qubisa',
      category: 'Manajemen Risiko',
      level: 'Lanjutan',
      cover: 2,
      fundamental:
        'Penerapan tata kelola risiko mewajibkan setiap unit mampu menyusun dan memantau daftar risikonya sendiri.',
      objective:
        'Peserta mampu menyusun daftar risiko unit kerja dan rencana penanganannya.',
      outcomes: { skill: true, knowledge: true, behaviour: true },
      description:
        'Kelas tatap muka dengan studi kasus dari kegiatan kepelabuhanan. Peserta menyusun daftar risiko unitnya sebagai tugas akhir.',
      outline:
        'Kerangka manajemen risiko\nIdentifikasi dan penilaian risiko\nRencana penanganan\nPemantauan dan pelaporan',
      rating: 4.6,
      ratingCount: 64,
      enrolledCount: 187,
      publishedAt: '2026-09-28',
    },
    [
      [
        'Apa yang dinilai saat menentukan tingkat risiko?',
        ['Kemungkinan dan dampak', 'Jumlah pegawai', 'Lama unit berdiri'],
        0,
      ],
      [
        'Siapa pemilik risiko suatu unit kerja?',
        ['Auditor eksternal', 'Pimpinan unit kerja tersebut', 'Vendor pelatihan'],
        1,
      ],
      [
        'Apa guna pemantauan risiko secara berkala?',
        [
          'Menambah dokumen',
          'Mengganti daftar risiko setiap minggu',
          'Memastikan penanganan berjalan dan risiko baru terdeteksi',
        ],
        2,
      ],
    ],
    [
      {
        name: 'Kelas tatap muka — Jakarta',
        trainerId: 't3',
        subconId: 's3',
        method: 'off',
        startDate: '2026-12-08',
        endDate: '2026-12-10',
        location: 'Pelindo Learning Center, Jakarta Utara',
        quota: 25,
        seatsTaken: 21,
        price: 3500000,
        certificates: ['attendance', 'completion'],
        passingGrade: 75,
        needApproval: true,
        chapters: [
          chapter('Kerangka manajemen risiko', 60, 'video', [
            'Prinsip dan tahapan pengelolaan risiko.',
            'Peran tiap lini dalam organisasi.',
          ]),
          chapter('Identifikasi dan penilaian risiko', 90, 'artikel', [
            'Teknik menggali risiko dari proses kerja.',
            'Menilai kemungkinan dan dampak.',
          ]),
          chapter('Rencana penanganan', 90, 'video', [
            'Memilih bentuk penanganan yang sesuai.',
            'Menetapkan penanggung jawab dan tenggat.',
          ]),
          chapter('Pemantauan dan pelaporan', 60, 'dokumen', [
            'Indikator risiko utama.',
            'Format laporan berkala.',
          ]),
        ],
      },
    ],
  );

  add(
    {
      title: 'Kepemimpinan Lini Pertama',
      entityId: 'e2',
      category: 'Kepemimpinan',
      level: 'Menengah',
      cover: 3,
      fundamental:
        'Supervisor baru membutuhkan bekal memimpin tim sebelum memegang regu operasional.',
      objective:
        'Peserta mampu memberi arahan, umpan balik, dan menyelesaikan masalah tim sehari-hari.',
      outcomes: { skill: true, knowledge: false, behaviour: true },
      description:
        'Kelas daring tatap maya untuk supervisor dan calon supervisor. Banyak latihan percakapan dan studi kasus.',
      outline:
        'Peran supervisor\nMemberi arahan yang jelas\nUmpan balik dan pembinaan\nMenyelesaikan masalah tim',
      rating: 4.8,
      ratingCount: 201,
      enrolledCount: 734,
      publishedAt: '2026-07-21',
    },
    [
      [
        'Umpan balik yang baik sebaiknya bersifat apa?',
        ['Spesifik dan segera', 'Umum dan ditunda', 'Disampaikan di depan banyak orang'],
        0,
      ],
      [
        'Apa yang dilakukan supervisor sebelum memberi tugas?',
        ['Menyerahkan semuanya ke tim', 'Memastikan tujuan dan hasil yang diharapkan jelas', 'Menunggu tim bertanya'],
        1,
      ],
      [
        'Saat ada konflik antar anggota tim, langkah awal yang tepat adalah apa?',
        ['Memindahkan salah satu anggota', 'Mengabaikannya', 'Mendengarkan kedua pihak secara terpisah'],
        2,
      ],
    ],
    [
      {
        name: 'Batch Desember',
        trainerId: 't6',
        subconId: 's2',
        method: 'olv',
        startDate: '2026-12-01',
        endDate: '2026-12-03',
        location: 'Tautan rapat daring dikirim setelah terdaftar',
        quota: 30,
        seatsTaken: 12,
        price: 1250000,
        certificates: ['attendance', 'completion'],
        passingGrade: 70,
        chapters: [
          chapter('Peran supervisor', 45, 'video', [
            'Perbedaan bekerja sendiri dan memimpin tim.',
            'Tanggung jawab utama lini pertama.',
          ]),
          chapter('Memberi arahan yang jelas', 45, 'video', [
            'Menyusun arahan yang bisa ditindaklanjuti.',
            'Memeriksa pemahaman tim.',
          ]),
          chapter('Umpan balik dan pembinaan', 60, 'artikel', [
            'Struktur percakapan umpan balik.',
            'Pembinaan singkat di tempat kerja.',
          ]),
          chapter('Menyelesaikan masalah tim', 60, 'video', [
            'Mengenali akar masalah.',
            'Menyepakati tindak lanjut bersama.',
          ]),
        ],
      },
    ],
  );

  add(
    {
      title: 'Analisis Data untuk Pengambilan Keputusan',
      entityId: 'e11',
      vendorId: 'v2',
      vendorName: 'Qubisa',
      category: 'Data dan Digital',
      level: 'Dasar',
      cover: 4,
      fundamental:
        'Laporan operasional makin banyak tersedia, tetapi belum banyak dimanfaatkan untuk mengambil keputusan.',
      objective:
        'Peserta mampu membaca data operasional dan menyajikannya secara ringkas.',
      outcomes: { skill: true, knowledge: true, behaviour: false },
      description:
        'Kursus daring tentang dasar membaca data, memilih bentuk penyajian, dan menarik kesimpulan yang bisa dipertanggungjawabkan.',
      outline:
        'Jenis data operasional\nMerapikan data\nMemilih bentuk penyajian\nMenarik kesimpulan',
      rating: 4.4,
      ratingCount: 96,
      enrolledCount: 421,
      publishedAt: '2026-10-06',
    },
    [
      [
        'Apa langkah pertama sebelum menganalisis data?',
        ['Memastikan data lengkap dan benar', 'Membuat grafik', 'Menulis kesimpulan'],
        0,
      ],
      [
        'Bentuk penyajian mana yang cocok untuk melihat perubahan dari waktu ke waktu?',
        ['Tabel teks panjang', 'Grafik garis', 'Daftar bernomor'],
        1,
      ],
      [
        'Kesimpulan yang baik didasarkan pada apa?',
        ['Dugaan pribadi', 'Satu angka tertinggi', 'Data yang cukup dan cara hitung yang jelas'],
        2,
      ],
    ],
    [
      {
        name: 'Kelas mandiri',
        trainerId: 't3',
        subconId: 's3',
        method: 'osl',
        startDate: '2026-10-06',
        endDate: '2027-03-31',
        location: '',
        quota: 300,
        seatsTaken: 142,
        price: 450000,
        certificates: ['attendance', 'completion'],
        passingGrade: 70,
        chapters: [
          chapter('Jenis data operasional', 30, 'video', [
            'Data kegiatan, data kinerja, dan data keuangan.',
            'Sumber data yang umum dipakai.',
          ]),
          chapter('Merapikan data', 45, 'artikel', [
            'Mengenali data ganda dan data kosong.',
            'Menyamakan satuan dan format.',
          ]),
          chapter('Memilih bentuk penyajian', 45, 'video', [
            'Kapan memakai tabel, grafik batang, atau grafik garis.',
            'Kesalahan penyajian yang menyesatkan.',
          ]),
          chapter('Menarik kesimpulan', 30, 'dokumen', [
            'Membedakan temuan dan dugaan.',
            'Menulis ringkasan untuk atasan.',
          ]),
        ],
      },
    ],
  );

  add(
    {
      title: 'Layanan Pelanggan Kepelabuhanan',
      entityId: 'e1',
      category: 'Layanan Pelanggan',
      level: 'Dasar',
      cover: 5,
      fundamental:
        'Hasil survei kepuasan menunjukkan keluhan terbanyak ada pada kejelasan informasi layanan.',
      objective:
        'Peserta mampu melayani pengguna jasa dengan informasi yang jelas dan sikap yang tepat.',
      outcomes: { skill: false, knowledge: true, behaviour: true },
      description:
        'Kursus singkat untuk petugas yang berhadapan langsung dengan pengguna jasa: menyampaikan informasi, menangani keluhan, dan menjaga sikap layanan.',
      outline:
        'Mengenal pengguna jasa\nMenyampaikan informasi layanan\nMenangani keluhan',
      rating: 4.6,
      ratingCount: 174,
      enrolledCount: 903,
      publishedAt: '2026-06-18',
    },
    [
      [
        'Apa yang dilakukan pertama kali saat menerima keluhan?',
        ['Mendengarkan sampai selesai', 'Membela diri', 'Mengalihkan ke bagian lain'],
        0,
      ],
      [
        'Informasi layanan yang baik bersifat apa?',
        ['Panjang dan rinci', 'Jelas, singkat, dan sama di semua saluran', 'Berbeda untuk tiap petugas'],
        1,
      ],
      [
        'Bila belum bisa menjawab pertanyaan pengguna jasa, sebaiknya apa?',
        ['Menebak jawabannya', 'Meminta pengguna jasa datang lagi', 'Menyampaikan kapan dan dari siapa jawaban akan diberikan'],
        2,
      ],
    ],
    [
      {
        name: 'Kelas mandiri',
        method: 'osl',
        startDate: '2026-06-18',
        endDate: '2026-12-31',
        location: '',
        quota: 800,
        seatsTaken: 655,
        price: 0,
        certificates: ['attendance', 'completion'],
        passingGrade: 70,
        chapters: [
          chapter('Mengenal pengguna jasa', 30, 'video', [
            'Siapa saja pengguna jasa pelabuhan.',
            'Kebutuhan dan harapan tiap kelompok.',
          ]),
          chapter('Menyampaikan informasi layanan', 30, 'artikel', [
            'Menyusun jawaban yang singkat dan jelas.',
            'Memastikan informasi sama di semua saluran.',
          ]),
          chapter('Menangani keluhan', 45, 'video', [
            'Langkah mendengarkan, memastikan, dan menindaklanjuti.',
            'Kapan keluhan perlu diteruskan.',
          ]),
        ],
      },
    ],
  );

  // --- Kursus terbit yang materinya masih disusun Subcon (putaran 2) ---
  const emptyTest = (post) => ({ questions: [], durationMinutes: post ? 20 : 10, ...(post ? { maxAttempts: 3 } : {}) });

  add(
    {
      title: 'Inspeksi Keselamatan Kapal Sandar',
      entityId: 'e1',
      category: 'Keselamatan Kerja',
      level: 'Menengah',
      cover: 5,
      fundamental: 'Pemeriksaan kapal sandar belum seragam antar terminal.',
      objective: 'Peserta mampu melakukan inspeksi keselamatan kapal sandar memakai daftar periksa standar.',
      outcomes: { skill: true, knowledge: true, behaviour: false },
      description:
        'Kelas daring tentang langkah inspeksi keselamatan pada kapal yang sedang sandar, dari persiapan sampai pelaporan temuan.',
      outline: 'Persiapan inspeksi\nTitik periksa utama\nPencatatan temuan\nTindak lanjut temuan',
      rating: 0,
      ratingCount: 0,
      enrolledCount: 6,
      publishedAt: '2026-11-04',
    },
    [],
    [
      {
        name: 'Batch 1 — Desember',
        method: 'olv',
        startDate: '2026-12-01',
        endDate: '2026-12-03',
        location: 'Tautan rapat daring dikirim setelah terdaftar',
        quota: 30,
        seatsTaken: 6,
        price: 950000,
        certificates: ['attendance', 'completion'],
        passingGrade: 70,
        trainerId: 't4',
        subconId: 's1',
        contentStatus: 'IN_PROGRESS',
        contentConfirmedAt: null,
        contentHistory: [{ at: '2026-11-05T09:00:00', actor: 'Subcon', action: 'Mulai menyusun materi', note: '' }],
        chapters: [
          {
            ...chapter('Persiapan inspeksi', 30, 'video', [
              'Dokumen yang dibawa saat inspeksi.',
              'Koordinasi dengan nakhoda dan agen kapal.',
            ]),
            url: 'https://video.contoh.id/persiapan-inspeksi',
          },
          {
            ...chapter('Titik periksa utama', 45, 'artikel', [
              'Tangga kapal, alat penolong, dan pemadam.',
              'Kondisi tali tambat dan area kerja dek.',
            ]),
            body: 'Inspeksi dimulai dari akses naik ke kapal, lalu alat penolong, alat pemadam, dan area kerja dek. Catat setiap kondisi yang tidak sesuai beserta lokasinya.',
          },
        ],
        preTest: {
          durationMinutes: 10,
          questions: [
            {
              id: nid('q'),
              type: 'mc',
              text: 'Siapa yang perlu dihubungi sebelum naik ke kapal untuk inspeksi?',
              options: ['Nakhoda atau perwira jaga', 'Penumpang', 'Petugas parkir'],
              answer: 0,
            },
            {
              id: nid('q'),
              type: 'mc',
              text: 'Apa yang dicatat saat menemukan kondisi tidak aman?',
              options: ['Hanya foto', 'Kondisi, lokasi, dan waktu temuan', 'Tidak perlu dicatat'],
              answer: 1,
            },
          ],
        },
        postTest: emptyTest(true),
      },
    ],
  );

  add(
    {
      title: 'Dasar Kepabeanan untuk Petugas Pelabuhan',
      entityId: 'e0',
      category: 'Operasional Pelabuhan',
      level: 'Dasar',
      cover: 2,
      fundamental: 'Petugas lapangan sering menerima pertanyaan pengguna jasa tentang dokumen kepabeanan.',
      objective: 'Peserta memahami dokumen kepabeanan utama dan alur pemeriksaan barang.',
      outcomes: { skill: false, knowledge: true, behaviour: false },
      description:
        'Kursus daring tentang dokumen kepabeanan yang paling sering ditemui di terminal dan siapa yang mengurusnya.',
      outline: 'Peran Bea Cukai di pelabuhan\nDokumen impor dan ekspor\nJalur pemeriksaan barang',
      rating: 0,
      ratingCount: 0,
      enrolledCount: 0,
      publishedAt: '2026-11-08',
    },
    [],
    [
      {
        name: 'Kelas mandiri — Desember',
        method: 'osl',
        startDate: '2026-12-08',
        endDate: '2027-02-28',
        location: '',
        quota: 200,
        seatsTaken: 0,
        price: 0,
        certificates: ['attendance', 'completion'],
        passingGrade: 70,
        trainerId: 't1',
        subconId: 's1',
        contentStatus: 'WAITING_VENDOR',
        contentSubmittedAt: '2026-11-11T16:40:00',
        contentConfirmedAt: null,
        contentHistory: [
          { at: '2026-11-09T08:30:00', actor: 'Subcon', action: 'Mulai menyusun materi', note: '' },
          { at: '2026-11-11T16:40:00', actor: 'Subcon', action: 'Dikirim ke Vendor untuk dikonfirmasi', note: '' },
        ],
        chapters: [
          {
            ...chapter('Peran Bea Cukai di pelabuhan', 30, 'video', [
              'Tugas utama Bea Cukai di area pelabuhan.',
              'Hubungan Bea Cukai dengan operator terminal.',
            ]),
            url: 'https://video.contoh.id/peran-bea-cukai',
          },
          {
            ...chapter('Dokumen impor dan ekspor', 45, 'dokumen', [
              'Dokumen pemberitahuan impor dan ekspor.',
              'Siapa yang menyiapkan tiap dokumen.',
            ]),
            fileName: 'dokumen-impor-ekspor.pdf',
          },
          {
            ...chapter('Jalur pemeriksaan barang', 30, 'artikel', [
              'Arti jalur hijau, kuning, dan merah.',
              'Dampak jalur pemeriksaan pada waktu keluar barang.',
            ]),
            body: 'Setiap pemberitahuan pabean ditetapkan jalurnya. Jalur menentukan apakah barang diperiksa dokumennya saja atau juga fisiknya.',
          },
        ],
        preTest: {
          durationMinutes: 10,
          questions: [
            {
              id: nid('q'),
              type: 'mc',
              text: 'Instansi apa yang mengawasi lalu lintas barang impor dan ekspor?',
              options: ['Bea Cukai', 'Dinas Perhubungan', 'Kepolisian'],
              answer: 0,
            },
          ],
        },
        postTest: {
          durationMinutes: 20,
          maxAttempts: 3,
          questions: [
            {
              id: nid('q'),
              type: 'mc',
              text: 'Jalur merah berarti apa?',
              options: ['Barang langsung keluar', 'Pemeriksaan dokumen dan fisik', 'Hanya pemeriksaan dokumen'],
              answer: 1,
            },
            {
              id: nid('q'),
              type: 'essay',
              text: 'Jelaskan singkat apa yang Anda sampaikan bila pengguna jasa bertanya kenapa barangnya belum bisa keluar.',
            },
          ],
        },
      },
    ],
  );

  add(
    {
      title: 'Komunikasi Radio Operasional',
      entityId: 'e11',
      organizerType: 'corpu',
      vendorId: null,
      vendorName: 'Corpu PT Prima Multi Terminal',
      category: 'Operasional Pelabuhan',
      level: 'Dasar',
      cover: 3,
      fundamental: 'Kesalahan komunikasi radio antar regu menyebabkan keterlambatan bongkar muat.',
      objective: 'Peserta mampu berkomunikasi lewat radio dengan prosedur dan istilah standar.',
      outcomes: { skill: true, knowledge: false, behaviour: true },
      description: 'Kelas tatap muka untuk operator dan pengawas lapangan tentang prosedur komunikasi radio yang jelas dan singkat.',
      outline: 'Etika dan prosedur radio\nAlfabet fonetik\nLatihan percakapan operasional',
      rating: 0,
      ratingCount: 0,
      enrolledCount: 0,
      publishedAt: '2026-11-10',
    },
    [],
    [
      {
        name: 'Kelas tatap muka — Makassar',
        method: 'off',
        startDate: '2027-01-19',
        endDate: '2027-01-20',
        location: 'Terminal Petikemas Makassar',
        quota: 20,
        seatsTaken: 0,
        price: 1500000,
        certificates: ['attendance'],
        passingGrade: 0,
        trainerId: '',
        subconId: 's1',
        contentStatus: 'NOT_STARTED',
        contentConfirmedAt: null,
        contentHistory: [{ at: '2026-11-10T11:00:00', actor: 'Sistem', action: 'Kelas diterbitkan, menunggu materi dari Subcon', note: '' }],
        chapters: [],
        preTest: emptyTest(false),
        postTest: emptyTest(true),
      },
    ],
  );

  return { courses, classes };
}

// Pohon entitas Pelindo Group (contoh). Corpu Pusat ada di akar.
export const ENTITIES = [
  { id: 'e0', name: 'PT Pelabuhan Indonesia (Persero)', short: 'Pelindo (Pusat)', parentId: null },
  { id: 'e1', name: 'PT Pelindo Multi Terminal', short: 'SPMT', parentId: 'e0' },
  { id: 'e11', name: 'PT Prima Multi Terminal', short: 'PMT', parentId: 'e1' },
  { id: 'e2', name: 'PT Pelindo Terminal Petikemas', short: 'SPTP', parentId: 'e0' },
  { id: 'e21', name: 'PT Terminal Teluk Lamong', short: 'TTL', parentId: 'e2' },
  { id: 'e3', name: 'PT Pelindo Solusi Logistik', short: 'SPSL', parentId: 'e0' },
  { id: 'e4', name: 'PT Pelindo Jasa Maritim', short: 'SPJM', parentId: 'e0' },
];

function buildVendors() {
  return [
    {
      id: 'v1', name: 'PMLI', entityId: 'e1', pic: 'Rina Kartika', email: 'pelatihan@pmli.contoh.id',
      phone: '021-555-0142', field: 'Operasional dan K3', status: 'ACTIVE', addedAt: '2025-09-01T09:00:00',
    },
    {
      id: 'v2', name: 'Qubisa', entityId: 'e0', pic: 'Yudi Hartono', email: 'kontak@qubisa.contoh.id',
      phone: '021-555-0377', field: 'Manajemen dan Data', status: 'ACTIVE', addedAt: '2025-11-12T09:00:00',
    },
    {
      id: 'v3', name: 'Ruang Guru', entityId: 'e21', pic: 'Fitri Ayuningtyas', email: 'admin@ruangguru.contoh.id',
      phone: '031-555-0218', field: 'Bahasa dan keterampilan kerja', status: 'ACTIVE', addedAt: '2026-03-05T09:00:00',
    },
  ];
}

function buildSubcons() {
  return [
    { id: 's1', name: 'CV Mitra Materi Edukasi', vendorId: 'v1', pic: 'Hendra Wijaya', email: 'materi@mitramateri.contoh.id', field: 'Materi K3 dan operasional', status: 'ACTIVE', addedAt: '2025-10-01T09:00:00' },
    { id: 's2', name: 'PT Sinergi Konten Nusantara', vendorId: 'v1', pic: 'Laras Puspita', email: 'halo@sinergikonten.contoh.id', field: 'Video pembelajaran', status: 'ACTIVE', addedAt: '2026-01-15T09:00:00' },
    { id: 's3', name: 'CV Kreasi Modul Bahari', vendorId: 'v2', pic: 'Teguh Santosa', email: 'modul@kreasibahari.contoh.id', field: 'Modul manajemen', status: 'ACTIVE', addedAt: '2026-02-20T09:00:00' },
  ];
}

// Daftar untuk kompatibilitas data lama; sumber utama ada di db.subcons.
export const SUBCONS = buildSubcons();

// Direktori pekerja untuk memilih trainer internal (Employee Directory).
export const EMPLOYEES = [
  { nipp: '107233', name: 'Rudi Santoso', unit: 'PT Pelindo Multi Terminal', entityId: 'e1', position: 'Manajer Operasi Terminal' },
  { nipp: '109845', name: 'Lestari Wulandari', unit: 'Kantor Pusat', entityId: 'e0', position: 'Ahli K3 Madya' },
  { nipp: '104410', name: 'Bambang Sudarsono', unit: 'Kantor Pusat', entityId: 'e0', position: 'Senior Manajer Manajemen Risiko' },
  { nipp: '111502', name: 'Yohanes Siregar', unit: 'PT Pelindo Jasa Maritim', entityId: 'e4', position: 'Supervisor Pandu' },
  { nipp: '112018', name: 'Ratna Kusumawati', unit: 'PT Terminal Teluk Lamong', entityId: 'e21', position: 'Manajer Layanan Pelanggan' },
  { nipp: '108377', name: 'Dimas Prakoso', unit: 'PT Prima Multi Terminal', entityId: 'e11', position: 'Supervisor Komunikasi Operasi' },
  { nipp: '113640', name: 'Wahyu Hidayat', unit: 'Kantor Pusat', entityId: 'e0', position: 'Analis Data Senior' },
];

// Peserta lain (selain pengguna contoh) untuk mengisi daftar peserta kelas.
export const PEOPLE = [
  { id: 'p1', name: 'Andi Saputra', nipp: '115320', org: 'PT Pelindo Multi Terminal', entityId: 'e1' },
  { id: 'p2', name: 'Nurul Hidayah', nipp: '116804', org: 'PT Prima Multi Terminal', entityId: 'e11' },
  { id: 'p3', name: 'Rizky Pratama', nipp: '117251', org: 'Kantor Pusat', entityId: 'e0' },
  { id: 'p4', name: 'Melati Kurnia', nipp: '119012', org: 'PT Pelindo Multi Terminal', entityId: 'e1' },
  { id: 'p5', name: 'Gilang Ramadhan', nipp: '114477', org: 'PT Terminal Teluk Lamong', entityId: 'e21' },
];

function buildTrainers() {
  return [
    {
      id: 't1', entityId: 'e1', ownerVendorId: null, kind: 'internal', name: 'Rudi Santoso', nipp: '107233', unit: 'PT Pelindo Multi Terminal',
      expertise: 'Operasi Terminal', status: 'ACTIVE', addedBy: 'Vendor', addedAt: '2026-05-02T09:00:00',
      baseMinutes: 720, baseRatingSum: 45, baseRatingCount: 10,
      reviews: ['Penjelasannya runtut dan banyak contoh lapangan.'],
    },
    {
      id: 't2', entityId: 'e0', ownerVendorId: null, kind: 'internal', name: 'Lestari Wulandari', nipp: '109845', unit: 'Kantor Pusat',
      expertise: 'Keselamatan dan Kesehatan Kerja', status: 'ACTIVE', addedBy: 'Subcon', addedAt: '2026-04-11T09:00:00',
      baseMinutes: 1260, baseRatingSum: 96, baseRatingCount: 20,
      reviews: ['Materi K3 jadi mudah diingat.', 'Contoh kasusnya sangat relevan.'],
    },
    {
      id: 't3', entityId: 'e0', ownerVendorId: null, kind: 'internal', name: 'Bambang Sudarsono', nipp: '104410', unit: 'Kantor Pusat',
      expertise: 'Manajemen Risiko', status: 'ACTIVE', addedBy: 'Vendor', addedAt: '2026-06-20T09:00:00',
      baseMinutes: 480, baseRatingSum: 37, baseRatingCount: 8,
      reviews: ['Studi kasusnya membantu menyusun daftar risiko unit.'],
    },
    {
      id: 't4', entityId: 'e1', ownerVendorId: 'v1', subconId: 's1', kind: 'external', name: 'Ir. Sutanto Wibisono', email: 'sutanto.w@contoh.id', phone: '0812-3344-5566',
      expertise: 'K3 Lingkungan dan Limbah B3', bio: 'Konsultan lingkungan dengan 15 tahun pengalaman di kawasan industri dan pelabuhan.',
      payment: { npwp: '09.254.294.3-407.000', bank: 'Bank Mandiri', account: '1230004567890' },
      status: 'VERIFIED', addedBy: 'Subcon', addedAt: '2026-03-14T09:00:00', verifiedAt: '2026-03-16T10:00:00',
      baseMinutes: 2160, baseRatingSum: 169, baseRatingCount: 36,
      reviews: ['Sangat menguasai regulasi limbah.', 'Praktik lapangannya bermanfaat.'],
    },
    {
      id: 't5', entityId: 'e1', ownerVendorId: 'v1', subconId: 's1', kind: 'external', name: 'Agus Hariyadi', email: 'agus.hariyadi@contoh.id', phone: '0813-2211-9087',
      expertise: 'Pengoperasian Alat Berat', bio: 'Instruktur bersertifikat untuk reach stacker dan forklift.',
      payment: { npwp: '07.112.555.1-609.000', bank: 'BRI', account: '0021-01-998877-50-1' },
      status: 'VERIFIED', addedBy: 'Subcon', addedAt: '2026-11-07T14:20:00',
      baseMinutes: 0, baseRatingSum: 0, baseRatingCount: 0, reviews: [],
    },
    {
      id: 't6', entityId: 'e1', ownerVendorId: 'v1', kind: 'external', name: 'Nadia Prameswari', email: 'nadia.p@contoh.id', phone: '0811-7788-1200',
      expertise: 'Layanan Pelanggan dan Kepemimpinan', bio: 'Fasilitator pelatihan layanan dan kepemimpinan untuk BUMN.',
      payment: { npwp: '08.771.302.6-012.000', bank: 'BNI', account: '0298877665' },
      status: 'VERIFIED', addedBy: 'Vendor', addedAt: '2026-02-01T09:00:00', verifiedAt: '2026-02-03T09:00:00',
      baseMinutes: 1800, baseRatingSum: 196, baseRatingCount: 42,
      reviews: ['Interaktif dan tidak membosankan.'],
    },
  ];
}

function draftClass(overrides) {
  return {
    key: nid('dk'),
    batch: 1,
    name: '',
    method: '',
    startDate: null,
    endDate: null,
    location: '',
    quota: '',
    price: '',
    certificates: ['attendance'],
    passingGrade: '',
    hasPreTest: false,
    hasPostTest: false,
    description: '',
    trainerId: '',
    subconId: '',
    contactPerson: '',
    competency: '',
    needApproval: false,
    evaluationL3Months: '',
    adminNote: '',
    materialMode: '',
    chapters: [],
    preTest: null,
    postTest: null,
    ...overrides,
  };
}

function buildSubmissions(courses, classes) {
  const terminal = courses.find((c) => c.title === 'Operasional Terminal Peti Kemas');
  const terminalClass = classes.find((k) => k.courseId === terminal.id);

  return [
    {
      id: 'PGJ-2026-0041',
      type: 'COURSE',
      vendorId: 'v1',
      vendorName: 'PMLI',
      createdBy: 'vendor',
      targetEntityId: 'e1',
      organizerType: 'vendor',
      courseId: null,
      status: 'IN_REVIEW',
      createdAt: '2026-11-06T09:12:00',
      updatedAt: '2026-11-10T14:30:00',
      submittedAt: '2026-11-10T14:30:00',
      course: {
        title: 'Pengelolaan Limbah B3 di Area Pelabuhan',
        category: 'Keselamatan Kerja',
        level: 'Menengah',
        cover: 1,
        fundamental:
          'Audit lingkungan terakhir merekomendasikan peningkatan kompetensi petugas dalam menangani limbah bahan berbahaya dan beracun.',
        objective:
          'Peserta mampu mengenali, menyimpan sementara, dan menyerahkan limbah B3 sesuai prosedur.',
        outcomes: { skill: true, knowledge: true, behaviour: true },
        description:
          'Kursus untuk petugas operasional dan pemeliharaan yang berhubungan dengan limbah B3. Berisi pengenalan jenis limbah, tata cara penyimpanan sementara, dan pencatatan.',
        outline:
          'Jenis dan ciri limbah B3\nPenyimpanan sementara\nPengangkutan dan penyerahan\nPencatatan dan pelaporan',
        procurementNote: '',
        isExternal: false,
      },
      classes: [
        draftClass({
          name: 'Batch 1 — Januari',
          method: 'olv',
          startDate: '2027-01-12',
          endDate: '2027-01-14',
          location: 'Tautan rapat daring dikirim setelah terdaftar',
          quota: 40,
          price: 900000,
          certificates: ['attendance', 'completion'],
          passingGrade: 70,
          hasPreTest: true,
          hasPostTest: true,
          trainerId: 't4',
          subconId: '',
          contactPerson: 'Rina Kartika',
          materialMode: 'self',
          chapters: [
            {
              ...chapter('Jenis dan ciri limbah B3', 45, 'video', [
                'Contoh limbah B3 yang sering ada di area pelabuhan.',
                'Cara membaca simbol dan label bahaya.',
              ]),
              url: 'https://video.contoh.id/jenis-limbah-b3',
            },
            {
              ...chapter('Penyimpanan sementara', 60, 'artikel', [
                'Syarat tempat penyimpanan sementara.',
                'Batas waktu penyimpanan.',
              ]),
              body: 'Limbah B3 disimpan di tempat yang beratap, berlantai kedap, dan diberi label. Wadah tidak boleh bocor dan harus dicatat setiap kali masuk atau keluar.',
            },
            {
              ...chapter('Pencatatan dan pelaporan', 30, 'dokumen', [
                'Format logbook limbah B3.',
                'Pelaporan berkala ke unit lingkungan.',
              ]),
              fileName: 'logbook-limbah-b3.pdf',
            },
          ],
          preTest: { ...makeSampleTest(), durationMinutes: 10 },
          postTest: { ...makeSampleTest(), durationMinutes: 20, maxAttempts: 3 },
        }),
        draftClass({
          batch: 2,
          name: 'Batch 2 — Februari (tatap muka)',
          method: 'off',
          startDate: '2027-02-09',
          endDate: '2027-02-11',
          location: 'Pelindo Learning Center, Surabaya',
          quota: 25,
          price: 2750000,
          certificates: ['attendance', 'completion'],
          passingGrade: 70,
          hasPreTest: true,
          hasPostTest: true,
          trainerId: 't4',
          subconId: 's1',
          contactPerson: 'Rina Kartika',
          materialMode: 'subcon',
        }),
      ],
      notes: [],
      history: [
        { at: '2026-11-06T09:12:00', actor: 'Vendor', action: 'Draft dibuat', note: '' },
        { at: '2026-11-10T14:30:00', actor: 'Vendor', action: 'Dikirim untuk direview', note: '' },
      ],
    },
    {
      id: 'PGJ-2026-0038',
      type: 'COURSE',
      vendorId: 'v1',
      vendorName: 'PMLI',
      createdBy: 'vendor',
      targetEntityId: 'e1',
      organizerType: 'vendor',
      courseId: null,
      status: 'REVISION',
      createdAt: '2026-10-28T10:05:00',
      updatedAt: '2026-11-09T16:20:00',
      submittedAt: '2026-11-03T11:00:00',
      course: {
        title: 'Pengoperasian Reach Stacker Tingkat Dasar',
        category: 'Operasional Pelabuhan',
        level: 'Dasar',
        cover: 2,
        fundamental:
          'Penambahan unit reach stacker di tiga terminal membutuhkan operator baru yang tersertifikasi.',
        objective:
          'Peserta mampu mengoperasikan reach stacker dengan aman pada kegiatan penumpukan dasar.',
        outcomes: { skill: true, knowledge: true, behaviour: false },
        description:
          'Kelas gabungan teori dan praktik untuk calon operator reach stacker. Peserta berlatih di lapangan dengan pendampingan trainer.',
        outline: 'Pengenalan unit dan panel kendali\nPemeriksaan sebelum operasi\nTeknik angkat dan tumpuk',
        procurementNote: 'Praktik lapangan memakai unit milik terminal.',
        isExternal: false,
      },
      classes: [
        draftClass({
          name: 'Kelas praktik — Tanjung Perak',
          method: 'off',
          startDate: '2026-12-15',
          endDate: '2026-12-12',
          location: 'Terminal Tanjung Perak, Surabaya',
          quota: 12,
          price: 4200000,
          certificates: ['attendance', 'completion'],
          passingGrade: 80,
          hasPreTest: false,
          hasPostTest: true,
          trainerId: '',
          subconId: 's1',
          contactPerson: 'Rina Kartika',
          materialMode: 'subcon',
        }),
      ],
      notes: [
        {
          id: 'n1',
          section: 'course',
          text: 'Outline belum menjelaskan sesi praktik lapangan. Mohon ditambahkan.',
          by: 'Bagus Prasetyo',
          at: '2026-11-09T16:20:00',
          resolved: false,
        },
        {
          id: 'n2',
          section: 'class:0',
          text: 'Tanggal selesai lebih awal dari tanggal mulai. Mohon diperiksa.',
          by: 'Bagus Prasetyo',
          at: '2026-11-09T16:20:00',
          resolved: false,
        },
      ],
      history: [
        { at: '2026-10-28T10:05:00', actor: 'Vendor', action: 'Draft dibuat', note: '' },
        { at: '2026-11-03T11:00:00', actor: 'Vendor', action: 'Dikirim untuk direview', note: '' },
        {
          at: '2026-11-09T16:20:00',
          actor: 'Admin CRPU',
          action: 'Diminta revisi',
          note: '2 catatan: Tentang kursus, Kelas praktik — Tanjung Perak',
        },
      ],
    },
    {
      id: 'PGJ-2026-0044',
      type: 'COURSE',
      vendorId: 'v1',
      vendorName: 'PMLI',
      createdBy: 'vendor',
      targetEntityId: 'e1',
      organizerType: 'vendor',
      courseId: null,
      status: 'DRAFT',
      createdAt: '2026-11-11T13:40:00',
      updatedAt: '2026-11-11T14:02:00',
      submittedAt: null,
      course: {
        title: 'Komunikasi Efektif untuk Petugas Lapangan',
        category: 'Layanan Pelanggan',
        level: 'Dasar',
        cover: 3,
        fundamental: 'Koordinasi antar regu sering terhambat karena informasi serah terima tidak lengkap.',
        objective: '',
        outcomes: { skill: false, knowledge: false, behaviour: true },
        description: '',
        outline: '',
        procurementNote: '',
        isExternal: false,
      },
      classes: [draftClass({ name: '' })],
      notes: [],
      history: [{ at: '2026-11-11T13:40:00', actor: 'Vendor', action: 'Draft dibuat', note: '' }],
    },
    {
      id: 'PGJ-2026-0027',
      type: 'COURSE',
      vendorId: 'v1',
      vendorName: 'PMLI',
      createdBy: 'vendor',
      targetEntityId: 'e1',
      organizerType: 'vendor',
      courseId: terminal.id,
      status: 'PUBLISHED',
      createdAt: '2026-09-02T08:30:00',
      updatedAt: '2026-09-15T10:00:00',
      submittedAt: '2026-09-08T09:00:00',
      course: {
        title: terminal.title,
        category: terminal.category,
        level: terminal.level,
        cover: terminal.cover,
        fundamental: terminal.fundamental,
        objective: terminal.objective,
        outcomes: terminal.outcomes,
        description: terminal.description,
        outline: terminal.outline,
        procurementNote: '',
        isExternal: false,
      },
      classes: [
        draftClass({
          name: terminalClass.name,
          method: terminalClass.method,
          startDate: terminalClass.startDate,
          endDate: terminalClass.endDate,
          location: terminalClass.location,
          quota: terminalClass.quota,
          price: terminalClass.price,
          certificates: terminalClass.certificates,
          passingGrade: terminalClass.passingGrade,
          hasPreTest: true,
          hasPostTest: true,
          trainerId: terminalClass.trainerId,
          subconId: terminalClass.subconId,
          materialMode: 'subcon',
          contactPerson: terminalClass.contactPerson,
        }),
      ],
      notes: [],
      history: [
        { at: '2026-09-02T08:30:00', actor: 'Vendor', action: 'Draft dibuat', note: '' },
        { at: '2026-09-08T09:00:00', actor: 'Vendor', action: 'Dikirim untuk direview', note: '' },
        { at: '2026-09-15T10:00:00', actor: 'Admin CRPU', action: 'Disetujui dan diterbitkan', note: '' },
      ],
    },
    {
      id: 'PGJ-2026-0043',
      type: 'CLASS',
      vendorId: 'v1',
      vendorName: 'PMLI',
      createdBy: 'vendor',
      targetEntityId: 'e1',
      organizerType: 'vendor',
      courseId: terminal.id,
      status: 'IN_REVIEW',
      createdAt: '2026-11-11T09:00:00',
      updatedAt: '2026-11-11T09:25:00',
      submittedAt: '2026-11-11T09:25:00',
      course: null,
      classes: [
        draftClass({
          batch: 2,
          name: 'Batch 2 — Desember',
          method: 'olv',
          startDate: '2026-12-14',
          endDate: '2026-12-16',
          location: 'Tautan rapat daring dikirim setelah terdaftar',
          quota: 40,
          price: 750000,
          certificates: ['attendance', 'completion'],
          passingGrade: 70,
          hasPreTest: true,
          hasPostTest: true,
          trainerId: 't1',
          subconId: 's2',
          materialMode: 'subcon',
          contactPerson: 'Rina Kartika',
        }),
      ],
      notes: [],
      history: [
        { at: '2026-11-11T09:00:00', actor: 'Vendor', action: 'Draft dibuat', note: '' },
        { at: '2026-11-11T09:25:00', actor: 'Vendor', action: 'Dikirim untuk direview', note: '' },
      ],
    },
  ];
}

function buildOtherVendorSubmissions() {
  return [
    {
      id: 'PGJ-2026-0042',
      type: 'COURSE',
      vendorId: 'v2',
      vendorName: 'Qubisa',
      createdBy: 'vendor',
      targetEntityId: 'e0',
      organizerType: 'vendor',
      courseId: null,
      status: 'IN_REVIEW',
      createdAt: '2026-11-08T10:00:00',
      updatedAt: '2026-11-11T15:10:00',
      submittedAt: '2026-11-11T15:10:00',
      course: {
        title: 'Penanganan Kapal Tunda Dasar',
        category: 'Operasional Pelabuhan',
        level: 'Dasar',
        cover: 0,
        fundamental: 'Jumlah kapal tunda bertambah di beberapa pelabuhan utama.',
        objective: 'Peserta memahami peran kapal tunda dan komunikasi dengan pandu.',
        outcomes: { skill: false, knowledge: true, behaviour: true },
        description: 'Kursus daring tentang peran kapal tunda saat kapal sandar dan lepas sandar.',
        outline: 'Peran kapal tunda\nKomunikasi dengan pandu',
        procurementNote: '',
        isExternal: false,
      },
      classes: [
        draftClass({
          name: 'Kelas mandiri — Januari',
          method: 'osl',
          startDate: '2027-01-05',
          endDate: '2027-03-31',
          quota: 150,
          price: 350000,
          certificates: ['attendance', 'completion'],
          passingGrade: 70,
          hasPostTest: true,
          trainerId: 't3',
          materialMode: 'self',
          chapters: [
            {
              ...chapter('Peran kapal tunda', 30, 'video', ['Jenis kapal tunda.', 'Kapan kapal tunda diperlukan.']),
              url: 'https://video.contoh.id/kapal-tunda',
            },
            {
              ...chapter('Komunikasi dengan pandu', 30, 'artikel', ['Istilah yang dipakai.', 'Urutan perintah.']),
              body: 'Komunikasi antara pandu dan nakhoda kapal tunda memakai istilah baku dan selalu diulang untuk konfirmasi.',
            },
          ],
          postTest: { ...makeSampleTest(), durationMinutes: 15, maxAttempts: 3 },
        }),
      ],
      notes: [],
      history: [
        { at: '2026-11-08T10:00:00', actor: 'Vendor', action: 'Draft dibuat', note: '' },
        { at: '2026-11-11T15:10:00', actor: 'Vendor', action: 'Dikirim untuk direview', note: '' },
      ],
    },
  ];
}

function buildEnrollments(courses, classes) {
  const k3 = classes.find((k) => k.courseId === courses[0].id);
  const layanan = classes.find((k) => k.courseId === courses[5].id);

  const ongoing = {
    id: 'e1',
    userId: 'u-peserta',
    courseId: k3.courseId,
    classId: k3.id,
    status: 'ONGOING',
    paidWith: null,
    pricePaid: 0,
    enrolledAt: '2026-11-03T08:10:00',
    completedAt: null,
    learningSeconds: (k3.chapters[0].minutes + k3.chapters[1].minutes) * 60,
    progress: {
      preTest: { score: 67, passed: null, at: '2026-11-03T08:25:00' },
      chapters: {
        [k3.chapters[0].id]: { at: '2026-11-04T19:40:00' },
        [k3.chapters[1].id]: { at: '2026-11-07T20:15:00' },
      },
      postTest: null,
      evaluation: null,
    },
    certificates: [],
  };

  const doneChapters = {};
  layanan.chapters.forEach((c, i) => {
    doneChapters[c.id] = { at: `2026-10-${String(12 + i * 3).padStart(2, '0')}T19:30:00` };
  });

  const completed = {
    id: 'e2',
    userId: 'u-peserta',
    courseId: layanan.courseId,
    classId: layanan.id,
    status: 'COMPLETED',
    paidWith: null,
    pricePaid: 0,
    enrolledAt: '2026-10-10T09:00:00',
    completedAt: '2026-10-20T20:05:00',
    learningSeconds: layanan.chapters.reduce((s, c) => s + c.minutes, 0) * 60,
    progress: {
      preTest: { score: 67, passed: null, at: '2026-10-10T09:15:00' },
      chapters: doneChapters,
      postTest: { score: 100, passed: true, attempts: 1, at: '2026-10-20T19:50:00' },
      evaluation: {
        rating: 5,
        review: 'Materinya ringkas dan langsung bisa dipakai di loket.',
        l1: { materi: 5, trainer: 4, penyelenggaraan: 5 },
        at: '2026-10-20T20:05:00',
      },
    },
    certificates: [
      { type: 'attendance', number: 'SERT/KH/2026/00812', issuedAt: '2026-10-20T20:05:00' },
      { type: 'completion', number: 'SERT/KL/2026/00655', issuedAt: '2026-10-20T20:05:00' },
    ],
  };

  const terminal = classes.find((k) => k.courseId === courses[1].id);
  const extra = [
    ['p1', k3, 'ONGOING', 2],
    ['p2', k3, 'COMPLETED', 5],
    ['p3', k3, 'ONGOING', 1],
    ['p4', terminal, 'ONGOING', 0],
    ['p1', layanan, 'COMPLETED', 3],
    ['p5', layanan, 'ONGOING', 2],
  ].map(([userId, cls, status, done], i) => {
    const chapters = {};
    cls.chapters.slice(0, status === 'COMPLETED' ? cls.chapters.length : done).forEach((c) => {
      chapters[c.id] = { at: '2026-11-01T10:00:00' };
    });
    const seconds = Object.keys(chapters).reduce((sum, id) => sum + (cls.chapters.find((c) => c.id === id)?.minutes || 0) * 60, 0);
    return {
      id: `e-x${i + 1}`,
      userId,
      courseId: cls.courseId,
      classId: cls.id,
      status,
      paidWith: null,
      pricePaid: 0,
      enrolledAt: '2026-10-20T09:00:00',
      completedAt: status === 'COMPLETED' ? '2026-11-05T15:00:00' : null,
      learningSeconds: seconds,
      progress: {
        preTest: cls.preTest ? { score: 67, passed: null, at: '2026-10-20T09:20:00' } : null,
        chapters,
        postTest: status === 'COMPLETED' && cls.postTest ? { score: 100, passed: true, attempts: 1, at: '2026-11-05T14:40:00' } : null,
        evaluation: status === 'COMPLETED' ? { rating: 5, review: '', l1: { materi: 5, trainer: 5, penyelenggaraan: 4 }, at: '2026-11-05T15:00:00' } : null,
      },
      certificates:
        status === 'COMPLETED'
          ? cls.certificates.map((type, j) => ({ type, number: `SERT/${type === 'completion' ? 'KL' : 'KH'}/2026/0${700 + i * 2 + j}`, issuedAt: '2026-11-05T15:00:00' }))
          : [],
    };
  });

  return [ongoing, completed, ...extra];
}

// ---------- Beranda peserta ----------

// Banner promo beranda. Di LMS lama diunggah Admin Corpu lewat CMS; di
// prototype memakai banner contoh tanpa gambar.
export const HOME_BANNERS = [
  {
    id: 'b1',
    eyebrow: 'Bulan K3 Pelabuhan',
    title: 'Selesaikan Dasar Keselamatan Kerja sebelum 15 Desember',
    body: 'Kursus wajib untuk seluruh pekerja lapangan. Gratis dan bisa dipelajari mandiri.',
    cta: 'Lihat kursus',
    courseTitle: 'Dasar Keselamatan Kerja Pelabuhan',
    tone: 0,
  },
  {
    id: 'b2',
    eyebrow: 'Program kepemimpinan 2026',
    title: 'Siapkan diri menjadi pemimpin lini pertama',
    body: 'Kelas tatap muka dan daring bersama praktisi Pelindo Group. Kuota terbatas tiap batch.',
    cta: 'Lihat kursus',
    courseTitle: 'Kepemimpinan Lini Pertama',
    tone: 1,
  },
  {
    id: 'b3',
    eyebrow: 'Punya kebutuhan belajar?',
    title: 'Usulkan kursus yang Anda perlukan',
    body: 'Usulan yang paling banyak didukung rekan kerja diprioritaskan Corporate University.',
    cta: 'Usulkan kursus',
    action: 'request',
    tone: 2,
  },
];

// Daftar kurasi per kategori beranda. Highlights diatur Admin Corpu ("Atur
// Rekomendasi"); Wajib dan Rekomendasi di LMS lama berasal dari penugasan,
// PICA, dan sistem talenta. PICA, kemampuan saat ini, dan kemampuan masa depan
// belum punya sumber data di LMS lama, jadi di sini memakai data contoh.
const CURATION_BY_TITLE = {
  highlight: [
    ['Dasar Keselamatan Kerja Pelabuhan', 'Pilihan Corpu bulan ini'],
    ['Kepemimpinan Lini Pertama', 'Program unggulan 2026'],
    ['Analisis Data untuk Pengambilan Keputusan', 'Pilihan Corpu bulan ini'],
    ['Inspeksi Keselamatan Kapal Sandar', 'Baru diterbitkan'],
  ],
  assignment: [
    ['Dasar Keselamatan Kerja Pelabuhan', 'Ditugaskan Corpu · batas 15 Des 2026'],
    ['Komunikasi Radio Operasional', 'Ditugaskan atasan · batas 31 Jan 2027'],
  ],
  pica: [
    ['Inspeksi Keselamatan Kapal Sandar', 'Tindak lanjut temuan audit K3 Q3'],
    ['Manajemen Risiko Kepelabuhanan', 'Tindak lanjut temuan audit risiko'],
  ],
  current: [
    ['Operasional Terminal Peti Kemas', 'Kompetensi inti jabatan Anda'],
    ['Komunikasi Radio Operasional', 'Nilai kompetensi di bawah standar'],
  ],
  fundamental: [
    ['Dasar Keselamatan Kerja Pelabuhan', 'Wajib untuk semua pekerja'],
    ['Layanan Pelanggan Kepelabuhanan', 'Wajib untuk semua pekerja'],
    ['Dasar Kepabeanan untuk Petugas Pelabuhan', 'Wajib untuk pekerja operasional'],
  ],
  competency: [
    ['Operasional Terminal Peti Kemas', 'Sesuai kompetensi Operasi Terminal'],
    ['Komunikasi Radio Operasional', 'Sesuai kompetensi Komunikasi Operasional'],
    ['Analisis Data untuk Pengambilan Keputusan', 'Sesuai kompetensi Literasi Data'],
  ],
  future: [
    ['Kepemimpinan Lini Pertama', 'Persiapan jabatan Supervisor Operasi'],
    ['Manajemen Risiko Kepelabuhanan', 'Persiapan jabatan Supervisor Operasi'],
    ['Analisis Data untuk Pengambilan Keputusan', 'Kemampuan digital masa depan'],
  ],
};

// Kurasi lama { courseId, note } menjadi milik Pusat tanpa tanggal berakhir.
// Batas waktu yang tertulis di catatan contoh dipindah ke kolomnya. Daftar tanpa
// sumber data (PICA, talenta, kompetensi) dipilih manual, jadi alasannya netral.
const OLD_DUE = { '15 Des 2026': '2026-12-15', '31 Jan 2027': '2027-01-31' };
function normalizeCuration(db) {
  let changed = false;
  Object.entries(db.curation || {}).forEach(([key, rows]) =>
    rows.forEach((r, i) => {
      if (r.id) return;
      const [note, due] = (r.note || '').split(' · batas ');
      const manual = ['assignment', 'pica', 'current', 'competency', 'future'].includes(key);
      Object.assign(r, { id: `cur-${key}-${i}`, ownerEntityId: 'e0', note: manual ? 'Dipilih Admin Corpu' : note, entityIds: [], rumpun: [], functions: [], from: '2026-01-01', until: null, due: OLD_DUE[due] || null });
      changed = true;
    }),
  );
  // Fundamental per kelas (catatan user 2026-12-03): baris lama dipasang ke
  // kelas aktif pertama kursusnya.
  (db.curation?.fundamental || []).forEach((r) => {
    if (r.classId) return;
    const k = (db.classes || []).filter((x) => x.courseId === r.courseId && !x.archived).sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''))[0];
    if (!k) return;
    r.classId = k.id;
    changed = true;
  });
  return changed;
}

function buildCuration(courses) {
  const idOf = (title) => courses.find((c) => c.title === title)?.id;
  return Object.fromEntries(
    Object.entries(CURATION_BY_TITLE).map(([key, rows]) => [
      key,
      rows.map(([title, note]) => ({ courseId: idOf(title), note })).filter((r) => r.courseId),
    ]),
  );
}

const LEADERBOARD = [
  { name: 'Abdi Prawoto', nipp: '106994', title: 'Head of Learning', org: 'Kantor Pusat', seconds: 1220088 },
  { name: 'Tifani Puspita', nipp: '105947', title: 'Senior Officer Pengelolaan Keuangan', org: 'Regional 1 Belawan', seconds: 838336 },
  { name: 'Krismanto B. Kusnodo', nipp: '105141', title: 'Junior Officer Pemeliharaan Fasilitas', org: 'Regional 3 Tanjung Perak', seconds: 552000 },
  { name: 'Marinda Firmawati', nipp: '103374', title: 'Staf Pratama SDM dan Hukum', org: 'Regional 4 Makassar', seconds: 482399 },
  { name: 'Hendra Saputra', nipp: '110482', title: 'Supervisor Operasi Terminal', org: 'Regional 1 Belawan', seconds: 401500 },
  { name: 'Maya Lestari', nipp: '112093', title: 'Staf Layanan Pelanggan', org: 'Regional 3 Tanjung Perak', seconds: 331400 },
  { name: 'Yusuf Rahman', nipp: '109921', title: 'Staf Keselamatan Kerja', org: 'Regional 4 Makassar', seconds: 297200 },
  { name: 'Sinta Maharani', nipp: '111508', title: 'Analis Data Operasi', org: 'Kantor Pusat', seconds: 261200 },
  { name: 'Fajar Nugroho', nipp: '113377', title: 'Staf Operasi Terminal', org: 'Regional 2 Tanjung Priok', seconds: 223400 },
  { name: 'Lukman Hakim', nipp: '108265', title: 'Operator Alat Bongkar Muat', org: 'Regional 2 Tanjung Priok', seconds: 189000 },
  { name: 'Rizky Pratama', nipp: '114620', title: 'Staf Perencanaan Operasi', org: 'Regional 2 Tanjung Priok', seconds: 98400 },
  { name: 'Putri Handayani', nipp: '115034', title: 'Staf Administrasi Pelayanan', org: 'Regional 2 Tanjung Priok', seconds: 9000 },
];

function buildCourseRequests() {
  const fakeSupporters = (n, prefix) => Array.from({ length: n }, (_, i) => `${prefix}-${i + 1}`);
  return [
    {
      id: 'rq1',
      title: 'Pengoperasian Ship-to-Shore Crane untuk Operator Baru',
      category: 'Operasional Pelabuhan',
      reason: 'Operator baru di terminal kami belajar langsung di lapangan tanpa materi baku. Perlu kursus dasar sebelum praktik.',
      requesterId: 'u-lukman',
      requesterName: 'Lukman Hakim',
      requesterOrg: 'Regional 2 Tanjung Priok',
      entityId: 'e0',
      createdAt: '2026-10-28T08:30:00',
      supporterIds: fakeSupporters(14, 'rq1'),
      status: 'OPEN',
      adminNote: '',
      submissionId: null,
    },
    {
      id: 'rq2',
      title: 'Bahasa Inggris Maritim untuk Layanan Kapal Asing',
      category: 'Layanan Pelanggan',
      reason: 'Banyak komunikasi dengan awak kapal asing. Kami butuh istilah dan percakapan standar.',
      requesterId: 'u-maya',
      requesterName: 'Maya Lestari',
      requesterOrg: 'Regional 3 Tanjung Perak',
      entityId: 'e0',
      createdAt: '2026-11-02T10:10:00',
      supporterIds: fakeSupporters(9, 'rq2'),
      status: 'OPEN',
      adminNote: '',
      submissionId: null,
    },
    {
      id: 'rq3',
      title: 'Membaca Dashboard Kinerja Terminal',
      category: 'Data dan Digital',
      reason: 'Dashboard baru sudah dipakai, tetapi belum semua staf paham cara membaca indikatornya.',
      requesterId: 'u-sinta',
      requesterName: 'Sinta Maharani',
      requesterOrg: 'Kantor Pusat',
      entityId: 'e0',
      createdAt: '2026-10-15T13:00:00',
      supporterIds: fakeSupporters(21, 'rq3'),
      status: 'PLANNED',
      adminNote: 'Masuk rencana kursus Januari 2027.',
      submissionId: null,
    },
    {
      id: 'rq4',
      title: 'Penanganan Barang Berbahaya (Dangerous Goods)',
      category: 'Keselamatan Kerja',
      reason: 'Volume kontainer berisi barang berbahaya naik. Petugas lapangan perlu tahu label dan prosedur penanganannya.',
      requesterId: 'u-peserta',
      requesterName: 'Dewi Anggraini',
      requesterOrg: 'Regional 2 Tanjung Priok',
      entityId: 'e0',
      createdAt: '2026-11-10T09:00:00',
      supporterIds: fakeSupporters(3, 'rq4'),
      status: 'OPEN',
      adminNote: '',
      submissionId: null,
    },
    {
      id: 'rq5',
      title: 'Standard Marine Communication Phrases (SMCP)',
      category: 'Operasional Pelabuhan',
      reason: 'Petugas pandu dan VTS perlu frasa komunikasi standar IMO saat berkomunikasi dengan kapal asing.',
      requesterId: 'u-crpu',
      requesterName: 'Bagus Prasetyo',
      requesterOrg: 'Kantor Pusat',
      requesterRole: 'admin',
      entityId: 'e0',
      createdAt: '2026-11-12T08:00:00',
      supporterIds: fakeSupporters(6, 'rq5'),
      status: 'OPEN',
      adminNote: '',
      submissionId: null,
    },
    {
      id: 'rq6',
      title: 'Business Judgment Rule dalam Pengambilan Keputusan',
      category: 'Manajemen Risiko',
      reason: 'Pejabat pengambil keputusan perlu memahami prinsip BJR, itikad baik, dan tata kelola agar keputusan bisnis terlindungi.',
      requesterId: 'u-entitas',
      requesterName: 'Sari Indrawati',
      requesterOrg: 'PT Pelindo Multi Terminal',
      requesterRole: 'admin',
      entityId: 'e1',
      createdAt: '2026-10-20T10:00:00',
      supporterIds: fakeSupporters(11, 'rq6'),
      status: 'DECLINED',
      adminNote: 'Materi sudah tercakup di program Kepemimpinan Lini Pertama modul 4.',
      submissionId: null,
    },
  ];
}

// Kelas: satu trainer (trainerId) menjadi banyak trainer (trainerIds), dan
// template sertifikat per jenis (certTemplates).
// Chapter video berganti dari tautan ke berkas unggahan; tautan contoh lama
// menjadi video contoh (tanpa berkas).
function videoFromUrl(ch) {
  if (ch.type !== 'video' || ch.video || !ch.url) return false;
  const slug = ch.url.split('/').pop() || 'video-materi';
  ch.video = { id: null, name: `${slug}.mp4`, size: null, type: 'video/mp4', duration: (Number(ch.minutes) || 0) * 60 || null, sample: true };
  delete ch.url;
  return true;
}

function normalizeClass(k) {
  let changed = false;
  (k.chapters || []).forEach((ch) => {
    if (videoFromUrl(ch)) changed = true;
  });
  if (!Array.isArray(k.trainerIds)) {
    k.trainerIds = k.trainerId ? [k.trainerId] : [];
    changed = true;
  }
  if ('trainerId' in k) {
    delete k.trainerId;
    changed = true;
  }
  if (!k.certTemplates) {
    k.certTemplates = {};
    changed = true;
  }
  // Atribut kelas LMS lama: kompetensi jadi daftar, Evaluasi Level 3 lama
  // (bulan) jadi level evaluasi + periode.
  if (!Array.isArray(k.competencies)) {
    k.competencies = k.competency ? [k.competency] : [];
    changed = true;
  }
  if (k.evaluationLevel === undefined) {
    k.evaluationLevel = k.evaluationL3Months ? '3' : '';
    k.evalPeriod = k.evaluationL3Months ? String(k.evaluationL3Months) : '';
    k.evalStages = k.evaluationL3Months ? '1' : '';
    changed = true;
  }
  if (!k.target) {
    k.target = { individuals: [], groups: [], positions: [] };
    changed = true;
  }
  return changed;
}

function normalizeTrainer(t) {
  if (t.skills) return false;
  const p = TRAINER_PROFILES[t.id] || {};
  t.skills = (p.skills || [[t.expertise || 'Komunikasi', 7]]).map(([category, rate]) => ({ category, rate }));
  t.about = t.about || p.about || t.bio || '';
  return true;
}

// Kelas terbit dikunci ke template bawaan saat itu, supaya sertifikat yang
// sudah terbit tidak berubah tampilan bila Corpu menambah template baru.
const DEFAULT_TEMPLATE = { attendance: 'tpl1', completion: 'tpl2' };
function pinTemplates(db, k) {
  if (!db.certTemplates || Object.keys(k.certTemplates || {}).length || !k.certificates?.length) return false;
  k.certTemplates = Object.fromEntries(k.certificates.filter((c) => DEFAULT_TEMPLATE[c]).map((c) => [c, DEFAULT_TEMPLATE[c]]));
  return true;
}

// Sertifikat yang sudah terbit dikunci ke versi desain yang berlaku saat ini.
function pinIssuedVersions(db) {
  let changed = false;
  const tpl = (id) => (db.certTemplates || []).find((t) => t.id === id);
  db.enrollments.forEach((e) => {
    const cls = db.classes.find((k) => k.id === e.classId);
    (e.certificates || []).forEach((c) => {
      if (c.templateVersionId) return;
      const t = tpl(cls?.certTemplates?.[c.type] || DEFAULT_TEMPLATE[c.type]);
      if (t?.versionId) {
        c.templateVersionId = t.versionId;
        changed = true;
      }
    });
  });
  (db.certRecords || []).forEach((r) => {
    if (r.templateId && !r.templateVersionId && tpl(r.templateId)?.versionId) {
      r.templateVersionId = tpl(r.templateId).versionId;
      changed = true;
    }
  });
  return changed;
}

function normalizeAll(db) {
  let changed = false;
  // Draft lama menamai kelas "Batch N"; batch kini isian sendiri, jadi nama itu
  // dikosongkan supaya nama otomatis (Kelas / Tier 1, 2) yang tampil.
  db.submissions
    .filter((sub) => ['DRAFT', 'REVISION'].includes(sub.status))
    .forEach((sub) =>
      (sub.classes || []).forEach((k) => {
        if (/^Batch \d+$/.test((k.name || '').trim())) {
          k.name = '';
          changed = true;
        }
      }),
    );
  db.classes.forEach((k) => {
    if (normalizeClass(k)) changed = true;
    if (pinTemplates(db, k)) changed = true;
  });
  (db.certTemplates || []).forEach((t) => {
    if (t.isDefault === undefined && DEFAULT_TEMPLATE.attendance === t.id) t.isDefault = true;
    if (t.isDefault === undefined && DEFAULT_TEMPLATE.completion === t.id) t.isDefault = true;
  });
  db.submissions.forEach((s) =>
    (s.classes || []).forEach((k) => {
      if (normalizeClass(k)) changed = true;
    }),
  );
  db.trainers.forEach((t) => {
    if (normalizeTrainer(t)) changed = true;
  });
  return changed;
}

// Melengkapi data lama di localStorage dengan bagian baru tanpa menghapus
// perubahan yang sudah dibuat pengguna.
// Catatan user 2026-11-18: wallet menampilkan entitas, bukan nama orang.
// Admin/approver wallet lama (orang) → peran + entitas; riwayat transaksi ikut diganti.
const WALLET_PERSON_ENTITY = { 104522: 'e0', 100118: 'e0', 111508: 'e0', 110288: 'e1' };
export const WALLET_ROLE_TEXT = { ADMIN: 'Admin Wallet', GH: 'Approver GH', DH: 'Approver DH', CORPU: 'Admin Corpu Pusat' };
function migrateWalletActors(db) {
  let changed = false;
  const ent = (id) => ENTITIES.find((e) => e.id === id)?.name || '';
  // Nama contoh yang pernah tersimpan di riwayat transaksi wallet.
  const names = {
    [USERS.crpu.name]: `Admin Corpu Pusat · ${ent('e0')}`,
    [USERS.entitas.name]: `Admin Corpu Entitas · ${ent('e1')}`,
    'Admin Corpu': `Admin Corpu Pusat · ${ent('e0')}`,
    'Dr. Ratna Kusumawati, M.M.': `Approver DH · ${ent('e0')}`,
    'Sinta Maharani': `Approver GH · ${ent('e0')}`,
  };
  (db.lmsWallets || []).forEach((w) =>
    (w.admins || []).forEach((a) => {
      if (a.entityId) return;
      const entityId = WALLET_PERSON_ENTITY[a.nipp] || RESPONDENT_DIRECTORY.find((p) => p.nipp === a.nipp)?.entityId || w.entityId;
      if (!names[a.name]) names[a.name] = `${WALLET_ROLE_TEXT[a.role]} · ${ent(entityId)}`;
      Object.assign(a, { entityId, nipp: `${a.role}-${entityId}`, name: ent(entityId) });
      changed = true;
    }),
  );
  (db.lmsWallets || []).forEach((w) =>
    (w.transactions || []).forEach((t) => {
      ['requester', 'approver'].forEach((f) => {
        if (!t[f]) return;
        // Nama bergelar mengandung koma, jadi cocokkan utuh dulu sebelum dipecah per approver.
        const mapped = names[t[f]] || t[f].split(', ').map((n) => names[n] || n).join(', ');
        if (mapped !== t[f]) {
          t[f] = mapped;
          changed = true;
        }
      });
      (t.approvals || []).forEach((a) => {
        if (names[a.name]) {
          a.name = names[a.name];
          changed = true;
        }
      });
    }),
  );
  return changed;
}

// MOM rapat 2026-12-01: kategori kelas tinggal Pelatihan, Sertifikasi, Workshop.
// Data lama: Seminar → Workshop, Penjenjangan → Pelatihan.
const MERGED_CATEGORY = { seminar: 'workshop', penjenjangan: 'pelatihan' };
function mergeClassCategories(db) {
  let changed = false;
  const fix = (c) => {
    if (c && MERGED_CATEGORY[c.category]) {
      c.category = MERGED_CATEGORY[c.category];
      changed = true;
    }
  };
  (db.classes || []).forEach(fix);
  (db.submissions || []).forEach((s) => (s.classes || []).forEach(fix));
  (db.courseRequests || []).forEach((r) => {
    fix(r.class);
    (r.classes || []).forEach(fix);
  });
  return changed;
}

// Keputusan user 2026-12-28: metode hanya Online/Offline, dan isi "Kategori kelas" lama
// pindah ke Jenis kelas. Kategori baru: Corporate Foundation untuk kelas di daftar
// Fundamental, selain itu Individual Development Program. Nilai susunan pertama (General,
// Fundamental) ikut dipindah. Memeriksa nilainya, jadi aman dijalankan berulang.
const METHOD_NOW = { osl: 'olv', hyb: 'off' };
const OLD_CLASS_KINDS = ['pelatihan', 'workshop', 'sertifikasi'];
function splitClassKind(db) {
  let changed = false;
  const fundamental = new Set((db.curation?.fundamental || []).map((x) => x.classId).filter(Boolean));
  const fix = (c, published = false) => {
    if (!c) return;
    if (METHOD_NOW[c.method]) {
      c.method = METHOD_NOW[c.method];
      changed = true;
    }
    if (OLD_CLASS_KINDS.includes(c.category) || (published && !c.category)) {
      c.classKind = c.classKind || c.category || '';
      c.category = fundamental.has(c.id) ? 'foundation' : 'idp';
      changed = true;
    }
    if (CATEGORY_NOW[c.category]) {
      c.category = CATEGORY_NOW[c.category];
      changed = true;
    }
  };
  (db.classes || []).forEach((k) => fix(k, true));
  (db.subconIncomeSample || []).forEach((k) => fix(k));
  (db.submissions || []).forEach((s) => (s.classes || []).forEach((k) => fix(k)));
  (db.courseRequests || []).forEach((x) => [x.class, ...(x.classes || [])].forEach((k) => fix(k)));
  return changed;
}

// Kategori template → Kehadiran, Kelulusan, Sertifikasi (catatan user 2026-12-10), satu
// kategori per template. Template Pelatihan dipecah: yang lama menjadi Kehadiran, dan
// salinannya Kelulusan. Dijalankan sekali supaya salinan yang dihapus tidak muncul lagi.
function splitOldTemplates(db) {
  if (db.templateCategoriesAt) return false;
  db.templateCategoriesAt = '2026-12-10';
  const toOne = (t) => {
    const cat = t.categories?.[0] || t.category;
    delete t.categories;
    t.category = cat === 'pelatihan' ? 'kehadiran' : OLD_TEMPLATE_CATEGORY[cat] || cat || 'kehadiran';
  };
  Object.values(db.templateVersions || {}).forEach(toOne);
  db.certTemplates = (db.certTemplates || []).flatMap((t) => {
    // tpl5 = template contoh Pelatihan, yang di sebagian browser sudah berkategori baru.
    const both = t.categories?.length > 1 || t.category === 'pelatihan' || t.id === 'tpl5';
    const id = `${t.id}-lulus`;
    toOne(t);
    if (!both || db.certTemplates.some((x) => x.id === id)) return [t];
    const { versionId, ...copy } = JSON.parse(JSON.stringify(t));
    return [t, { ...copy, id, title: `${t.title} (Kelulusan)`, category: 'kelulusan', isDefault: false }];
  });
  return true;
}

// Tahap 3 MoM 23 Desember (keputusan user 2026-12-28): daftar Fundamental dihapus karena
// Corporate Foundation kini kategori kelas. Kelas di daftar itu menjadi berkategori Corporate
// Foundation. Baris yang punya batas waktu dan belum berakhir dipindah ke Penugasan milik
// entitas yang sama, supaya pengingatnya tetap berjalan. Sekali jalan: daftarnya lalu dihapus.
function foldFundamental(db) {
  const rows = db.curation?.fundamental;
  if (!rows) return false;
  const today = new Date().toISOString().slice(0, 10);
  rows.forEach((r) => {
    const k = (db.classes || []).find((x) => x.id === r.classId);
    if (k) k.category = 'foundation';
    const assigned = (db.curation.assignment || []).some((a) => a.courseId === r.courseId && a.ownerEntityId === r.ownerEntityId);
    if (!r.due || (r.until && r.until < today) || assigned) return;
    const { classId, ...rest } = r;
    db.curation.assignment = [...(db.curation.assignment || []), { ...rest, id: `${r.id}-tugas` }];
  });
  delete db.curation.fundamental;
  return true;
}

// Kelas contoh diberi kategori yang beragam supaya kelima tab kategori di Pengembangan Saya
// terisi (sebelumnya semua Individual Development Program). Hanya data contoh: pembagian ini
// bukan aturan kategori (aturannya menunggu BPO). Sekali jalan, dan hanya mengubah kelas yang
// kategorinya masih bawaan, jadi pilihan pengguna tidak tertimpa.
const SAMPLE_CATEGORY = {
  leadership: ['k44', 'k44-past', 'k44-sby'],
  business: ['k20', 'k89', 'k79', 'k79-sale', 'k79-ew', 'k-h-bongkar', 'k-h-alat', 'k-h-keluhan'],
  functional: ['k32', 'k56', 'k79-self', 'k-h-spreadsheet', 'k-h-siber', 'k-h-maritim'],
  foundation: ['k-h-etika', 'k-h-darurat'],
};
function spreadSampleCategories(db) {
  if (db.sampleCategories) return false;
  Object.entries(SAMPLE_CATEGORY).forEach(([category, ids]) =>
    (db.classes || []).forEach((k) => {
      if (ids.includes(k.id) && k.category === 'idp') k.category = category;
    }),
  );
  db.sampleCategories = 1;
  return true;
}

export function upgradeDb(db) {
  let changed = false;
  if (!db.certTemplates) {
    db.certTemplates = buildCertTemplates();
    db.certRecords = buildCertRecords();
    db.certSync = { lastAt: '2026-11-01T07:00:00', pooled: [] };
    changed = true;
  }
  // Harus sebelum normalizeAll, yang mencocokkan template dengan kelas.
  if (splitOldTemplates(db)) changed = true;
  if (normalizeAll(db)) changed = true;
  if (mergeClassCategories(db)) changed = true;
  // Desain template format lama → format komponen (versi 2), termasuk salinan
  // versi yang dipakai sertifikat terbit. Id elemen dipertahankan.
  (db.certTemplates || []).forEach((t) => {
    if (t.design && t.design.version !== 2) {
      t.design = convertLegacyDesign(t.design);
      changed = true;
    }
  });
  Object.values(db.templateVersions || {}).forEach((v) => {
    if (v.design && v.design.version !== 2) {
      v.design = convertLegacyDesign(v.design);
      changed = true;
    }
  });
  if (ensureVersions(db, new Date().toISOString().slice(0, 19))) changed = true;
  if (pinIssuedVersions(db)) changed = true;
  (db.assessments || []).forEach((a) => {
    if (upgradeAssessment(a)) changed = true;
  });
  if (!db.assessments) {
    db.assessments = buildAssessments();
    db.assessmentResponses = buildAssessmentResponses(db.assessments);
    db.assessmentDrafts = {};
    changed = true;
  }
  // Modul pendukung: wadah wallet, tanda tangan, saldo Individual Wallet pegawai.
  if (!db.lmsWallets) {
    db.lmsWallets = buildLmsWallets();
    changed = true;
  }
  if (!db.signatures) {
    db.signatures = buildSignatures();
    changed = true;
  }
  RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta').forEach((p, i) => {
    db.wallets = db.wallets || {};
    if (!db.wallets[p.id]) {
      db.wallets[p.id] = { personal: { label: 'Individual Wallet', balance: [750000, 1500000, 500000, 2000000, 1250000, 300000, 900000, 1800000, 600000, 1100000][i % 10] } };
      changed = true;
    }
  });
  if (!db.curation) {
    db.curation = buildCuration(db.courses);
    changed = true;
  }
  // Video singkat di Beranda peserta (catatan user 2026-12-09).
  if (!db.shortVideos) {
    db.shortVideos = buildShortVideos();
    changed = true;
  }
  if (seedVideoModeration(db)) changed = true;
  if (!db.courseRequests) {
    db.courseRequests = buildCourseRequests();
    changed = true;
  }
  // Lengkapi usulan lama: peran dan NIPP pengusul, serta contoh usulan dari admin.
  // Tidak dipakai lagi setelah permintaan Admin → Vendor (courseRequestsV2).
  const seedRequests = db.sampleFlags?.courseRequestsV2 ? [] : buildCourseRequests();
  seedRequests.forEach((r) => {
    if (!db.courseRequests.some((x) => x.id === r.id)) {
      db.courseRequests.push(r);
      changed = true;
    }
  });
  const NIPP = { 'u-peserta': '118734', 'u-lukman': '108265', 'u-maya': '112093', 'u-sinta': '111508', 'u-crpu': '104522', 'u-entitas': '110288' };
  db.courseRequests.forEach((r) => {
    if (!r.requesterRole) {
      r.requesterRole = 'peserta';
      changed = true;
    }
    if (r.requesterNipp === undefined) {
      r.requesterNipp = NIPP[r.requesterId] || '-';
      changed = true;
    }
  });
  if (!db.leaderboard?.[0]?.nipp) {
    db.leaderboard = LEADERBOARD;
    changed = true;
  }
  // Catatan user 2026-11-18: integrasi sertifikat hanya ke SAP.
  (db.certRecords || []).forEach((r) => {
    if (r.source === 'THANOS' || r.source === 'ISMA') {
      r.source = 'SAP';
      changed = true;
    }
  });
  if (migrateWalletActors(db)) changed = true;
  if (fillSampleClassAttributes(db)) changed = true;
  if (alignTaxonomy(db)) changed = true;
  if (seedWalletHistory(db)) changed = true;
  if (seedLearnerHistory(db)) changed = true;
  if (upgradeTrainersV2(db)) changed = true;
  if (seedEval3(db)) changed = true;
  if (seedCourseRequestsV2(db)) changed = true;
  if (oneClassPerBatch(db)) changed = true;
  // Aturan Individual Wallet: saldo per tahun kalender, reset tiap 1 Januari.
  if (ensureIwPolicy(db)) changed = true;
  // Anggaran pembelajaran tahunan: jatah IW/CW/GW dan pergantian tahun (2026-12-07).
  if (ensureWalletBudget(db)) changed = true;
  // Group Wallet hanya grup di PT Pelabuhan Indonesia; anak perusahaan memakai Entitas Wallet (2026-12-15).
  if (ensureEntityWallets(db)) changed = true;
  if (applyBudgetRollover(db)) changed = true;
  // Jadwal tutup buku per tahun (2026-12-22).
  if (ensureBookClosing(db)) changed = true;
  // Master Vendor: tipe, masa berlaku, status, riwayat (Fase 4).
  if (seedVendorMaster(db)) changed = true;
  if (seedSubconMaster(db)) changed = true;
  if (seedPartnerType(db)) changed = true;
  if (renameSampleVendors(db)) changed = true;
  if (normalizeCuration(db)) changed = true;
  if (applyVendorExpiry(db)) changed = true;
  if (applySubconExpiry(db)) changed = true;
  if (seedVendorSelfTask(db)) changed = true;
  // Penutupan penjualan kelas: batal otomatis bila peserta kurang (MOM rapat 2026-12-01).
  // Setelah seedVendorSelfTask supaya semua kelas contoh mendapat tanggal tutup.
  if (seedSalesSample(db)) changed = true;
  if (refreshReviewSamples(db)) changed = true;
  if (applySalesClose(db)) changed = true;
  if (qrSignatures(db)) changed = true;
  if (alignSampleTargets(db)) changed = true;
  // Setelah kelas contoh ditandai dibayar Corporate/Group Wallet.
  if (seedTravel(db)) changed = true;
  if (seedVendorTravel(db)) changed = true;
  // Kelas contoh Entitas Wallet, setelah kelas asalnya (k79-self) dibuat.
  if (seedEntityWalletClass(db)) changed = true;
  if (seedWalletLogSamples(db)) changed = true;
  if (ensureTopupApprovals(db)) changed = true;
  if (routeTopupsToPusat(db)) changed = true;
  if (seedTickets(db)) changed = true;
  // Setelah oneClassPerBatch: kelas k44-past dan k44-sby sudah ada.
  if (seedTrainerSamples(db)) changed = true;
  if (upgradeSkillHours(db)) changed = true;
  if (upgradeTeachingHistory(db)) changed = true;
  if (seedChapterTypeSamples(db)) changed = true;
  if (seedPendingCertSamples(db)) changed = true;
  if (migrateSubconRequests(db)) changed = true;
  // Setelah pembatalan otomatis dan contoh lain, supaya batch lampau tidak ikut diproses.
  if (seedLearnerHistoryV2(db)) changed = true;
  if (seedCertExpirySamples(db)) changed = true;
  // Setelah semua kelas contoh dan daftar Fundamental ada.
  if (splitClassKind(db)) changed = true;
  if (foldFundamental(db)) changed = true;
  if (spreadSampleCategories(db)) changed = true;
  // Setelah semua kelas contoh ada; berjalan tiap halaman dimuat, jadi kelas yang baru selesai ikut diproses.
  if (addFinishedClassSkills(db)) changed = true;
  if (backfillNotifications(db)) changed = true;
  return changed;
}

// Portofolio Subcon alur baru (catatan user 2026-12-03): kelas portofolio lepas
// dan usulan yang belum diterima dipindah menjadi draft pengajuan, ditambah dua
// contoh pengajuan s1 yang menunggu Vendor (kursus baru dan kelas baru).
function migrateSubconRequests(db) {
  if (db.sampleFlags?.subconRequestsV1) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), subconRequestsV1: true };
  const at = new Date().toISOString().slice(0, 19);
  const subconOf = (id) => (db.subcons || []).find((x) => x.id === id);
  const vendorOf = (id) => (db.vendors || []).find((x) => x.id === id);
  const base = (s, extra) => {
    const v = vendorOf(s.vendorId);
    return { vendorId: v?.id, vendorName: v?.name || '-', requesterRole: 'subcon', requesterName: USERS.subcon.name, fromSubcon: { id: s.id, name: s.name }, entityId: v?.entityId, declineReason: '', submissionId: null, createdAt: at, updatedAt: at, ...extra };
  };
  db.courseRequests = db.courseRequests || [];
  (db.subconPortfolios || []).forEach((x) => {
    const s = subconOf(x.subconId);
    if (!s) return;
    db.courseRequests.unshift(base(s, { id: `rq-pf-${x.id}`, kind: 'COURSE', status: 'DRAFT', title: x.className, category: '', description: x.description, objective: x.goal || '', courseId: null, subconClasses: [{ id: x.id, className: x.className, description: x.description, info: x.info || '', goal: x.goal || '', price: x.price, image: x.image || null }], history: [{ at, actor: 'Sistem', action: 'Dipindah dari kelas portofolio menjadi draft pengajuan', note: '' }] }));
  });
  delete db.subconPortfolios;
  db.courseRequests.filter((r) => r.fromSubcon && !r.kind).forEach((r) => {
    r.kind = 'COURSE';
    r.subconClasses = [];
    r.description = r.description || r.need || '';
    if (['SENT', 'DECLINED'].includes(r.status)) {
      r.status = 'DRAFT';
      r.history = [...(r.history || []), { at, actor: 'Sistem', action: 'Dipindah menjadi draft pengajuan. Tambahkan minimal satu kelas lalu ajukan lagi.', note: '' }];
    }
  });
  const s1 = subconOf('s1');
  if (s1) {
    const sample = (i, name, desc, price) => ({ id: `pf-sc-${i}`, className: name, description: desc, info: '', goal: '', price, image: null });
    db.courseRequests.unshift(base(s1, { id: 'rq-sc-1', kind: 'COURSE', status: 'SENT', courseId: null, title: 'Keselamatan Kerja Bongkar Muat Curah Kering', category: (db.courses || []).find((c) => c.status === 'PUBLISHED')?.category || '', description: 'Kursus praktik keselamatan kerja untuk operator dan pengawas bongkar muat curah kering di terminal.', objective: 'Peserta mampu mengenali bahaya dan menerapkan prosedur aman saat bongkar muat curah kering.', subconClasses: [sample(1, 'Kelas praktik — Tanjung Perak', 'Praktik langsung di dermaga curah kering dengan simulasi kondisi darurat dan penggunaan alat pelindung diri.', 3500000), sample(2, 'Kelas daring — Seluruh entitas', 'Kelas daring berisi studi kasus kecelakaan kerja, prosedur aman, dan kuis pemahaman untuk pengawas lapangan.', 1500000)], history: [{ at, actor: 'Subcon', action: `Diajukan ke ${vendorOf(s1.vendorId)?.name || 'Vendor'}`, note: 'Kursus baru · 2 kelas' }] }));
    const own = (db.classes || []).filter((k) => k.subconId === 's1' && !k.archived).map((k) => (db.courses || []).find((c) => c.id === k.courseId)).find((c) => c && c.status === 'PUBLISHED' && !c.archived && c.vendorId === s1.vendorId);
    if (own) db.courseRequests.unshift(base(s1, { id: 'rq-sc-2', kind: 'CLASS', status: 'SENT', courseId: own.id, title: own.title, category: own.category, description: '', objective: '', entityId: own.entityId, subconClasses: [sample(3, 'Kelas akhir pekan — Makassar', 'Kelas tatap muka di akhir pekan untuk peserta wilayah timur dengan jadwal yang tidak mengganggu operasional.', 2500000)], history: [{ at, actor: 'Subcon', action: `Diajukan ke ${vendorOf(s1.vendorId)?.name || 'Vendor'}`, note: 'Kelas baru · 1 kelas' }] }));
  }
  return true;
}

// Tanda tangan sertifikat beralih ke QR Code (2026-12-07). Data penandatangan
// kehilangan gambar, PIN, dan undangan; template aktif memakai QR mulai versi
// desain baru. Versi yang sudah dipakai sertifikat terbit tidak disentuh, jadi
// sertifikat lama tetap tampil seperti saat terbit.
function qrSignatures(db) {
  db.sampleFlags = db.sampleFlags || {};
  if (db.sampleFlags.qrSignatures) return false;
  db.sampleFlags.qrSignatures = true;
  const at = new Date().toISOString().slice(0, 19);
  (db.signatures || []).forEach((sg) => {
    const had = sg.image || sg.pin || sg.status === 'INVITED';
    delete sg.image;
    delete sg.pin;
    delete sg.invitedAt;
    if (sg.status === 'INVITED') sg.status = 'ACTIVE';
    if (had) sg.history = [{ at, actor: 'Sistem', action: 'Beralih ke tanda tangan QR Code; gambar tanda tangan dan PIN tidak dipakai lagi' }, ...(sg.history || [])];
  });
  (db.certTemplates || []).forEach((t) => {
    const { signatureImage, ...signer } = t.signer || {};
    t.signer = { ...signer, nipp: signer.nipp || (db.signatures || []).find((sg) => sg.id === signer.presetId)?.nipp || '' };
    t.design = toQrSignatureDesign(t.design, t);
    snapshotIfChanged(db, t, at);
  });
  // Undangan dan pengingat mengisi tanda tangan sudah tidak berlaku.
  db.notifications = (db.notifications || []).filter((n) => n.category !== 'TANDA_TANGAN');
  return true;
}

// Contoh "Kerjakan sendiri" (catatan user no. 18): batch Januari dari kursus
// kelas k79 yang materinya disusun Vendor tanpa Subcon.
function seedVendorSelfTask(db) {
  db.sampleFlags = db.sampleFlags || {};
  if (db.sampleFlags.vendorSelfTask) return false;
  db.sampleFlags.vendorSelfTask = true;
  const base = (db.classes || []).find((k) => k.id === 'k79');
  if (!base || db.classes.some((k) => k.id === 'k79-self')) return true;
  const siblings = db.classes.filter((k) => k.courseId === base.courseId);
  db.classes.push({
    ...JSON.parse(JSON.stringify(base)),
    id: 'k79-self',
    name: 'Batch 2 — Januari',
    batch: siblings.length + 1,
    startDate: '2027-01-12',
    endDate: '2027-01-14',
    subconId: '',
    subconName: '',
    materialMode: 'self',
    seatsTaken: 0,
    contentStatus: 'IN_PROGRESS',
    chapters: (base.chapters || []).slice(0, 1),
    contentSubmittedAt: null,
    contentConfirmedAt: null,
    contentHistory: [{ at: '2026-11-18T10:00:00', actor: 'Vendor', action: 'Materi dikerjakan sendiri oleh Vendor', note: '' }],
  });
  return true;
}

// Data contoh tipe dan masa berlaku Vendor. Di LMS lama belum ada kolomnya
// (tb_vendor hanya punya join_date), jadi tanggal kontrak diisi admin.
const VENDOR_MASTER = {
  v1: { type: 'INTERNAL', validFrom: '2025-09-01', validUntil: '2027-08-31' },
  v2: { type: 'EXTERNAL', validFrom: '2025-11-12', validUntil: '2026-12-10' },
  v3: { type: 'EXTERNAL', validFrom: '2026-03-05', validUntil: '2026-10-31' },
};

// Masa berlaku Subcon (catatan user 2026-12-16): data contoh mulai dari tanggal terdaftar.
const SUBCON_MASTER = {
  s1: { validFrom: '2025-10-01', validUntil: '2027-09-30' },
  s2: { validFrom: '2025-10-15', validUntil: null, noEnd: true },
  s3: { validFrom: '2025-11-20', validUntil: '2027-01-10' },
};

function seedSubconMaster(db) {
  db.sampleFlags = db.sampleFlags || {};
  if (db.sampleFlags.subconMaster) return false;
  (db.subcons || []).forEach((s) => {
    if (s.validFrom) return;
    Object.assign(s, SUBCON_MASTER[s.id] || { validFrom: (s.addedAt || '2026-01-01').slice(0, 10), validUntil: '2027-12-31' });
  });
  db.sampleFlags.subconMaster = true;
  return true;
}

// Tipe Subcon dan batas akun per tipe (catatan user 2026-12-22): Internal boleh beberapa
// akun, Eksternal satu. Mitra yang sudah punya beberapa akun menjadi Internal supaya
// tidak ada akun yang terputus.
function seedPartnerType(db) {
  db.sampleFlags = db.sampleFlags || {};
  if (db.sampleFlags.partnerType) return false;
  const many = (key, id) => (db.users || []).filter((u) => u[key] === id && !u.archived).length > 1;
  (db.vendors || []).forEach((v) => {
    if (v.id === 'v1' || many('vendorId', v.id)) v.type = 'INTERNAL';
  });
  (db.subcons || []).forEach((s) => {
    if (!s.type) s.type = s.id === 's1' || many('subconId', s.id) ? 'INTERNAL' : 'EXTERNAL';
  });
  db.sampleFlags.partnerType = true;
  return true;
}

// Vendor contoh memakai nama yang dikenal (catatan user 2026-12-22): PMLI Internal; Qubisa dan
// Ruang Guru Eksternal. Data yang sudah tersimpan di browser ikut diganti namanya, sekali saja.
const VENDOR_RENAME = [
  ['PT Mitra Latih Nusantara menyelenggarakan pelatihan operasional pelabuhan dan K3 sejak 2012. Tim kami terdiri dari praktisi terminal, ahli K3 umum, dan perancang pembelajaran yang terbiasa menyusun kelas tatap muka maupun daring untuk pegawai Pelindo Group.', 'PT Pendidikan Maritim dan Logistik Indonesia (PMLI) menyelenggarakan pelatihan operasional pelabuhan, logistik, dan K3, tatap muka maupun daring, untuk pegawai Pelindo Group.'],
  ['PT Edukasi Bahari Indonesia fokus pada pelatihan manajemen, kepemimpinan, dan pengolahan data untuk perusahaan kepelabuhanan.', 'Qubisa menyediakan pelatihan manajemen, kepemimpinan, dan pengolahan data.'],
  ['CV Samudra Kompetensi menyediakan pelatihan teknik pelabuhan: perawatan alat, kelistrikan, dan fasilitas dermaga.', 'Ruang Guru menyediakan pelatihan bahasa dan keterampilan kerja.'],
  ['Jl. Yos Sudarso No. 18, Tanjung Priok, Jakarta Utara', 'Jl. Contoh No. 18, Jakarta'],
  ['Jl. Pasoso No. 1, Tanjung Priok, Jakarta Utara', 'Jl. Contoh No. 1, Jakarta'],
  ['Jl. Perak Timur No. 44, Surabaya', 'Jl. Contoh No. 44, Jakarta'],
  ['PT Mitra Latih Nusantara', 'PMLI'],
  ['PT Edukasi Bahari Indonesia', 'Qubisa'],
  ['CV Samudra Kompetensi', 'Ruang Guru'],
  ['mitralatih.contoh.id', 'pmli.contoh.id'],
  ['edukasibahari.contoh.id', 'qubisa.contoh.id'],
  ['samudrakompetensi.contoh.id', 'ruangguru.contoh.id'],
];
function renameSampleVendors(db) {
  db.sampleFlags = db.sampleFlags || {};
  if (db.sampleFlags.vendorNames) return false;
  const swap = (s) => VENDOR_RENAME.reduce((out, [from, to]) => (out.includes(from) ? out.split(from).join(to) : out), s);
  const walk = (x) => {
    Object.keys(x).forEach((key) => {
      if (typeof x[key] === 'string') x[key] = swap(x[key]);
      else if (x[key] && typeof x[key] === 'object') walk(x[key]);
    });
  };
  walk(db);
  const ruangGuru = (db.vendors || []).find((v) => v.id === 'v3');
  if (ruangGuru?.field === 'Teknik Pelabuhan') ruangGuru.field = 'Bahasa dan keterampilan kerja';
  // Qubisa Eksternal: akun contoh kedua menjadi pemegang lama yang sudah digantikan.
  const old = (db.users || []).find((u) => u.id === 'u-vd5' && !u.archived);
  const holder = (db.users || []).find((u) => u.id === 'u-vd4' && !u.archived);
  if (old && holder) {
    old.archived = true;
    old.log = [{ at: '2026-03-02T09:00:00', by: 'Admin Corpu Pusat', action: `Akun dinonaktifkan: digantikan ${holder.name}` }, ...(old.log || [])];
  }
  ['v2', 'v3'].forEach((id) => {
    const v = (db.vendors || []).find((x) => x.id === id);
    if (v && (db.users || []).filter((u) => u.vendorId === id && !u.archived).length < 2) v.type = 'EXTERNAL';
  });
  db.sampleFlags.vendorNames = true;
  return true;
}

function seedVendorMaster(db) {
  db.sampleFlags = db.sampleFlags || {};
  if (db.sampleFlags.vendorMaster) return false;
  (db.vendors || []).forEach((v) => {
    const m = VENDOR_MASTER[v.id] || { type: 'EXTERNAL', validFrom: (v.addedAt || '2026-01-01').slice(0, 10), validUntil: '2027-12-31' };
    Object.assign(v, { ...m, ...Object.fromEntries(Object.entries(v).filter(([key]) => ['type', 'validFrom', 'validUntil'].includes(key) && v[key])) });
    if (v.status !== 'INACTIVE' && v.status !== 'FREEZE') v.status = 'ACTIVE';
    v.statusHistory = v.statusHistory || [{ at: v.addedAt || '2026-01-01T09:00:00', by: 'Admin Corpu Pusat', from: null, to: 'ACTIVE', reason: 'Vendor didaftarkan' }];
  });
  db.sampleFlags.vendorMaster = true;
  return true;
}

// Riwayat Individual Wallet peserta contoh (catatan user 2026-11-19). Bentuk
// mengikuti tb_lms_transaction; saldo = jumlah penambahan − pemakaian.
function seedWalletHistory(db) {
  if (db.walletTx) return false;
  const uidP = USERS.peserta.id;
  const wallet = db.wallets?.[uidP]?.personal;
  db.walletTx = [];
  if (!wallet) return true;
  const topupApproved = {
    id: 't-seed-1', userId: uidP, userName: USERS.peserta.name, entityId: USERS.peserta.entityId, wallet: 'personal',
    walletLabel: wallet.label, amount: 200000, note: 'Untuk kursus sertifikasi operator', status: 'APPROVED', at: '2026-08-10T09:15:00', decidedAt: '2026-08-12T10:00:00',
  };
  const topupPending = {
    id: 't-seed-2', userId: uidP, userName: USERS.peserta.name, entityId: USERS.peserta.entityId, wallet: 'personal',
    walletLabel: wallet.label, amount: 500000, note: 'Rencana ikut Manajemen Risiko Kepelabuhanan', status: 'PENDING', at: '2026-11-15T14:20:00',
  };
  db.topups = [...(db.topups || []).filter((t) => !t.id.startsWith('t-seed-')), topupApproved, topupPending];
  const spent = (db.walletTx || []).filter((t) => t.action === 'reduction').reduce((s, t) => s + t.amount, 0);
  const opening = Math.max(0, wallet.balance - topupApproved.amount + spent);
  db.walletTx.push(
    { id: 'wt-seed-1', userId: uidP, wallet: 'personal', action: 'addition', amount: opening, at: '2026-01-06T08:00:00', note: 'Alokasi anggaran belajar 2026 dari Admin Corpu' },
    { id: 'wt-seed-2', userId: uidP, wallet: 'personal', action: 'addition', amount: topupApproved.amount, at: topupApproved.decidedAt, note: 'Top up disetujui Admin Corpu', topupId: topupApproved.id },
  );
  return true;
}

// Fase 3 (catatan user no. 14): satu batch = satu kelas. Kelas lama yang
// berbagi batch (tier) dinomori ulang berurutan per kursus.
function oneClassPerBatch(db) {
  if (db.sampleFlags?.oneClassPerBatch) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), oneClassPerBatch: true };
  const renumber = (list) =>
    list
      .map((k, i) => ({ k, i }))
      .sort((a, b) => (Number(a.k.batch) || 1) - (Number(b.k.batch) || 1) || (a.k.startDate || '').localeCompare(b.k.startDate || '') || a.i - b.i)
      .forEach(({ k }, n) => {
        k.batch = n + 1;
      });
  const byCourse = {};
  (db.classes || []).forEach((k) => (byCourse[k.courseId] = byCourse[k.courseId] || []).push(k));
  Object.values(byCourse).forEach(renumber);
  (db.submissions || []).forEach((s) => renumber(s.classes || []));
  return true;
}

// Permintaan kursus Admin Corpu → Vendor (Fase 3, catatan user no. 11).
// Usulan dari peserta dihapus; data contoh diganti permintaan dari Admin.
function seedCourseRequestsV2(db) {
  if (db.sampleFlags?.courseRequestsV2) {
    // Usulan peserta lama (tanpa Vendor tujuan) tidak dipakai lagi.
    const before = (db.courseRequests || []).length;
    db.courseRequests = (db.courseRequests || []).filter((r) => r.vendorId);
    return db.courseRequests.length !== before;
  }
  db.sampleFlags = { ...(db.sampleFlags || {}), courseRequestsV2: true };
  const admin = USERS.crpu;
  const vendorName = (id) => (db.vendors || []).find((v) => v.id === id)?.name || id;
  const req = (o) => ({
    category: '',
    need: '',
    objective: '',
    targetNote: '',
    expectedDate: null,
    requesterRole: 'crpu',
    requesterName: admin.name,
    entityId: 'e1',
    status: 'SENT',
    declineReason: '',
    submissionId: null,
    history: [{ at: o.createdAt, actor: 'Admin Corpu', action: `Permintaan dikirim ke ${vendorName(o.vendorId)}`, note: '' }],
    vendorName: vendorName(o.vendorId),
    ...o,
  });
  const accepted = (db.submissions || []).find((x) => x.type === 'COURSE' && x.status === 'IN_REVIEW' && (x.vendorId === 'v1' || x.createdBy === 'vendor'));
  db.courseRequests = [
    req({
      id: 'rq-a1', vendorId: 'v1', createdAt: '2026-11-14T09:30:00', expectedDate: '2027-02-01',
      title: 'Pengoperasian Ship-to-Shore Crane untuk Operator Baru', category: 'Operasi Terminal',
      need: 'Operator baru di terminal peti kemas belajar langsung di lapangan tanpa materi baku. Perlu kursus dasar sebelum praktik.',
      objective: 'Peserta mampu mengoperasikan STS crane sesuai prosedur keselamatan dan standar produktivitas.',
      targetNote: 'Sekitar 25 operator baru Regional 1 dan 2',
    }),
    req({
      id: 'rq-a2', vendorId: 'v1', createdAt: '2026-11-17T13:00:00', expectedDate: '2027-03-01',
      title: 'Pelayanan Kapal Pandu untuk Petugas Baru', category: 'Operasi Kapal',
      need: 'Petugas pandu baru belum seragam dalam komunikasi dan prosedur pemanduan kapal.',
      objective: 'Peserta memahami prosedur pemanduan dan komunikasi radio dengan nakhoda.',
    }),
    req({
      id: 'rq-a3', vendorId: 'v1', createdAt: '2026-10-28T10:00:00', status: 'DECLINED',
      title: 'Audit Mutu ISO 9001 Internal', category: 'Kepatuhan',
      need: 'Unit membutuhkan auditor internal mutu bersertifikat.', objective: 'Peserta mampu melakukan audit internal ISO 9001.',
      declineReason: 'Kami belum memiliki trainer bersertifikat lead auditor untuk topik ini.', decidedAt: '2026-10-30T15:00:00',
    }),
  ];
  db.courseRequests[2].history.push({ at: '2026-10-30T15:00:00', actor: 'Vendor', action: 'Permintaan ditolak', note: db.courseRequests[2].declineReason });
  if (accepted) {
    const r = req({
      id: 'rq-a4', vendorId: accepted.vendorId || 'v1', createdAt: '2026-10-20T08:00:00', status: 'ACCEPTED',
      title: accepted.course?.title || 'Kursus permintaan', category: accepted.course?.category || '',
      need: accepted.course?.fundamental || '', objective: accepted.course?.objective || '',
      submissionId: accepted.id, decidedAt: '2026-10-22T09:00:00',
    });
    r.history.push({ at: '2026-10-22T09:00:00', actor: 'Vendor', action: 'Permintaan diterima, draft pengajuan dibuat', note: accepted.id });
    accepted.requestId = r.id;
    db.courseRequests.push(r);
  }
  return true;
}

// Riwayat kursus peserta contoh yang lebih lengkap (catatan user 2026-11-19):
// undangan Target Wajib Kelas dari Admin Corpu/Vendor, kursus yang dibeli
// sendiri, kelas yang segera dimulai, berlangsung, terlewat, dan menunggu
// persetujuan. Bentuknya mengikuti tb_lms_enrollment dan
// tb_lms_class_target_participant.
// Trainer milik Subcon dan tanpa verifikasi Corpu ([[2026-11-26-manajemen-trainer-acuan]]).
function upgradeTrainersV2(db) {
  if (db.sampleFlags?.trainersV2) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), trainersV2: true };
  (db.trainers || []).forEach((t) => {
    if ((t.id === 't4' || t.id === 't5') && !t.subconId) t.subconId = 's1';
    if (t.status === 'PENDING') {
      t.status = t.kind === 'internal' ? 'ACTIVE' : 'VERIFIED';
      t.verifiedAt = t.verifiedAt || t.addedAt;
    }
  });
  return true;
}

// Data contoh Trainer: kontak, jabatan, pemilik Subcon, dan beberapa
// trainer tambahan supaya profil dan riwayat mengajar tidak kosong.
const TRAINER_FILL = {
  t1: { position: 'Manajer Operasi Terminal', email: 'rudi.santoso@pelindo.co.id', phone: '0812-5510-7233', subconId: 's2' },
  t2: { position: 'Ahli K3 Madya', email: 'lestari.wulandari@pelindo.co.id', phone: '0813-4409-8450', subconId: 's1' },
  t3: { position: 'Senior Manajer Manajemen Risiko', email: 'bambang.sudarsono@pelindo.co.id', phone: '0811-2204-4100', subconId: 's3' },
  t4: { position: 'Konsultan K3 Lingkungan', company: 'PT Enviro Pelabuhan Konsultan' },
  t5: { position: 'Instruktur Alat Berat', company: 'LPK Teknik Alat Berat Nusantara' },
  t6: { position: 'Fasilitator Senior', company: 'Prameswari Learning Partner' },
};
const NEW_TRAINERS = [
  { id: 't7', kind: 'internal', nipp: '112018', name: 'Ratna Kusumawati', unit: 'PT Terminal Teluk Lamong', entityId: 'e21', position: 'Manajer Layanan Pelanggan', email: 'ratna.kusumawati@pelindo.co.id', phone: '0812-3018-1120', subconId: 's2', ownerVendorId: 'v1', expertise: 'Layanan Pelanggan',
    skills: [['Layanan Pelanggan', 9], ['Komunikasi', 8], ['Kepemimpinan', 6]], about: 'Memimpin tim layanan terminal peti kemas; mengajar standar layanan dan penanganan keluhan.', baseMinutes: 540, baseRatingSum: 55, baseRatingCount: 12, classes: ['k44', 'k44-past', 'k44-sby'],
    reviews: ['Contoh penanganan keluhannya nyata dan mudah ditiru.'] },
  { id: 't8', kind: 'external', name: 'Dr. Ika Rahmawati', position: 'Dosen Manajemen Operasional', company: 'Institut Logistik Maritim', email: 'ika.rahmawati@contoh.id', phone: '0817-6602-3381', subconId: 's3', ownerVendorId: 'v2', expertise: 'Manajemen Risiko',
    skills: [['Manajemen Risiko', 9], ['Kemaritiman', 8], ['Data dan Analitik', 7]], about: 'Peneliti manajemen operasional pelabuhan dengan 12 tahun pengalaman mengajar.', baseMinutes: 960, baseRatingSum: 118, baseRatingCount: 26, classes: ['k56'],
    payment: { npwp: '06.412.778.2-411.000', bank: 'Bank Mandiri', account: '1410009876543' }, reviews: ['Kerangka analisisnya jelas dan langsung bisa dipakai.'] },
  { id: 't9', kind: 'external', name: 'Rangga Prasetyo', position: 'Praktisi Operasi Terminal', company: 'PT Sinergi Konten Nusantara', email: 'rangga.p@contoh.id', phone: '0821-4477-0912', subconId: 's2', ownerVendorId: 'v1', expertise: 'Operasi Terminal',
    skills: [['Operasi Terminal', 8], ['Keselamatan dan Kesehatan Kerja', 7], ['Komunikasi', 7]], about: 'Mantan supervisor lapangan; kini menyusun video dan memandu sesi praktik.', baseMinutes: 300, baseRatingSum: 34, baseRatingCount: 8, classes: ['k20'],
    payment: { npwp: '09.118.204.7-622.000', bank: 'BCA', account: '0281774455' }, reviews: [] },
  { id: 't10', kind: 'internal', nipp: '113640', name: 'Wahyu Hidayat', unit: 'Kantor Pusat', entityId: 'e0', position: 'Analis Data Senior', email: 'wahyu.hidayat@pelindo.co.id', phone: '0812-9036-4013', subconId: 's3', ownerVendorId: 'v2', expertise: 'Data dan Analitik',
    skills: [['Data dan Analitik', 9], ['Digitalisasi', 7], ['Komunikasi', 6]], about: 'Analis data korporat; baru didaftarkan sebagai trainer dan belum mengajar.', baseMinutes: 0, baseRatingSum: 0, baseRatingCount: 0, classes: [], reviews: [] },
];
const EXTRA_CLASS_TRAINER = { k67: 't5' };

function seedTrainerSamples(db) {
  // Aman dijalankan ulang: hanya mengisi yang kosong dan menambah yang belum ada.
  if (db.sampleFlags?.trainerSamplesV2) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), trainerSamplesV2: true };
  const vendorOfSubcon = (id) => (db.subcons || []).find((x) => x.id === id)?.vendorId || null;
  (db.trainers || []).forEach((t) => {
    const f = TRAINER_FILL[t.id];
    if (!f) return;
    Object.entries(f).forEach(([k, v]) => {
      if (!t[k]) t[k] = v;
    });
    if (f.subconId && !t.ownerVendorId) t.ownerVendorId = vendorOfSubcon(t.subconId);
  });
  const addTo = (k, id) => {
    if (!k) return;
    const ids = Array.isArray(k.trainerIds) ? k.trainerIds : k.trainerId ? [k.trainerId] : [];
    if (!ids.includes(id)) k.trainerIds = [...ids, id];
  };
  NEW_TRAINERS.forEach(({ classes, skills, ...t }) => {
    if (!db.trainers.some((x) => x.id === t.id || (t.nipp && x.nipp === t.nipp)))
      db.trainers.push({ entityId: (db.vendors || []).find((v) => v.id === t.ownerVendorId)?.entityId || 'e0', ...t, skills: skills.map(([category, rate]) => ({ category, rate })), status: t.kind === 'internal' ? 'ACTIVE' : 'VERIFIED', addedBy: 'Subcon', addedAt: '2026-09-15T09:00:00', verifiedAt: '2026-09-15T09:00:00', sample: true });
    if (db.trainers.some((x) => x.id === t.id)) classes.forEach((cid) => addTo(db.classes.find((k) => k.id === cid), t.id));
  });
  Object.entries(EXTRA_CLASS_TRAINER).forEach(([cid, tid]) => addTo(db.classes.find((k) => k.id === cid), tid));
  return true;
}

// Contoh chapter tipe Link dan Kuis (data awal belum punya) di kelas yang belum
// dimulai, supaya progres peserta yang sudah ada tidak berubah.
function seedChapterTypeSamples(db) {
  if (db.sampleFlags?.chapterTypesV2) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), chapterTypesV2: true };
  const k = (db.classes || []).find((x) => x.id === 'k44-sby');
  if (!k) return true;
  k.chapters = [
    ...(k.chapters || []).filter((c) => !['ch-sby-link', 'ch-sby-kuis'].includes(c.id)),
    {
      id: 'ch-sby-link',
      title: 'Bacaan: delegasi tugas yang efektif',
      minutes: 30,
      type: 'link',
      url: 'https://www.pelindo.co.id/',
      summary: 'Peserta membaca bahan bacaan di tautan, lalu memilih satu pekerjaan di unitnya yang bisa didelegasikan beserta alasannya.',
      points: ['Kapan tugas sebaiknya didelegasikan.', 'Menyampaikan hasil yang diharapkan.', 'Memantau tanpa mengambil alih.'],
    },
    {
      id: 'ch-sby-kuis',
      title: 'Kuis pemahaman peran supervisor',
      minutes: 15,
      type: 'kuis',
      summary: 'Lima soal singkat untuk memastikan peserta memahami peran supervisor sebelum sesi tatap muka.',
      points: ['Peran supervisor di tim.', 'Memberi arahan dan umpan balik.', 'Menyelesaikan masalah tim.'],
      questions: [
        { id: 'q-sby-1', type: 'mc', text: 'Sebelum memberi tugas, supervisor sebaiknya…', options: ['Langsung membagi pekerjaan', 'Menjelaskan tujuan dan hasil yang diharapkan', 'Menunggu anggota tim bertanya'], answer: 1 },
        { id: 'q-sby-2', type: 'mc', text: 'Umpan balik yang baik bersifat…', options: ['Umum dan disampaikan di akhir tahun', 'Spesifik, tepat waktu, dan fokus pada perilaku', 'Hanya berisi kesalahan'], answer: 1 },
        { id: 'q-sby-3', type: 'mc', text: 'Masalah tim perlu dinaikkan ke atasan bila…', options: ['Melewati batas kewenangan supervisor', 'Ada anggota tim yang terlambat sekali', 'Rapat berlangsung lama'], answer: 0 },
        { id: 'q-sby-4', type: 'mc', text: 'Tugas yang paling tepat didelegasikan adalah…', options: ['Keputusan yang hanya boleh diambil supervisor', 'Pekerjaan rutin yang bisa menjadi bahan belajar anggota tim', 'Masalah disiplin anggota tim'], answer: 1 },
        { id: 'q-sby-5', type: 'mc', text: 'Setelah mendelegasikan tugas, supervisor sebaiknya…', options: ['Mengambil alih bila ada kendala kecil', 'Memantau berkala dan siap membantu', 'Tidak menanyakannya sampai tenggat'], answer: 1 },
      ],
    },
  ];
  return true;
}

function seedLearnerHistory(db) {
  if (db.sampleFlags?.learnerHistoryV1) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), learnerHistoryV1: true };
  const uidP = USERS.peserta.id;
  const cls = (id) => db.classes.find((k) => k.id === id);
  const base = (k, extra) => ({
    id: `e-h-${k.id}`,
    userId: uidP,
    courseId: k.courseId,
    classId: k.id,
    status: 'ONGOING',
    paidWith: null,
    pricePaid: 0,
    assigned: false,
    enrolledAt: '2026-11-01T08:00:00',
    completedAt: null,
    learningSeconds: 0,
    progress: { preTest: null, chapters: {}, postTest: null, evaluation: null },
    certificates: [],
    ...extra,
  });
  const invite = (k) => {
    k.target = k.target || { individuals: [], groups: [], positions: [] };
    if (!k.target.individuals.includes(uidP)) k.target.individuals.push(uidP);
  };
  const add = (k, extra) => {
    if (!k || db.enrollments.some((e) => e.userId === uidP && e.classId === k.id)) return null;
    const e = base(k, extra);
    db.enrollments.push(e);
    k.seatsTaken = (k.seatsTaken || 0) + 1;
    const c = db.courses.find((x) => x.id === k.courseId);
    if (c) c.enrolledCount = (c.enrolledCount || 0) + 1;
    return e;
  };
  const buy = (k, at) => {
    if (!k) return;
    const c = db.courses.find((x) => x.id === k.courseId);
    const opening = (db.walletTx || []).find((t) => t.id === 'wt-seed-1');
    if (!opening) return;
    opening.amount += k.price;
    db.walletTx.push({ id: `wt-h-${k.id}`, userId: uidP, wallet: 'personal', action: 'reduction', amount: k.price, at, note: 'Pembelian kursus', courseId: k.courseId, courseTitle: c?.title || '', classId: k.id, className: k.name });
  };

  // Undangan Target Wajib Kelas, didaftarkan otomatis, segera dimulai.
  const k44 = cls('k44');
  if (k44) {
    invite(k44);
    add(k44, { assigned: true, autoEnrolled: true, enrolledAt: '2026-11-10T07:00:00' });
  }
  // Dibeli sendiri dengan Individual Wallet: segera dimulai dan sedang berlangsung.
  const k20 = cls('k20');
  if (add(k20, { paidWith: 'personal', pricePaid: k20?.price || 0, enrolledAt: '2026-11-12T10:30:00' })) buy(k20, '2026-11-12T10:30:00');
  const k56 = cls('k56');
  if (add(k56, { paidWith: 'personal', pricePaid: k56?.price || 0, enrolledAt: '2026-10-20T13:00:00' })) buy(k56, '2026-10-20T13:00:00');
  // Menunggu persetujuan Admin Corpu.
  const k87 = cls('k87');
  if (k87) {
    k87.needApproval = true;
    add(k87, { status: 'PENDING_APPROVAL', enrolledAt: '2026-11-17T09:00:00' });
  }
  // Undangan Admin Corpu yang belum terdaftar (tanpa pendaftaran).
  const k89 = cls('k89');
  if (k89) invite(k89);
  // Batch lalu yang terlewat: undangan, baru 1 chapter dikerjakan.
  if (k44 && !cls('k44-past')) {
    const past = JSON.parse(JSON.stringify(k44));
    past.id = 'k44-past';
    past.name = 'Batch Agustus';
    past.batch = 0;
    past.startDate = '2026-08-04';
    past.endDate = '2026-08-06';
    past.seatsTaken = 18;
    past.target = { individuals: [uidP], groups: [], positions: [] };
    past.chapters = (past.chapters || []).map((ch) => ({ ...ch, id: `${ch.id}-past` }));
    db.classes.push(past);
    const first = past.chapters[0];
    add(past, {
      assigned: true,
      autoEnrolled: true,
      enrolledAt: '2026-07-28T07:00:00',
      learningSeconds: first ? (first.minutes || 0) * 60 : 0,
      progress: { preTest: { score: 55, passed: null, at: '2026-08-04T08:30:00' }, chapters: first ? { [first.id]: { at: '2026-08-04T10:00:00' } } : {}, postTest: null, evaluation: null },
    });
  }
  return true;
}

// Contoh riwayat kursus peserta sepanjang tahun (catatan user 2026-12-08) supaya grafik
// Dashboard Pengembangan Saya punya data di banyak bulan dan status: selesai, ditolak,
// dibatalkan, serta dua kursus di 2025 untuk navigasi tahun. Memakai kursus lampau
// tersendiri yang sudah diarsipkan (tidak tampil di katalog, tetap ada di riwayat),
// supaya status kursus yang sedang berjalan tidak ikut berubah.
function seedLearnerHistoryV2(db) {
  if (db.sampleFlags?.learnerHistoryV2) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), learnerHistoryV2: true };
  const uidP = USERS.peserta.id;
  const day = 864e5;
  const shift = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * day).toISOString().slice(0, 10);
  const at = (d, h = '19:30:00') => `${d}T${h}`;
  const plan = [
    // [kelas asal, kode, judul, rumpun, nama batch, mulai, selesai, status, pre, post]
    ['k67', 'etika', 'Etika dan Budaya Kerja AKHLAK', 'Sumber Daya Manusia', 'Batch Agustus 2025', '2025-08-05', '2025-08-29', 'COMPLETED', 60, 90],
    ['k32', 'darurat', 'Tanggap Darurat Kebakaran di Terminal', 'Kepatuhan', 'Batch November 2025', '2025-11-11', '2025-11-12', 'COMPLETED', 55, 85],
    ['k20', 'bongkar', 'Dasar Administrasi Bongkar Muat', 'Operasi Terminal', 'Batch Februari', '2026-02-10', '2026-02-12', 'COMPLETED', 60, 85],
    ['k56', 'spreadsheet', 'Pengolahan Data dengan Spreadsheet', 'Teknologi Informasi dan ICT', 'Batch Maret', '2026-03-02', '2026-03-31', 'REJECTED', null, null],
    ['k44', 'komunikasi', 'Komunikasi Efektif di Tempat Kerja', 'Sumber Daya Manusia', 'Batch Maret', '2026-03-17', '2026-03-19', 'CANCELLED', null, null],
    ['k32', 'maritim', 'Pengantar Hukum Maritim', 'Hukum', 'Batch April', '2026-04-14', '2026-04-15', 'COMPLETED', 50, 80],
    ['k7', 'keluhan', 'Penanganan Keluhan Pengguna Jasa', 'Strategi dan Bisnis', 'Batch Mei', '2026-05-04', '2026-05-29', 'COMPLETED', 70, 95],
    ['k20', 'alat', 'Pengenalan Alat Bongkar Muat', 'Operasi Terminal', 'Batch Juli', '2026-07-07', '2026-07-09', 'CANCELLED', null, null],
    ['k56', 'siber', 'Keamanan Informasi untuk Pegawai', 'Teknologi Informasi dan ICT', 'Batch September', '2026-09-01', '2026-09-30', 'REJECTED', null, null],
  ];
  plan.forEach(([fromId, code, title, rumpun, name, start, end, status, pre, post]) => {
    const from = db.classes.find((k) => k.id === fromId);
    const fromCourse = from && db.courses.find((c) => c.id === from.courseId);
    const courseId = `c-h-${code}`;
    const id = `k-h-${code}`;
    if (!fromCourse || db.courses.some((c) => c.id === courseId)) return;
    const course = JSON.parse(JSON.stringify(fromCourse));
    Object.assign(course, { id: courseId, title, category: rumpun, status: 'PUBLISHED', archived: true, archivedAt: at(shift(end, 30), '09:00:00'), enrolledCount: 20, publishedAt: at(shift(start, -30), '09:00:00') });
    db.courses.push(course);
    const k = JSON.parse(JSON.stringify(from));
    Object.assign(k, { id, courseId, name, startDate: start, endDate: end, noEndDate: false, seatsTaken: 20, batch: 0, jobFamilies: [rumpun] });
    // Batch lampau: bukan undangan/target wajib, dan sudah dianggap berjalan supaya
    // pembatalan otomatis H-1 (salesClose.js) tidak mengubah status contoh ini.
    k.target = { individuals: [], groups: [], positions: [] };
    k.salesResult = { at: at(start, '00:00:00'), result: 'RUN', count: 20, min: Number(k.minParticipants) || 0 };
    k.chapters = (k.chapters || []).map((ch, i) => ({ ...ch, id: `${ch.id}-${code}`, title: `Materi ${i + 1}` }));
    db.classes.push(k);
    const done = status === 'COMPLETED';
    const chapters = {};
    if (done) {
      const span = Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / day));
      k.chapters.forEach((ch, i) => {
        chapters[ch.id] = { at: at(shift(start, Math.round((span * i) / Math.max(1, k.chapters.length)))) };
      });
    }
    const minutes = k.chapters.reduce((sum, ch) => sum + (ch.minutes || 0), 0);
    db.enrollments.push({
      id: `e-h2-${code}`,
      userId: uidP,
      courseId,
      classId: id,
      status,
      paidWith: null,
      pricePaid: 0,
      assigned: false,
      enrolledAt: at(shift(start, -7), '09:00:00'),
      completedAt: done ? at(end, '20:00:00') : null,
      learningSeconds: done ? (minutes || 8 * 60) * 60 : 0,
      progress: {
        preTest: pre != null ? { score: pre, passed: null, at: at(start, '08:30:00') } : null,
        chapters,
        postTest: post != null ? { score: post, passed: true, attempts: 1, at: at(end, '16:00:00') } : null,
        evaluation: null,
      },
      certificates: [],
      ...(status === 'REJECTED' ? { decisionNote: 'Kuota kelas sudah dipenuhi peserta prioritas.' } : {}),
    });
  });
  return true;
}

// Penggolongan asli Portaverse (catatan user 2026-11-19): kategori lama →
// rumpun jabatan, ditambah fungsi jabatan, organisasi penyelenggara, dan
// kompetensi kelas dengan nama dari database. Lihat orgData.js.
function alignTaxonomy(db) {
  let changed = false;
  const mapList = (list, dict, allowed) => {
    const out = [...new Set((list || []).map((v) => dict[v] || v).filter((v) => !allowed || allowed.includes(v)))];
    return out;
  };
  const fixCourse = (c) => {
    if (!c) return null;
    const legacy = LEGACY_CATEGORY[c.category];
    if (legacy) {
      c.category = legacy.rumpun;
      changed = true;
    }
    if (c.category && c.category !== ALL_RUMPUN && !RUMPUN_NAMES.includes(c.category)) {
      c.category = '';
      changed = true;
    }
    if (legacy && c.jobFunction === undefined) {
      c.jobFunction = legacy.fn;
      changed = true;
    }
    // Dulu fungsi pertama rumpun diisi otomatis ke kursus buatan pengguna; buang tebakan itu.
    if (c.jobFunctions === undefined && c.jobFunction && !/^c\d+$/.test(c.id || '') && c.jobFunction === functionsOf(c.category)[0]) {
      c.jobFunctions = [];
      changed = true;
    }
    if (c.organizer === undefined) {
      c.organizer = legacy?.organizer || ORGANIZERS[0];
      changed = true;
    }
    return legacy;
  };
  const fixClass = (k, course, legacy) => {
    const before = JSON.stringify([k.jobFamilies, k.jobFunctions, k.competencies]);
    k.jobFamilies = mapList(k.jobFamilies, LEGACY_JOB_FAMILY, RUMPUN_NAMES);
    k.jobFunctions = mapList(k.jobFunctions, LEGACY_JOB_FUNCTION);
    k.competencies = mapList(k.competencies, LEGACY_COMPETENCY, COMPETENCIES);
    // Hanya data lama; kelas baru mewarisi kursusnya lewat courseRumpun/courseFunctions.
    if (legacy && !k.jobFamilies.length) k.jobFamilies = [course.category];
    if (legacy && !k.jobFunctions.length) k.jobFunctions = [course.jobFunction];
    if (legacy?.competency && !k.competencies.length) k.competencies = [legacy.competency];
    if (JSON.stringify([k.jobFamilies, k.jobFunctions, k.competencies]) !== before) changed = true;
  };
  (db.courses || []).forEach((c) => {
    const legacy = fixCourse(c);
    (db.classes || []).filter((k) => k.courseId === c.id).forEach((k) => fixClass(k, c, legacy));
  });
  (db.submissions || []).forEach((s) => {
    const legacy = fixCourse(s.course);
    (s.classes || []).forEach((k) => fixClass(k, s.course, legacy));
  });
  (db.courseRequests || []).forEach((r) => {
    if (LEGACY_CATEGORY[r.category]) {
      r.category = LEGACY_CATEGORY[r.category].rumpun;
      changed = true;
    }
  });
  Object.values(db.learnerProfiles || {}).forEach((p) => {
    const next = [...new Set((p.interests || []).map((v) => LEGACY_CATEGORY[v]?.rumpun || v).filter((v) => RUMPUN_NAMES.includes(v)))];
    if (JSON.stringify(next) !== JSON.stringify(p.interests || [])) {
      p.interests = next;
      changed = true;
    }
  });
  return changed;
}

// Pengajuan contoh yang sudah dikirim dibuat sebelum atribut kelas wajib
// ditambahkan, sehingga Admin Corpu tidak bisa menyetujuinya (temuan UX
// 2026-11-18). Isi atribut yang kosong dengan nilai contoh yang wajar.
const SAMPLE_CLASS_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#0B5FA5"/><text x="40" y="200" font-family="Arial" font-size="36" fill="#fff">Portaverse Learning</text></svg>');
function fillSampleClassAttributes(db) {
  let changed = false;
  (db.submissions || [])
    .filter((s) => s.status === 'IN_REVIEW' || s.status === 'REVISION')
    .forEach((s) =>
      (s.classes || []).forEach((c) => {
        const blank = (v) => v === null || v === undefined || String(v).trim() === '';
        const set = (field, value) => {
          if (blank(c[field])) {
            c[field] = value;
            changed = true;
          }
        };
        set('specificInfo', `Kelas ${c.name || 'ini'} untuk pekerja Pelindo Group.`);
        set('specificGoal', 'Peserta mampu menerapkan materi kelas di pekerjaan sehari-hari.');
        set('category', 'idp');
        // Data lama menyimpan jenis kelas di kolom kategori; jangan ditimpa sebelum splitClassKind memindahkannya.
        set('classKind', OLD_CLASS_KINDS.includes(c.category) ? c.category : 'pelatihan');
        set('classType', 'external');
        set('difficulty', 'basic');
        set('startTime', '08:00');
        set('endTime', '16:00');
        set('minParticipants', Math.min(5, Number(c.quota) || 5));
        if (c.isPublic === null || c.isPublic === undefined || c.isPublic === '') {
          c.isPublic = true;
          changed = true;
        }
        if (c.materialMode === 'subcon') set('priceSubcon', Math.round((Number(c.price) || 0) * 0.7));
        set('paymentMethod', 'IW');
        if (!(c.images || []).length) {
          c.images = [{ id: `img-sample-${c.key || 'k'}`, name: 'sampul-kelas.svg', dataUrl: SAMPLE_CLASS_IMAGE }];
          changed = true;
        }
      }),
    );
  return changed;
}

export function buildSeed() {
  seq = 0;
  const { courses, classes } = buildCatalog();
  const db = {
    version: 3,
    trainers: buildTrainers(),
    vendors: buildVendors(),
    subcons: buildSubcons(),
    courses,
    classes,
    submissions: [...buildSubmissions(courses, classes), ...buildOtherVendorSubmissions()],
    enrollments: buildEnrollments(courses, classes),
    wallets: {
      'u-peserta': {
        personal: { label: 'Individual Wallet', balance: 1200000 },
        group: { label: 'Wallet grup — Regional 2', balance: 8500000 },
      },
    },
    topups: [],
    counters: { submission: 44, certificate: 900 },
    leaderboard: LEADERBOARD,
    curation: buildCuration(courses),
    courseRequests: buildCourseRequests(),
  };
  upgradeDb(db);
  return db;
}

// Contoh sertifikat unggahan pegawai yang menunggu persetujuan Admin (permintaan user
// 2026-12-01): data karangan prototype, dari pegawai yang sudah ada di data contoh.
const PENDING_CERTS = [
  { id: 'cr-pend1', ownerId: 'u-peserta', name: 'Dewi Anggraini', nipp: '118734', entityId: 'e0', title: 'Manajemen Risiko Operasional Pelabuhan', kind: 'Sertifikasi', issuer: 'Lembaga Sertifikasi Profesi Kepelabuhanan', issuedAt: '2026-11-14', expiresAt: '2029-11-14', number: 'LSPK/MR/2026/0412', fileName: 'sertifikat-manajemen-risiko.pdf', claimedMinutes: 960, submittedAt: '2026-11-28T09:12:00' },
  { id: 'cr-pend2', ownerId: 'p1', name: 'Andi Saputra', nipp: '115320', entityId: 'e1', title: 'Operator Crane Jembatan (Overhead Crane)', kind: 'Sertifikasi', issuer: 'BNSP', issuedAt: '2026-10-25', expiresAt: '2029-10-25', number: 'BNSP/OC/2026/1180', fileName: 'kompetensi-overhead-crane.pdf', claimedMinutes: 1440, submittedAt: '2026-11-26T14:40:00' },
  { id: 'cr-pend3', ownerId: 'x2', name: 'Siti Rahmawati', nipp: '108841', entityId: 'e4', title: 'Petugas Keselamatan Navigasi Alur Pelayaran', kind: 'Sertifikasi', issuer: 'Kementerian Perhubungan', issuedAt: '2026-11-20', expiresAt: null, number: '-', fileName: 'sertifikat-navigasi.jpg', claimedMinutes: 240, submittedAt: '2026-11-29T08:05:00' },
  { id: 'cr-pend4', ownerId: 'x6', name: 'Dedi Kurniawan', nipp: '109577', entityId: 'e21', title: 'Ahli K3 Umum (perpanjangan)', kind: 'Sertifikasi', issuer: 'Kemnaker', issuedAt: '2026-11-10', expiresAt: '2029-11-10', number: 'KEMNAKER/K3U/2026/2231', fileName: 'perpanjangan-ahli-k3.pdf', claimedMinutes: 2400, submittedAt: '2026-11-30T16:20:00' },
];
// Contoh sertifikat SAP yang berakhir Januari–November 2027 (permintaan user 2026-12-08),
// supaya grafik "Jadwal kadaluarsa · 12 bulan ke depan" di analitik sertifikat terisi.
// Data karangan prototype: [id, pemilik, nama, NIPP, entitas, sertifikat, jenis, penerbit, terbit, berakhir].
const EXPIRY_CERTS = [
  ['cr-exp1', 'x1', 'Hendra Firmawan', '110023', 'e2', 'Operator Reach Stacker', 'Uji kompetensi', 'BNSP', '2023-01-18', '2027-01-18'],
  ['cr-exp2', 'x12', 'Fajar Nugroho', '112765', 'e1', 'Operator Forklift', 'Uji kompetensi', 'BNSP', '2024-01-27', '2027-01-27'],
  ['cr-exp3', 'x3', 'Agus Salim', '106620', 'e2', 'Petugas P3K di Tempat Kerja', 'Pelatihan', 'Kemnaker', '2024-02-15', '2027-02-15'],
  ['cr-exp4', 'x13', 'Lestari Handayani', '114093', 'e0', 'Ahli K3 Umum', 'Uji kompetensi', 'Kemnaker', '2024-03-08', '2027-03-08'],
  ['cr-exp5', 'x5', 'Bayu Nugraha', '112210', 'e4', 'Basic Safety Training Maritime (BST)', 'Kehadiran', 'PT PMLI', '2022-03-19', '2027-03-19'],
  ['cr-exp6', 'x14', 'Rudi Hartono', '109284', 'e21', 'Operator Ship-to-Shore Crane', 'Uji kompetensi', 'BNSP', '2023-03-27', '2027-03-27'],
  ['cr-exp7', 'x4', 'Wulan Sari', '113902', 'e3', 'Penanganan Barang Berbahaya (IMDG Code)', 'Kelulusan kursus', 'Kemenhub', '2024-04-22', '2027-04-22'],
  ['cr-exp8', 'x15', 'Nur Aini', '116477', 'e11', 'Operator Rubber Tyred Gantry (RTG)', 'Uji kompetensi', 'BNSP', '2023-06-05', '2027-06-05'],
  ['cr-exp9', 'x2', 'Siti Rahmawati', '108841', 'e4', 'Pemadam Kebakaran Kelas D', 'Kelulusan kursus', 'Kemnaker', '2024-06-24', '2027-06-24'],
  ['cr-exp10', 'x12', 'Fajar Nugroho', '112765', 'e1', 'Signalman dan Rigger Pelabuhan', 'Uji kompetensi', 'BNSP', '2023-07-14', '2027-07-14'],
  ['cr-exp11', 'x7', 'Rina Marlina', '114418', 'e11', 'Auditor Internal SMK3', 'Uji kompetensi', 'BNSP', '2024-08-09', '2027-08-09'],
  ['cr-exp12', 'x13', 'Lestari Handayani', '114093', 'e0', 'Asesor Kompetensi', 'Uji kompetensi', 'BNSP', '2024-08-30', '2027-08-30'],
  ['cr-exp13', 'x14', 'Rudi Hartono', '109284', 'e21', 'Keselamatan Kerja di Ketinggian', 'Uji kompetensi', 'BNSP', '2023-09-16', '2027-09-16'],
  ['cr-exp14', 'x15', 'Nur Aini', '116477', 'e11', 'Pelayanan Kapal dan Pandu Pelabuhan', 'Uji kompetensi', 'Kemenhub', '2023-10-21', '2027-10-21'],
  ['cr-exp15', 'x6', 'Dedi Kurniawan', '109577', 'e21', 'Petugas Penanggulangan Tumpahan Minyak', 'Kelulusan kursus', 'Kemenhub', '2024-11-12', '2027-11-12'],
];
function seedCertExpirySamples(db) {
  if (db.sampleFlags?.certExpiryV1) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), certExpiryV1: true };
  db.certRecords = db.certRecords || [];
  EXPIRY_CERTS.filter(([id]) => !db.certRecords.some((r) => r.id === id)).forEach(([id, ownerId, name, nipp, entityId, title, kind, issuer, issuedAt, expiresAt]) =>
    db.certRecords.push({ id, number: `SERT/SAP/${issuedAt.slice(0, 4)}/${id.toUpperCase()}`, ownerId, name, nipp, entityId, title, className: '', kind, source: 'SAP', issuer, issuedAt, expiresAt, templateId: null, verification: null }),
  );
  return true;
}
function seedPendingCertSamples(db) {
  if (db.sampleFlags?.certPendingV1) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), certPendingV1: true };
  db.certRecords = db.certRecords || [];
  PENDING_CERTS.filter((c) => !db.certRecords.some((r) => r.id === c.id)).forEach((c) =>
    db.certRecords.unshift({ ...c, className: '', source: 'EKSTERNAL', templateId: null, verification: 'PENDING', learningMinutes: null, learningHours: null }),
  );
  return true;
}
