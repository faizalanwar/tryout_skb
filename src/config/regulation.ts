import { Category } from '../types';

export interface CategoryRule {
  code: Category;
  shortLabel: string;
  label: string;
  questionCount: number;
  maxScore: number;
  correctScore: number;
  wrongScore: number;
  unansweredScore: number;
  badgeClass: string;
  dotClass: string;
}

export interface PassingTrack {
  id: 'umum' | 'target_350' | 'target_400' | 'target_450';
  label: string;
  description: string;
  durationMinutes: number;
  totalMin: number | null;
}

export interface RegulationConfig {
  version: string;
  regulationName: string;
  sourceUrl: string;
  enactedDate: string;
  targetAgency: string;
  targetRole: string;
  targetLocation: string;
  examSchedule: string;
  finalWeighting: string;
  verificationStatus: 'primary_pdf' | 'secondary_public_sources';
  verificationNote: string;
  totalQuestions: number;
  totalMaxScore: number;
  defaultDurationMinutes: number;
  correctScore: number;
  wrongScore: number;
  categories: Record<Category, CategoryRule>;
  tracks: PassingTrack[];
}

export const CATEGORY_LIST: Category[] = [
  'IT Enterprise',
  'Manajemen Layanan TI',
  'Pengelolaan Data',
  'Manajemen Risiko TI',
  'Infrastruktur TI',
  'Sistem Informasi dan Multimedia',
];

export const CATEGORY_SHORT: Record<Category, string> = {
  'IT Enterprise': 'IT Ent.',
  'Manajemen Layanan TI': 'Layanan TI',
  'Pengelolaan Data': 'Data',
  'Manajemen Risiko TI': 'Risiko TI',
  'Infrastruktur TI': 'Infra TI',
  'Sistem Informasi dan Multimedia': 'SI & Multi.',
};

