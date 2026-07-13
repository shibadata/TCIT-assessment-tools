import type { AssessmentDraft, Instrument, QuestionAnswer } from '../types/assessment';

export function validateInstrument(instrument: Instrument): string[] {
  const errors: string[] = [];
  const sectionIds = new Set<string>();
  const questionIds = new Set<string>();
  let questionCount = 0;

  if (instrument.sections.length !== instrument.expectedSections) {
    errors.push(`expected ${instrument.expectedSections} sections, found ${instrument.sections.length}`);
  }
  for (const [sectionIndex, section] of instrument.sections.entries()) {
    if (sectionIds.has(section.id)) errors.push(`duplicate section ID ${section.id}`);
    sectionIds.add(section.id);
    if (section.order !== sectionIndex + 1) errors.push(`section order mismatch at ${section.id}`);
    for (const [questionIndex, question] of section.questions.entries()) {
      questionCount += 1;
      if (questionIds.has(question.id)) errors.push(`duplicate question ID ${question.id}`);
      questionIds.add(question.id);
      if (question.order !== questionIndex + 1) errors.push(`question order mismatch at ${question.id}`);
      if (question.rubrics.length !== instrument.rubricLevels) errors.push(`rubric count mismatch at ${question.id}`);
      const scores = question.rubrics.map((rubric) => rubric.score);
      const expected = Array.from({ length: instrument.maxScore - instrument.minScore + 1 }, (_, i) => instrument.minScore + i);
      if (scores.some((score, index) => score !== expected[index])) errors.push(`rubric sequence mismatch at ${question.id}`);
    }
  }
  if (questionCount !== instrument.expectedQuestions) errors.push(`expected ${instrument.expectedQuestions} questions, found ${questionCount}`);
  if (instrument.minScore > instrument.maxScore) errors.push('invalid score bounds');

  if (instrument.overallMode && instrument.bands.length > 0) {
    const bands = [...instrument.bands].sort((a, b) => a.min - b.min);
    if (bands[0].min !== instrument.minScore) errors.push('classification bands do not start at instrument minimum');
    for (let index = 1; index < bands.length; index += 1) {
      if (bands[index - 1].max !== bands[index].min) errors.push('classification bands have a gap or overlap');
    }
    const last = bands[bands.length - 1];
    if (last.max !== null || last.min > instrument.maxScore) errors.push('classification bands do not cover the upper range');
  }
  return errors;
}

export function validateEvidence(answer: QuestionAnswer): string[] {
  const errors: string[] = [];
  if (typeof answer.evidenceNote !== 'string') errors.push('Ghi chú bằng chứng không hợp lệ.');
  if (typeof answer.evidenceUrl !== 'string') errors.push('URL bằng chứng không hợp lệ.');
  if (typeof answer.evidenceNote === 'string' && answer.evidenceNote.length > 2000) errors.push('Ghi chú bằng chứng không được vượt quá 2.000 ký tự.');
  if (typeof answer.evidenceUrl === 'string' && answer.evidenceUrl.length > 500) errors.push('URL bằng chứng không được vượt quá 500 ký tự.');
  if (typeof answer.evidenceUrl === 'string' && answer.evidenceUrl && !isSafeHttpUrl(answer.evidenceUrl)) errors.push('URL bằng chứng chỉ được dùng http hoặc https và phải có hostname hợp lệ.');
  return errors;
}

export function isSafeHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !value) return false;
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function isValidScore(value: unknown, instrument: Instrument): value is number {
  return value === undefined || (typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value) && value >= instrument.minScore && value <= instrument.maxScore);
}

export function validateDraft(draft: unknown, instrument: Instrument): draft is AssessmentDraft {
  if (!draft || typeof draft !== 'object') return false;
  const candidate = draft as Partial<AssessmentDraft>;
  if (candidate.instrument_id !== instrument.id || candidate.schema_version !== instrument.schemaVersion) return false;
  if (typeof candidate.submission_id !== 'string' || !candidate.submission_id) return false;
  if (!Array.isArray(instrument.sections) || !candidate.answers || typeof candidate.answers !== 'object' || Array.isArray(candidate.answers)) return false;
  if (candidate.activeRound !== 'self' && candidate.activeRound !== 'independent') return false;
  if (typeof candidate.activeSection !== 'number' || !Number.isInteger(candidate.activeSection) || candidate.activeSection < 0 || candidate.activeSection >= instrument.sections.length) return false;
  const knownQuestionIds = new Set(instrument.sections.flatMap((section) => section.questions.map((question) => question.id)));
  for (const [questionId, answer] of Object.entries(candidate.answers)) {
    if (!knownQuestionIds.has(questionId) || !answer || typeof answer !== 'object' || Array.isArray(answer)) return false;
    const typedAnswer = answer as QuestionAnswer;
    if (typeof typedAnswer.evidenceNote !== 'string' || typeof typedAnswer.evidenceUrl !== 'string') return false;
    if (!isValidScore(typedAnswer.selfScore, instrument) || !isValidScore(typedAnswer.independentScore, instrument)) return false;
  }
  return true;
}

export function validateDraftAnswers(draft: AssessmentDraft, instrument: Instrument): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const [questionId, answer] of Object.entries(draft.answers)) {
    if (!answer || typeof answer !== 'object') {
      errors[questionId] = ['Câu trả lời không hợp lệ.'];
      continue;
    }
    const answerErrors = validateEvidence(answer);
    if (!isValidScore(answer.selfScore, instrument)) answerErrors.push('Điểm tự đánh giá không hợp lệ hoặc ngoài thang điểm.');
    if (!isValidScore(answer.independentScore, instrument)) answerErrors.push('Điểm đánh giá độc lập không hợp lệ hoặc ngoài thang điểm.');
    if (answerErrors.length) errors[questionId] = answerErrors;
  }
  return errors;
}
