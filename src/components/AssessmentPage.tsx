import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { INSTRUMENTS } from '../config';
import { clearDraft, createDraft, loadDraft, saveDraft } from '../lib/draft';
import { calculateRound, isRoundComplete, roundHasAnswers } from '../lib/scoring';
import { completedRoundsFor, submitAssessment } from '../lib/submit';
import { validateDraftAnswers } from '../lib/validation';
import type { AssessmentDraft, InstrumentId, QuestionAnswer, RoundType } from '../types/assessment';
import { InstrumentIntro } from './InstrumentIntro';
import { ProgressSummary } from './ProgressSummary';
import { QuestionCard } from './QuestionCard';
import { ReviewPage } from './ReviewPage';
import { ResultsPage } from './ResultsPage';
import { RoundSwitch } from './RoundSwitch';
import { SectionNavigator } from './SectionNavigator';

type View = 'assessment' | 'review' | 'results';

export function AssessmentPage({ instrumentId }: { instrumentId: InstrumentId }) {
  const instrument = INSTRUMENTS[instrumentId];
  const navigate = useNavigate();
  const existingDraft = useMemo(() => loadDraft(instrument), [instrument]);
  const [draft, setDraft] = useState<AssessmentDraft>(() => existingDraft ?? createDraft(instrument));
  const [view, setView] = useState<View>(() => existingDraft && Object.keys(existingDraft.answers).length > 0 ? 'assessment' : 'assessment');
  const [started, setStarted] = useState(() => Boolean(existingDraft && Object.keys(existingDraft.answers).length > 0));
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [duplicate, setDuplicate] = useState(false);

  useEffect(() => { if (started && view !== 'results') saveDraft(instrument, draft); }, [draft, instrument, started, view]);

  useEffect(() => {
    document.body.classList.toggle('theme-independent', draft.activeRound === 'independent');
    return () => document.body.classList.remove('theme-independent');
  }, [draft.activeRound]);

  const activeSection = instrument.sections[draft.activeSection] ?? instrument.sections[0];
  const currentResult = calculateRound(instrument, draft, draft.activeRound);
  const completed = currentResult.sections.map((section) => section.score !== null);
  const answerFor = (questionId: string): QuestionAnswer => draft.answers[questionId] ?? { evidenceNote: '', evidenceUrl: '' };
  const updateAnswer = (questionId: string, next: Partial<QuestionAnswer>) => setDraft((current) => ({ ...current, answers: { ...current.answers, [questionId]: { ...answerForIn(current, questionId), ...next } } }));
  const answerForIn = (current: AssessmentDraft, questionId: string): QuestionAnswer => current.answers[questionId] ?? { evidenceNote: '', evidenceUrl: '' };

  const handleRoundChange = (round: RoundType) => setDraft((current) => ({ ...current, activeRound: round }));
  const handleReview = () => { setSubmitError(null); setView('review'); };
  const handleSubmit = async () => {
    const rounds = completedRoundsFor(instrument, draft);
    const partial = (['self', 'independent'] as RoundType[]).find((round) => roundHasAnswers(instrument, draft, round) && !isRoundComplete(instrument, draft, round));
    const evidenceErrors = validateDraftAnswers(draft, instrument);
    if (rounds.length === 0) { setSubmitError('Cần hoàn thành ít nhất một vòng đánh giá.'); return; }
    if (partial) { setSubmitError(`Vòng ${partial === 'self' ? 'tự đánh giá' : 'đánh giá độc lập'} chưa hoàn tất.`); return; }
    if (Object.keys(evidenceErrors).length > 0) { setSubmitError('Có lỗi ở trường bằng chứng. Kiểm tra lại các câu hỏi trước khi gửi.'); return; }
    setSubmitting(true); setSubmitError(null);
    const result = await submitAssessment(instrument, draft, rounds);
    setSubmitting(false);
    if (!result.ok) { setSubmitError(result.error); return; }
    clearDraft(instrument); setDemoMode(result.demo); setDuplicate(Boolean(result.duplicate)); setView('results');
  };
  const clearCurrentDraft = () => { if (window.confirm('Xóa bản nháp của công cụ này?')) { clearDraft(instrument); setDraft(createDraft(instrument)); setStarted(false); setView('assessment'); } };
  const jumpTo = (sectionIndex: number, questionId?: string) => { setDraft((current) => ({ ...current, activeSection: sectionIndex })); setView('assessment'); window.setTimeout(() => questionId && document.getElementById(questionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0); };
  const restart = () => { clearDraft(instrument); navigate('/'); };

  if (!started && view === 'assessment') return <InstrumentIntro instrument={instrument} restored={Boolean(existingDraft && Object.keys(existingDraft.answers).length)} onStart={() => setStarted(true)} />;
  if (view === 'review') return <ReviewPage instrument={instrument} draft={draft} onBack={() => setView('assessment')} onSubmit={handleSubmit} onJump={jumpTo} submitting={submitting} error={submitError} />;
  if (view === 'results') return <ResultsPage instrument={instrument} draft={draft} demoMode={demoMode} duplicate={duplicate} onRestart={restart} />;

  return <section className={`assessment-layout round-${draft.activeRound}`}><aside className="assessment-sidebar"><div className="assessment-sidebar-top"><p className="eyebrow">{instrument.shortTitle}</p><h1>{instrument.title}</h1><RoundSwitch value={draft.activeRound} onChange={handleRoundChange} /></div><SectionNavigator sections={instrument.sections} activeIndex={draft.activeSection} completed={completed} onSelect={(index) => setDraft((current) => ({ ...current, activeSection: index }))} /><button className="text-button danger" type="button" onClick={clearCurrentDraft}>Xóa bản nháp</button></aside><div className="assessment-content"><div className="assessment-toolbar"><ProgressSummary instrument={instrument} draft={draft} round={draft.activeRound} /><button className="button ghost" type="button" onClick={handleReview}>Xem & gửi</button></div><div className="section-heading"><div><p className="eyebrow">Phần {activeSection.order}/{instrument.sections.length}</p><h2>{activeSection.title}</h2></div><span className="section-count">{currentResult.sections[draft.activeSection]?.answered ?? 0}/{activeSection.questions.length} câu</span></div><div className="question-list">{activeSection.questions.map((question) => <QuestionCard key={question.id} question={question} answer={answerFor(question.id)} round={draft.activeRound} invalid={Boolean(validateDraftAnswers(draft, instrument)[question.id])} onScore={(score) => updateAnswer(question.id, draft.activeRound === 'self' ? { selfScore: score } : { independentScore: score })} onEvidence={(next) => updateAnswer(question.id, next)} />)}</div><div className="section-actions"><button className="button ghost" type="button" disabled={draft.activeSection === 0} onClick={() => setDraft((current) => ({ ...current, activeSection: Math.max(0, current.activeSection - 1) }))}>Phần trước</button>{draft.activeSection < instrument.sections.length - 1 ? <button className="button primary" type="button" onClick={() => setDraft((current) => ({ ...current, activeSection: Math.min(instrument.sections.length - 1, current.activeSection + 1) }))}>Phần tiếp theo</button> : <button className="button primary" type="button" onClick={handleReview}>Xem & gửi</button>}</div></div></section>;
}
