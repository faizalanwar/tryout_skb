import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  XCircle,
} from 'lucide-react';
import { QuestionView } from '../components/QuestionView';
import { CATEGORY_LIST, CATEGORY_SHORT, getPassingTrack } from '../config/regulation';
import {
  getAllBookmarkIds,
  getExamResultById,
  toggleBookmark,
} from '../db/repositories';
import { getQuestionsByIds } from '../services/bankLoader';
import { exportResultPdf } from '../services/pdfExport';
import { formatDurationLabel } from '../services/timer';
import {
  Category,
  CompetencyBreakdown,
  ExamResult,
  ImmutableResultItem,
  Question,
} from '../types';

interface ExamResultPageProps {
  resultId: string;
  onBack: () => void;
}

export const ExamResultPage: React.FC<ExamResultPageProps> = ({ resultId, onBack }) => {
  const [result, setResult] = useState<ExamResult | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [tab, setTab] = useState<'summary' | 'review'>('summary');
  const [reviewFilter, setReviewFilter] = useState<'ALL' | 'CORRECT' | 'WRONG' | 'UNANSWERED' | Category>('ALL');
  const [exportMsg, setExportMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setNotFound(false);
    setLoadError(null);
    (async () => {
      try {
        const r = await getExamResultById(resultId);
        if (!mounted) return;
        if (!r) {
          setResult(null);
          setNotFound(true);
          return;
        }
        setResult(r);
        const items = JSON.parse(r.items_snapshot_json) as ImmutableResultItem[];
        const [qs, bms] = await Promise.all([
          getQuestionsByIds(items.map((it) => it.question_id)),
          getAllBookmarkIds(),
        ]);
        if (!mounted) return;
        setQuestions(qs);
        setBookmarks(bms);
      } catch (e) {
        if (mounted) {
          setLoadError(e instanceof Error ? e.message : String(e));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [resultId]);

  if (loading) {
    return <div className="p-6 text-sm text-muted">Memuat laporan hasil...</div>;
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">
          Gagal memuat laporan hasil: {loadError}
        </div>
      </div>
    );
  }

  if (notFound || !result) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
        <div className="rounded-xl border border-border bg-surface p-6 text-sm text-muted">
          Data hasil ujian tidak ditemukan.
        </div>
      </div>
    );
  }

  const track = getPassingTrack(result.track_id);
  const breakdowns = JSON.parse(result.breakdown_json) as CompetencyBreakdown[];
  const items = JSON.parse(result.items_snapshot_json) as ImmutableResultItem[];
  const qMap = new Map<string, Question>();
  for (const q of questions) qMap.set(q.id, q);

  const isTryout = result.mode === 'tryout';
  const maxByCat: Record<string, number> = {};
  let catScores: Record<string, number> = {};
  try {
    catScores = JSON.parse(result.category_scores_json) as Record<string, number>;
  } catch {
    catScores = {};
  }
  for (const it of items) {
    maxByCat[it.category] = (maxByCat[it.category] ?? 0) + (it.max_score || 5);
  }
  const totalMaxScore = isTryout
    ? 500
    : Object.values(maxByCat).reduce((s, v) => s + v, 0);

  const weakComps = [...breakdowns].sort((a, b) => a.accuracy - b.accuracy).slice(0, 3);

  const filteredItems = items.filter((it) => {
    if (reviewFilter === 'ALL') return true;
    if (reviewFilter === 'CORRECT') return it.is_correct;
    if (reviewFilter === 'WRONG') return it.selected_option !== null && !it.is_correct;
    if (reviewFilter === 'UNANSWERED') return it.selected_option === null;
    return it.category === reviewFilter;
  });

  const handleBookmark = async (q: Question) => {
    const saved = await toggleBookmark(q);
    const next = new Set(bookmarks);
    if (saved) next.add(q.id);
    else next.delete(q.id);
    setBookmarks(next);
  };

  const handleExportPdf = async () => {
    try {
      const loc = await exportResultPdf(result);
      setExportMsg(`PDF berhasil disimpan: ${loc}`);
    } catch (e) {
      setExportMsg('Gagal membuat PDF: ' + String(e));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </button>
        <button
          type="button"
          onClick={() => void handleExportPdf()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-warm-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export PDF
        </button>
      </div>

      {exportMsg && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs text-teal-900">
          {exportMsg}
        </div>
      )}

      {/* Header Summary Card */}
      <div className="rounded-xl border border-border bg-surface p-5 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-xs text-muted">
              {new Date(result.completed_at).toLocaleString('id-ID')} · Jalur: {track.label} · Regulasi v{result.regulation_version}
            </div>
            <h1 className="mt-1 text-xl font-semibold text-ink">{result.title}</h1>
            <div className="mt-1 text-xs text-muted">
              Waktu pengerjaan: {formatDurationLabel(result.duration_used_seconds)} · Benar {result.correct_count} · Salah {result.wrong_count} · Kosong {result.unanswered_count}
            </div>
          </div>
          {isTryout ? (
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold shrink-0 ${
                result.passed_overall
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {result.passed_overall ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              {result.passed_overall ? 'Memenuhi Target' : 'Belum Memenuhi Target'}
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 shrink-0">
              Latihan / Remedial
            </div>
          )}
        </div>

        {/* Scores Grid */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl bg-md-primary-container p-3.5 col-span-2 sm:col-span-2">
            <div className="text-[11px] font-medium text-md-on-primary-container">Total Skor</div>
            <div className="mt-0.5 text-2xl font-bold text-md-on-primary-container">{result.total_score}</div>
            <div className="text-[11px] text-md-on-primary-container/80">
              maks {totalMaxScore} · akurasi {result.accuracy_pct}%
            </div>
          </div>
          <div className="rounded-2xl border border-md-outline-variant/60 bg-md-surface-container-low p-3 col-span-2 sm:col-span-2">
            <div className="text-[11px] font-medium text-md-on-surface-variant">Akurasi</div>
            <div className="mt-0.5 text-xl font-bold text-md-on-surface">{result.accuracy_pct}%</div>
            <div className="text-[11px] text-md-on-surface-variant">{result.correct_count}/{items.length} benar</div>
          </div>
          {CATEGORY_LIST.map((cat) => (
            <div key={cat} className="rounded-2xl border border-md-outline-variant/60 bg-md-surface-container-low p-3">
              <div className="text-[11px] font-medium text-md-on-surface-variant truncate">{CATEGORY_SHORT[cat]}</div>
              <div className="mt-0.5 text-lg font-bold text-md-on-surface">{catScores[cat] ?? 0}</div>
              <div className="text-[11px] text-md-on-surface-variant">maks {maxByCat[cat] ?? 0}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto thin-scroll border-b border-md-outline-variant/70" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'summary'}
          onClick={() => setTab('summary')}
          className={`shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
            tab === 'summary'
              ? 'border-md-primary text-md-primary'
              : 'border-transparent text-md-on-surface-variant hover:text-md-on-surface'
          }`}
        >
          Analisis Kompetensi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'review'}
          onClick={() => setTab('review')}
          className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
            tab === 'review'
              ? 'border-md-primary text-md-primary'
              : 'border-transparent text-md-on-surface-variant hover:text-md-on-surface'
          }`}
        >
          <Eye className="h-4 w-4" />
          Review Soal ({items.length})
        </button>
      </div>

      {tab === 'summary' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-surface p-5 shadow-soft lg:col-span-2">
            <h2 className="text-sm font-semibold text-ink mb-3">Rincian per Kompetensi</h2>
            <div className="space-y-3">
              {breakdowns.map((b) => (
                <div key={`${b.category}-${b.competency}`}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-ink">
                      <span className="text-teal-700 font-semibold">{b.category}</span> · {b.competency}
                    </span>
                    <span className="text-muted">
                      {b.score}/{b.maxScore} ({b.accuracy}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-warm-100">
                    <div
                      className={`h-full rounded-full ${
                        b.accuracy >= 70
                          ? 'bg-emerald-600'
                          : b.accuracy >= 50
                            ? 'bg-teal-600'
                            : 'bg-amber-500'
                      }`}
                      style={{ width: `${b.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-5 shadow-soft space-y-3">
            <h2 className="text-sm font-semibold text-ink">Rekomendasi Belajar</h2>
            <p className="text-xs text-muted leading-relaxed">
              Berdasarkan hasil sesi ini, prioritaskan penguatan pada kompetensi berikut:
            </p>
            <div className="space-y-2">
              {weakComps.map((w) => (
                <div
                  key={`${w.category}-${w.competency}`}
                  className="rounded-lg border border-amber-200 bg-amber-50/70 p-3"
                >
                  <div className="text-xs font-semibold text-ink">
                    {w.category} · {w.competency}
                  </div>
                  <div className="text-[11px] text-amber-900 mt-0.5">
                    Skor {w.score}/{w.maxScore} ({w.accuracy}%) · Salah/kurang optimal: {w.wrong + w.unanswered}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['ALL', `Semua (${items.length})`],
                ['CORRECT', `Benar (${result.correct_count})`],
                ['WRONG', `Salah (${result.wrong_count})`],
                ['UNANSWERED', `Kosong (${result.unanswered_count})`],
                ...CATEGORY_LIST.map((cat) => [cat, CATEGORY_SHORT[cat]] as const),
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setReviewFilter(val)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  reviewFilter === val
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-border bg-white text-muted hover:text-ink'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface p-6 text-center text-sm text-muted">
              Tidak ada soal pada filter ini.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((it) => {
                const q = qMap.get(it.question_id);
                if (!q) {
                  return (
                    <div
                      key={it.question_id}
                      className="rounded-xl border border-border bg-surface p-4 text-xs text-muted"
                    >
                      Soal #{it.number} ({it.question_id}) — Jawaban Anda: {it.selected_option ?? 'Kosong'} · Kunci: {it.correct_answer} · Skor: {it.score_awarded}/{it.max_score}
                    </div>
                  );
                }
                const snapshotQ: Question =
                  q.correct_answer !== it.correct_answer
                    ? { ...q, correct_answer: it.correct_answer as Question['correct_answer'] }
                    : q;
                return (
                  <div
                    key={it.question_id}
                    className="rounded-xl border border-border bg-surface p-4 sm:p-6 shadow-soft space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
                      <span>Snapshot saat ujian: Kunci {it.correct_answer}</span>
                      <span className="font-semibold text-ink">
                        Skor tercatat: {it.score_awarded}/{it.max_score}
                      </span>
                    </div>
                    <QuestionView
                      question={snapshotQ}
                      displayNumber={it.number}
                      selectedOption={it.selected_option}
                      bookmarked={bookmarks.has(q.id)}
                      onToggleBookmark={() => void handleBookmark(q)}
                      revealAnswer={true}
                      showExplanation={true}
                      readOnly={true}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
