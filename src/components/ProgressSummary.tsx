import type { Instrument, RoundType } from '../types/assessment';
import { calculateRound } from '../lib/scoring';
import type { AssessmentDraft } from '../types/assessment';

export function ProgressSummary({ instrument, draft, round }: { instrument: Instrument; draft: AssessmentDraft; round: RoundType }) {
  const result = calculateRound(instrument, draft, round);
  const answered = result.sections.reduce((sum, section) => sum + section.answered, 0);
  return <div className="progress-summary"><div className="progress-track"><span style={{ width: `${(answered / instrument.expectedQuestions) * 100}%` }} /></div><span>{answered}/{instrument.expectedQuestions} câu trong vòng này</span></div>;
}
