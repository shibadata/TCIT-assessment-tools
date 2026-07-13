import type { AssessmentDraft, Instrument, RoundType } from '../types/assessment';
import { calculateRound } from '../lib/scoring';
import { isSafeHttpUrl } from '../lib/validation';

export function ReviewPage({ instrument, draft, onBack, onSubmit, onJump, submitting, error }: { instrument: Instrument; draft: AssessmentDraft; onBack: () => void; onSubmit: () => void; onJump: (sectionIndex: number, questionId: string) => void; submitting: boolean; error: string | null }) {
  const rounds = (['self', 'independent'] as RoundType[]).map((round) => calculateRound(instrument, draft, round));
  const incomplete = rounds.find((result) => result.hasAnswers && !result.complete);
  const completeRounds = rounds.filter((result) => result.complete);
  const firstIncompleteQuestion = incomplete ? instrument.sections.flatMap((section, sectionIndex) => section.questions.map((question) => ({ sectionIndex, question }))).find(({ question }) => {
    const score = incomplete.round === 'self' ? draft.answers[question.id]?.selfScore : draft.answers[question.id]?.independentScore;
    return score === undefined;
  }) : undefined;
  const canSubmit = completeRounds.length > 0 && !incomplete;
  return (
    <section className="page-stack">
      <div className="page-heading"><div><p className="eyebrow">Kiểm tra trước khi gửi</p><h1>{instrument.shortTitle}</h1></div><button className="button ghost" type="button" onClick={onBack}>Quay lại đánh giá</button></div>
      {incomplete && <div className="alert error" role="alert">Vòng {incomplete.round === 'self' ? 'TCIT/Doanh nghiệp tự đánh giá' : 'Đánh giá độc lập'} đang làm dở. <button type="button" onClick={() => firstIncompleteQuestion && onJump(firstIncompleteQuestion.sectionIndex, firstIncompleteQuestion.question.id)}>Mở câu còn thiếu đầu tiên</button></div>}
      {completeRounds.length === 0 && !incomplete && <div className="alert error" role="alert">Cần hoàn thành ít nhất một vòng đánh giá trước khi gửi.</div>}
      <div className="review-list">
        {instrument.sections.map((section, sectionIndex) => (
          <article className="review-section" key={section.id}>
            <div className="review-section-heading"><h2>{section.title}</h2><span>{section.questions.length} câu</span></div>
            {section.questions.map((question) => {
              const answer = draft.answers[question.id] ?? { evidenceNote: '', evidenceUrl: '' };
              return <div className="review-question" key={question.id}><div><span className="question-code">{question.id}</span><strong>{question.title}</strong></div><div className="review-values"><span>Tự đánh giá: <b>{answer.selfScore ?? '–'}</b></span><span>Độc lập: <b>{answer.independentScore ?? '–'}</b></span>{answer.evidenceNote && <span>Ghi chú: {answer.evidenceNote}</span>}{answer.evidenceUrl && (isSafeHttpUrl(answer.evidenceUrl) ? <a href={answer.evidenceUrl} target="_blank" rel="noreferrer">Mở URL bằng chứng</a> : <span>URL bằng chứng không hợp lệ</span>)}</div><button className="text-button" type="button" onClick={() => onJump(sectionIndex, question.id)}>Sửa câu này</button></div>;
            })}
          </article>
        ))}
      </div>
      {error && <div className="alert error" role="alert">Không gửi được: {error}</div>}
      <div className="sticky-actions"><button className="button ghost" type="button" onClick={onBack}>Quay lại</button><button className="button primary" type="button" disabled={!canSubmit || submitting} onClick={onSubmit}>{submitting ? 'Đang gửi…' : 'Gửi đánh giá'}</button></div>
    </section>
  );
}
