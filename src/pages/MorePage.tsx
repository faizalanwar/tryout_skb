import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  ChevronRight,
  Clock,
  Database,
  Layers,
  Monitor,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  Target,
} from 'lucide-react';
import { NavRoute } from '../components/Layout';
import { getThemeMode, resolveIsDark, setThemeMode, subscribeTheme } from '../services/theme';

interface MorePageProps {
  onNavigate: (route: NavRoute) => void;
}

const ITEMS: {
  id: NavRoute;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'history', label: 'Riwayat', desc: 'Hasil tryout & review pembahasan', icon: Clock },
  { id: 'analytics', label: 'Analisis', desc: 'Grafik skor & akurasi per kompetensi', icon: BarChart3 },
  { id: 'flashcards', label: 'Flashcard', desc: 'Kisi-kisi cepat 6 domain Pranata Komputer', icon: Layers },
  { id: 'bank', label: 'Bank Soal', desc: 'Filter 300 soal & lihat kunci langsung', icon: Database },
  { id: 'goals', label: 'Target Harian', desc: 'Atur target soal, durasi, & flashcard', icon: Target },
  { id: 'lan', label: 'Buka di Browser (CBT)', desc: 'Start server HP untuk ujian langsung di laptop', icon: Monitor },
  { id: 'settings', label: 'Pengaturan', desc: 'Backup, restore, & info regulasi', icon: Settings },
];

export const MorePage: React.FC<MorePageProps> = ({ onNavigate }) => {
  const [isDark, setIsDark] = useState(() => resolveIsDark(getThemeMode()));

  useEffect(() => subscribeTheme((_m, d) => setIsDark(d)), []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-md-on-surface leading-tight">
          Lainnya
        </h1>
        <p className="mt-1 text-sm text-md-on-surface-variant">
          Menu tambahan belajar dan pengaturan aplikasi.
        </p>
      </div>

      <div className="rounded-2xl border border-md-outline-variant/70 bg-md-surface-container-lowest shadow-soft divide-y divide-md-outline-variant/50 overflow-hidden">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                window.scrollTo(0, 0);
                onNavigate(item.id);
              }}
              className="md-state flex w-full items-center gap-3.5 px-4 py-3.5 text-left"
            >
              <Icon className="h-5 w-5 shrink-0 text-md-primary" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-md-on-surface">{item.label}</div>
                <div className="text-xs text-md-on-surface-variant">{item.desc}</div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-md-on-surface-variant" />
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setThemeMode(isDark ? 'light' : 'dark')}
          className="md-state flex w-full items-center gap-3.5 px-4 py-3.5 text-left"
        >
          {isDark ? (
            <Sun className="h-5 w-5 shrink-0 text-md-primary" />
          ) : (
            <Moon className="h-5 w-5 shrink-0 text-md-primary" />
          )}
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-md-on-surface">Mode Gelap</div>
            <div className="text-xs text-md-on-surface-variant">
              {isDark ? 'Aktif — ketuk untuk mode terang' : 'Nonaktif — ketuk untuk mode gelap'}
            </div>
          </div>
          <span
            className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
              isDark ? 'bg-md-primary justify-end' : 'bg-md-outline-variant justify-start'
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-md-surface-container-lowest shadow-soft" />
          </span>
        </button>
      </div>

      <div className="flex items-center justify-center gap-1.5 pt-2 text-xs text-md-on-surface-variant">
        <ShieldCheck className="h-4 w-4 text-md-primary shrink-0" />
        <span>100% Lokal &amp; Offline</span>
      </div>
    </div>
  );
};
