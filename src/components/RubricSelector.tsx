import type { RubricLevel } from '../types/assessment';

export function RubricSelector({ questionId, rubrics, selected, onChange }: { questionId: string; rubrics: RubricLevel[]; selected?: number; onChange: (score: number) => void }) {
  return (
    <div className="rubric-grid" role="radiogroup" aria-label={`Mức điểm cho ${questionId}`}>
      {rubrics.map((rubric) => (
        <label key={rubric.score} className={`rubric-option ${selected === rubric.score ? 'selected' : ''}`}>
          <input type="radio" name={questionId} value={rubric.score} checked={selected === rubric.score} onChange={() => onChange(rubric.score)} />
          <span className="rubric-score">{rubric.score}</span>
          <span className="rubric-description">{rubric.description}</span>
        </label>
      ))}
    </div>
  );
}
