import React from 'react';
import { Bookmark, BookmarkCheck, CheckCircle2, Flag, Lightbulb, XCircle } from 'lucide-react';
import { CATEGORY_BADGE, CATEGORY_SHORT } from '../config/regulation';
import { Category, Question } from '../types';
import { ContentRenderer } from './ContentRenderer';

interface QuestionViewProps {
  question: Question;
  displayNumber?: number;
  selectedOption: string | null;
  onSelectOption?: (optId: 'A' | 'B' | 'C' | 'D' | 'E') => void;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  isDoubtful?: boolean;
  onToggleDoubtful?: () => void;
  /** True only in Learn Mode (after answer) or Exam Review — NEVER during active tryout */
  revealAnswer: boolean;
  showExplanation: boolean;
  readOnly?: boolean;
  compactHeader?: boolean;
  betweenOptionsAndExplanation?: React.ReactNode;
}

export const QuestionView: React.FC<QuestionViewProps> = ({
  question,
  displayNumber,
  selectedOption,
  onSelectOption,
  bookmarked,
  onToggleBookmark,
  isDoubtful = false,
  onToggleDoubtful,
  revealAnswer,
  showExplanation,
  readOnly = false,
  compactHeader = false,
  betweenOptionsAndExplanation,
}) => {
  const isImageOptions = question.options.every((o) =>
    o.content.some((b) => b.type === 'image')
  );

  const catStyle = CATEGORY_BADGE[question.category as Category]?.badge ?? 'bg-teal-50 text-teal-800 border-teal-200';
  const catShort = CATEGORY_SHORT[question.category as Category] ?? question.category;

  return (
    <div className="space-y-4">
      {/* Header Metadata */}
      <div className="flex items-start justify-between gap-2 border-b border-md-outline-variant/70 pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {displayNumber !== undefined && (
              <span className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-full bg-md-primary px-2.5 text-xs font-semibold text-md-on-primary">
                {displayNumber}
              </span>
            )}
            <span
              className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-semibold ${catStyle}`}
            >
              {catShort}
            </span>
            <span className="text-xs font-medium text-md-on-surface-variant break-words">
              {question.subcompetency || question.competency}
            </span>
          </div>
          {!compactHeader && (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-md-on-surface-variant">
              <span className="font-mono">{question.id}</span>
              <span>
                Tingkat:{' '}
                {question.difficulty === 'easy'
                  ? 'Mudah'
                  : question.difficulty === 'hard'
                    ? 'Sulit (HOTS)'
                    : 'Sedang'}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleDoubtful && (
            <button
              type="button"
              onClick={onToggleDoubtful}
              className={`md-state inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-medium ${
                isDoubtful
                  ? 'border-amber-400 bg-amber-100 text-amber-950'
                  : 'border-md-outline-variant bg-md-surface-container-lowest text-md-on-surface-variant hover:bg-md-surface-container'
              }`}
              aria-pressed={isDoubtful}
              aria-label="Tandai ragu-ragu"
            >
              <Flag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ragu</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleBookmark}
            className={`md-state inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-medium ${
              bookmarked
                ? 'border-md-primary bg-md-primary-container text-md-on-primary-container'
                : 'border-md-outline-variant bg-md-surface-container-lowest text-md-on-surface-variant hover:bg-md-surface-container'
            }`}
            aria-label={bookmarked ? 'Hapus bookmark' : 'Simpan ke bookmark'}
            aria-pressed={bookmarked}
          >
            {bookmarked ? (
              <BookmarkCheck className="h-3.5 w-3.5" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{bookmarked ? 'Tersimpan' : 'Tandai'}</span>
          </button>
        </div>
      </div>

      {/* Question Body */}
      <div className="pt-0.5">
        <ContentRenderer blocks={question.question.content} />
      </div>

      {/* Options */}
      <div
        role={isImageOptions ? 'radiogroup' : undefined}
        className={
          isImageOptions
            ? 'grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5'
            : 'space-y-2.5'
        }
      >
        {question.options.map((opt) => {
          const isSelected = selectedOption === opt.id;
          const isCorrectOpt = opt.id === question.correct_answer;

          let containerClass =
            'border-md-outline-variant bg-md-surface-container-lowest hover:border-md-primary/60 hover:bg-md-surface-container-low text-md-on-surface';
          let badgeClass = 'border-md-outline-variant bg-md-surface-container-low text-md-on-surface';

          if (revealAnswer) {
            if (isCorrectOpt) {
              containerClass = 'border-emerald-600 bg-emerald-50/80 text-emerald-950';
              badgeClass = 'border-emerald-700 bg-emerald-700 text-white';
            } else if (isSelected && !isCorrectOpt) {
              containerClass = 'border-md-error bg-md-error-container/60 text-md-on-error-container';
              badgeClass = 'border-md-error bg-md-error text-md-on-error';
            } else {
              containerClass = 'border-md-outline-variant/60 bg-md-surface-container-lowest/80 text-md-on-surface-variant';
            }
          } else if (isSelected) {
            containerClass = 'border-md-primary bg-md-primary-container/70 text-md-on-primary-container ring-1 ring-md-primary';
            badgeClass = 'border-md-primary bg-md-primary text-md-on-primary';
          }

          const optionInner = (
            <>
              <div
                className={`flex shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                  isImageOptions ? 'h-6 w-6' : 'mt-0.5 h-7 w-7'
                } ${badgeClass}`}
              >
                {opt.id}
              </div>
              <div className={isImageOptions ? 'flex-1 w-full flex justify-center' : 'min-w-0 flex-1 break-words'}>
                <ContentRenderer blocks={opt.content} compact />
              </div>

              {revealAnswer && (
                <div
                  className={`flex shrink-0 items-center gap-1.5 ${
                    isImageOptions ? 'w-full justify-center pt-0.5' : 'ml-auto self-center'
                  }`}
                >
                  {isCorrectOpt && <CheckCircle2 className="h-4 w-4 text-emerald-700" />}
                  {isSelected && !isCorrectOpt && (
                    <XCircle className="h-4 w-4 text-md-error" />
                  )}
                </div>
              )}
            </>
          );

          if (isImageOptions) {
            return (
              <div
                key={opt.id}
                role="radio"
                aria-checked={isSelected}
                aria-disabled={readOnly}
                tabIndex={readOnly ? -1 : 0}
                onClick={() => {
                  if (!readOnly) onSelectOption?.(opt.id);
                }}
                onKeyDown={(e) => {
                  if (readOnly) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectOption?.(opt.id);
                  }
                }}
                className={`md-state group flex w-full flex-col items-center gap-2 rounded-2xl border p-2.5 text-left focus:outline-none focus:ring-2 focus:ring-md-primary ${containerClass} ${
                  readOnly ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                {optionInner}
              </div>
            );
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={readOnly}
              onClick={() => onSelectOption?.(opt.id)}
              className={`md-state group flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left min-h-[52px] ${containerClass} ${
                readOnly ? 'cursor-default' : 'cursor-pointer'
              }`}
            >
              {optionInner}
            </button>
          );
        })}
      </div>

      {betweenOptionsAndExplanation}

      {/* Explanation Panel — NEVER shown during active tryout */}
      {showExplanation && revealAnswer && (
        <div className="rounded-2xl border border-md-outline-variant bg-md-surface-container-low p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-md-outline-variant/70 pb-2.5">
            <span className="text-sm font-semibold text-md-on-surface">
              Pembahasan Lengkap
            </span>
            <span className="rounded-full bg-md-primary px-3 py-0.5 text-xs font-semibold text-md-on-primary">
              Kunci: Opsi {question.correct_answer} (+5)
            </span>
          </div>

          <ContentRenderer blocks={question.explanation.content} />

          {question.explanation.key_concept && (
            <div className="rounded-xl border border-md-outline-variant/70 bg-md-surface-container-lowest px-3.5 py-2.5 text-xs text-md-on-surface">
              <span className="font-semibold text-md-primary">Konsep inti: </span>
              {question.explanation.key_concept}
            </div>
          )}

          {question.explanation.tip && (
            <div className="flex items-start gap-2 rounded-xl bg-md-tertiary-container/70 px-3.5 py-2.5 text-xs leading-relaxed text-md-on-tertiary-container">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-md-tertiary" />
              <div>
                <span className="font-semibold">Tips cepat: </span>
                {question.explanation.tip}
              </div>
            </div>
          )}

          <div className="text-[11px] text-md-on-surface-variant break-words">
            Dasar indikator: {question.indicator} · {question.reference_note}
          </div>
        </div>
      )}
    </div>
  );
};
