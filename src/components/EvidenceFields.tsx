import type { QuestionAnswer } from '../types/assessment';
import { validateEvidence } from '../lib/validation';

export function EvidenceFields({ answer, onChange }: { answer: QuestionAnswer; onChange: (next: Partial<QuestionAnswer>) => void }) {
  const errors = validateEvidence(answer);
  return (
    <div className="evidence-fields">
      <label>Ghi chú bằng chứng <span className="optional">(tùy chọn)</span><textarea value={answer.evidenceNote} maxLength={2000} onChange={(event) => onChange({ evidenceNote: event.target.value })} /></label>
      <div className="field-meta">{answer.evidenceNote.length}/2.000 ký tự</div>
      <label>URL bằng chứng <span className="optional">(tùy chọn)</span><input type="url" value={answer.evidenceUrl} maxLength={500} placeholder="https://..." onChange={(event) => onChange({ evidenceUrl: event.target.value })} /></label>
      {errors.length > 0 && <div className="field-error" role="alert">{errors.map((error) => <span key={error}>{error}</span>)}</div>}
    </div>
  );
}
