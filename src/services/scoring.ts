import { ACTIVE_REGULATION, getPassingTrack } from '../config/regulation';
import {
  Category,
  CompetencyBreakdown,
  ExamAnswer,
  ExamResult,
  ImmutableResultItem,
  Question,
  QuestionAttempt,
} from '../types';

export interface ScoreComputation {
  result: ExamResult;
  attempts: Omit<QuestionAttempt, 'id'>[];
  breakdowns: CompetencyBreakdown[];
}

export function calculateExamResult(params: {
  sessionId: string;
  mode: 'tryout' | 'custom_practice' | 'remedial';
  packageId: string;
  title: string;
  trackId: string;
  questions: Question[];
  answersMap: Map<string, ExamAnswer>;
  startedAt: number;
  endedAt: number;
}): ScoreComputation {
  const { sessionId, mode, packageId, title, trackId, questions, answersMap, startedAt, endedAt } = params;
  const track = getPassingTrack(trackId);
  const reg = ACTIVE_REGULATION;

  const categoryScores: Record<string, number> = {};
  let totalScore = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const compMap = new Map<string, CompetencyBreakdown>();
  const items: ImmutableResultItem[] = [];
  const attempts: Omit<QuestionAttempt, 'id'>[] = [];

  questions.forEach((q, idx) => {
    const ans = answersMap.get(q.id);
    const sel = ans?.selected_option ?? null;
    const tSpent = ans?.time_spent_seconds ?? 0;

    let awarded = 0;
    let isCorrect = false;
    const maxScore = reg.correctScore;

    if (!sel) {
      unansweredCount++;
    } else {
      isCorrect = sel === q.correct_answer;
      awarded = isCorrect ? reg.correctScore : reg.wrongScore;
      categoryScores[q.category] = (categoryScores[q.category] ?? 0) + awarded;
      totalScore += awarded;
      if (isCorrect) correctCount++;
      else wrongCount++;
    }

    const key = `${q.category}::${q.subcompetency}`;
    const bd = compMap.get(key) ?? {
      category: q.category as Category,
      competency: q.subcompetency,
      total: 0,
      answered: 0,
      correct: 0,
      wrong: 0,
      unanswered: 0,
      score: 0,
      maxScore: 0,
      accuracy: 0,
    };
    bd.total++;
    bd.maxScore += maxScore;
    bd.score += awarded;
    if (!sel) bd.unanswered++;
    else {
      bd.answered++;
      if (isCorrect) bd.correct++;
      else bd.wrong++;
    }
    compMap.set(key, bd);

    items.push({
      question_id: q.id,
      number: idx + 1,
      category: q.category,
      competency: q.competency,
      subcompetency: q.subcompetency,
      selected_option: sel,
      correct_answer: q.correct_answer,
      is_correct: isCorrect,
      score_awarded: awarded,
      max_score: maxScore,
      time_spent_seconds: tSpent,
      package_id: q.package_id,
    });

    if (sel) {
      attempts.push({
        question_id: q.id,
        source_mode: mode === 'remedial' ? 'remedial' : mode === 'custom_practice' ? 'practice' : 'tryout',
        session_id: sessionId,
        category: q.category,
        competency: q.competency,
        subcompetency: q.subcompetency,
        selected_option: sel,
        correct_answer: q.correct_answer,
        is_correct: isCorrect ? 1 : 0,
        score_awarded: awarded,
        max_score: maxScore,
        time_spent_seconds: tSpent,
        attempted_at: endedAt,
      });
    }
  });

  const breakdowns = Array.from(compMap.values()).map((b) => ({
    ...b,
    accuracy: b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0,
  }));

  const accuracyPct = questions.length > 0 ? Math.round((correctCount / questions.length) * 1000) / 10 : 0;
  const durationUsed = Math.max(1, Math.round((endedAt - startedAt) / 1000));

  const passedTotal = track.totalMin === null ? true : totalScore >= track.totalMin;
  const passedOverall = mode === 'tryout' ? passedTotal : true;

  const result: ExamResult = {
    id: `RES-${sessionId}`,
    session_id: sessionId,
    mode,
    package_id: packageId,
    title,
    regulation_version: reg.version,
    track_id: track.id,
    category_scores_json: JSON.stringify(categoryScores),
    total_score: totalScore,
    correct_count: correctCount,
    wrong_count: wrongCount,
    unanswered_count: unansweredCount,
    accuracy_pct: accuracyPct,
    duration_used_seconds: durationUsed,
    passed_overall: passedOverall ? 1 : 0,
    passed_total: passedTotal ? 1 : 0,
    breakdown_json: JSON.stringify(breakdowns),
    items_snapshot_json: JSON.stringify(items),
    completed_at: endedAt,
  };

  return { result, attempts, breakdowns };
}