export const CATEGORY_BADGE: Record<Category, { badge: string; dot: string }> = {
  'IT Enterprise': {
    badge: 'bg-teal-50 text-teal-800 border-teal-200',
    dot: 'bg-teal-700',
  },
  'Manajemen Layanan TI': {
    badge: 'bg-sky-50 text-sky-900 border-sky-200',
    dot: 'bg-sky-600',
  },
  'Pengelolaan Data': {
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  'Manajemen Risiko TI': {
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    dot: 'bg-amber-600',
  },
  'Infrastruktur TI': {
    badge: 'bg-slate-100 text-slate-800 border-slate-200',
    dot: 'bg-slate-600',
  },
  'Sistem Informasi dan Multimedia': {
    badge: 'bg-rose-50 text-rose-800 border-rose-200',
    dot: 'bg-rose-600',
  },
};

export const ACTIVE_REGULATION: RegulationConfig = {
  version: '2026.1',
  regulationName: 'Surat MenPANRB B/5457/M.SM.01.00/2024 (No. 404) & KepmenPANRB No. 674/2026',
  sourceUrl: 'https://jdih.menpan.go.id/',
  enactedDate: '2026-12-03',
  targetAgency: 'Umum / Instansi Pemerintah',
  targetRole: 'Pranata Komputer Ahli Pertama (UMUM)',
  targetLocation:
    'Bidang Tata Kelola SPBE dan Transformasi Digital',
  examSchedule: 'SKB CAT BKN: 30 Maret – 6 April 2027 (Surat 7758/B-KS.04.01/SD/K/2026)',
  finalWeighting: '40% SKD + 60% SKB (mengacu ketentuan instansi)',
  verificationStatus: 'secondary_public_sources',
  verificationNote:
    'Kisi-kisi 6 domain mengacu Surat MenPANRB B/5457/M.SM.01.00/2024 Lampiran No. 404. Pembaruan regulasi per Des 2026: UU 28/2026 (SDI, ganti Perpres 39/2019), PermenPANRB 8/2026 (Evaluasi Pemdi, ganti PermenPANRB 59/2020), PermenPANRB 1/2023 (JF), UU 27/2022 (PDP), dan Perpres 95/2018 (SPBE).',
  totalQuestions: 100,
  totalMaxScore: 500,
  defaultDurationMinutes: 90,
  correctScore: 5,
  wrongScore: 0,
  categories: {
    'IT Enterprise': {
      code: 'IT Enterprise',
      shortLabel: 'IT Ent.',
      label: 'IT Enterprise',
      questionCount: 22,
      maxScore: 110,
      correctScore: 5,
      wrongScore: 0,
      unansweredScore: 0,
      badgeClass: CATEGORY_BADGE['IT Enterprise'].badge,
      dotClass: CATEGORY_BADGE['IT Enterprise'].dot,
    },
    'Manajemen Layanan TI': {
      code: 'Manajemen Layanan TI',
      shortLabel: 'Layanan TI',
      label: 'Manajemen Layanan TI',
      questionCount: 16,
      maxScore: 80,
      correctScore: 5,
      wrongScore: 0,
      unansweredScore: 0,
      badgeClass: CATEGORY_BADGE['Manajemen Layanan TI'].badge,
      dotClass: CATEGORY_BADGE['Manajemen Layanan TI'].dot,
    },
    'Pengelolaan Data': {
      code: 'Pengelolaan Data',
      shortLabel: 'Data',
      label: 'Pengelolaan Data',
      questionCount: 18,
      maxScore: 90,
      correctScore: 5,
      wrongScore: 0,
      unansweredScore: 0,
      badgeClass: CATEGORY_BADGE['Pengelolaan Data'].badge,
      dotClass: CATEGORY_BADGE['Pengelolaan Data'].dot,
    },
    'Manajemen Risiko TI': {
      code: 'Manajemen Risiko TI',
      shortLabel: 'Risiko TI',
      label: 'Manajemen Risiko TI',
      questionCount: 16,
      maxScore: 80,
      correctScore: 5,
      wrongScore: 0,
      unansweredScore: 0,
      badgeClass: CATEGORY_BADGE['Manajemen Risiko TI'].badge,
      dotClass: CATEGORY_BADGE['Manajemen Risiko TI'].dot,
    },
    'Infrastruktur TI': {
      code: 'Infrastruktur TI',
      shortLabel: 'Infra TI',
      label: 'Infrastruktur TI',
      questionCount: 14,
      maxScore: 70,
      correctScore: 5,
      wrongScore: 0,
      unansweredScore: 0,
      badgeClass: CATEGORY_BADGE['Infrastruktur TI'].badge,
      dotClass: CATEGORY_BADGE['Infrastruktur TI'].dot,
    },
    'Sistem Informasi dan Multimedia': {
      code: 'Sistem Informasi dan Multimedia',
      shortLabel: 'SI & Multi.',
      label: 'Sistem Informasi dan Multimedia',
      questionCount: 14,
      maxScore: 70,
      correctScore: 5,
      wrongScore: 0,
      unansweredScore: 0,
      badgeClass: CATEGORY_BADGE['Sistem Informasi dan Multimedia'].badge,
      dotClass: CATEGORY_BADGE['Sistem Informasi dan Multimedia'].dot,
    },
  },
  tracks: [
    {
      id: 'umum',
      label: 'Standar CAT (Ranking 60% SKB)',
      description: 'Tanpa PG mutlak; nilai akhir 40% SKD + 60% SKB · 90 menit',
      durationMinutes: 90,
      totalMin: 350,
    },
    {
      id: 'target_350',
      label: 'Target Kompetitif (≥ 350)',
      description: 'Target 70% benar (70/100 soal) · 90 menit',
      durationMinutes: 90,
      totalMin: 350,
    },
    {
      id: 'target_400',
      label: 'Target Tinggi (≥ 400)',
      description: 'Target 80% benar (80/100 soal) · 90 menit',
      durationMinutes: 90,
      totalMin: 400,
    },
    {
      id: 'target_450',
      label: 'Target Unggul (≥ 450)',
      description: 'Target 90% benar (90/100 soal) · 90 menit',
      durationMinutes: 90,
      totalMin: 450,
    },
  ],
};

export function getPassingTrack(trackId?: string): PassingTrack {
  return (
    ACTIVE_REGULATION.tracks.find((t) => t.id === trackId) ||
    ACTIVE_REGULATION.tracks[0]
  );
}

export const COMPETENCY_TAXONOMY: Record<Category, { name: string; subcompetencies: string[] }[]> = {
  'IT Enterprise': [
    {
      name: 'IT Enterprise',
      subcompetencies: [
        'Enterprise Architecture (TOGAF/Zachman)',
        'Evaluasi Pemerintah Digital (PermenPANRB 8/2026)',
        'Tata Kelola & Transformasi Digital Instansi',
        'Perencanaan Strategis & Investasi TI',
        'Tata Kelola SPBE (Perpres 95/2018)',
        'Tata Kelola TI (COBIT 2019)',
      ],
    },
  ],
  'Manajemen Layanan TI': [
    {
      name: 'Manajemen Layanan TI',
      subcompetencies: [
        'Kerangka Kerja ITIL v4',
        'Operasi Layanan & Praktik ITSM',
        'Pengukuran & Peningkatan Berkelanjutan',
        'SLA, Katalog Layanan & CMDB',
      ],
    },
  ],
  'Pengelolaan Data': [
    {
      name: 'Pengelolaan Data',
      subcompetencies: [
        'Data Warehouse, ETL & Big Data',
        'Pelindungan Data Pribadi (UU 27/2022)',
        'Pemodelan Data & Normalisasi',
        'SQL, Transaksi ACID & Optimasi',
        'Satu Data Indonesia (UU 28/2026)',
      ],
    },
  ],
  'Manajemen Risiko TI': [
    {
      name: 'Manajemen Risiko TI',
      subcompetencies: [
        'BCP, DRP & Respons Insiden (CSIRT)',
        'Keamanan Informasi & ISO 27001',
        'Manajemen Risiko TI (ISO 31000 & SPBE)',
      ],
    },
  ],
  'Infrastruktur TI': [
    {
      name: 'Infrastruktur TI',
      subcompetencies: [
        'Jaringan Komputer & Subnetting',
        'Keamanan Jaringan & High Availability',
        'Virtualisasi, Cloud & Storage',
      ],
    },
  ],
  'Sistem Informasi dan Multimedia': [
    {
      name: 'Sistem Informasi dan Multimedia',
      subcompetencies: [
        'API, Arsitektur Web & Keamanan Aplikasi',
        'Multimedia, Grafis & SIG',
        'Pengembangan Sistem Informasi & SDLC',
      ],
    },
  ],
};
