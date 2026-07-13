import type { Question, QuestionAnswer, RoundType } from '../types/assessment';
import { EvidenceFields } from './EvidenceFields';
import { RubricSelector } from './RubricSelector';

export function QuestionCard({ question, answer, round, invalid, onScore, onEvidence }: { question: Question; answer: QuestionAnswer; round: RoundType; invalid?: boolean; onScore: (score: number) => void; onEvidence: (next: Partial<QuestionAnswer>) => void }) {
  const selected = round === 'self' ? answer.selfScore : answer.independentScore;
  return (
    <article className={`question-card ${invalid ? 'invalid' : ''}`} id={question.id}>
      <div className="question-heading"><span className="question-code">{question.id}</span><h3>{question.title}</h3></div>
      <RubricSelector questionId={`${question.id}-${round}`} rubrics={question.rubrics} selected={selected} onChange={onScore} />
      <EvidenceFields answer={answer} onChange={onEvidence} />
    </article>
  );
}
