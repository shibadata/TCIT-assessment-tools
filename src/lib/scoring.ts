import type { AssessmentDraft, Instrument, RoundResult, RoundType } from '../types/assessment';

function scoreForRound(draft: AssessmentDraft, questionId: string, round: RoundType): number | undefined {
  const answer = draft.answers[questionId];
  const score = round === 'self' ? answer?.selfScore : answer?.independentScore;
  return typeof score === 'number' && Number.isFinite(score) && Number.isInteger(score) ? score : undefined;
}

export function roundHasAnswers(instrument: Instrument, draft: AssessmentDraft, round: RoundType): boolean {
  return instrument.sections.some((section) => section.questions.some((question) => scoreForRound(draft, question.id, round) !== undefined));
}

export function isRoundComplete(instrument: Instrument, draft: AssessmentDraft, round: RoundType): boolean {
  return instrument.sections.every((section) => section.questions.every((question) => scoreForRound(draft, question.id, round) !== undefined));
}

export function getClassification(instrument: Instrument, score: number | null): string | null {
  if (score === null || !instrument.overallMode) return null;
  return instrument.bands.find((band) => score >= band.min && (band.max === null || score < band.max))?.label ?? null;
}

export function calculateRound(instrument: Instrument, draft: AssessmentDraft, round: RoundType): RoundResult {
  const sections = instrument.sections.map((section) => {
    const scores = section.questions.map((question) => scoreForRound(draft, question.id, round)).filter((score): score is number => score !== undefined);
    return {
      sectionId: section.id,
      sectionTitle: section.title,
      score: scores.length === section.questions.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null,
      answered: scores.length,
      total: section.questions.length,
    };
  });
  const complete = sections.every((section) => section.score !== null);
  const overallScore = complete && instrument.overallMode ? sections.reduce((sum, section) => sum + (section.score ?? 0), 0) / sections.length : null;
  return {
    round,
    complete,
    hasAnswers: roundHasAnswers(instrument, draft, round),
    sections,
    overallScore,
    classification: getClassification(instrument, overallScore),
  };
}

export function formatScore(score: number | null): string {
  return score === null ? '–' : score.toFixed(2);
}
