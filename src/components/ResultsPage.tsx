import type { AssessmentDraft, Instrument, RoundType } from '../types/assessment';
import { calculateRound, formatScore } from '../lib/scoring';
import { GapTable } from './GapTable';
import { ScoreTable } from './ScoreTable';
import { SectionRadarChart } from './SectionRadarChart';

export function ResultsPage({ instrument, draft, demoMode, duplicate, onRestart }: { instrument: Instrument; draft: AssessmentDraft; demoMode: boolean; duplicate?: boolean; onRestart: () => void }) {
  const results = (['self', 'independent'] as RoundType[]).map((round) => calculateRound(instrument, draft, round)).filter((result) => result.complete);
  const self = results.find((result) => result.round === 'self');
  const independent = results.find((result) => result.round === 'independent');
  return <section className="page-stack"><div className="page-heading"><div><p className="eyebrow">Kết quả</p><h1>{instrument.title}</h1></div><button className="button ghost" type="button" onClick={onRestart}>Tạo đánh giá mới</button></div>{demoMode && <div className="alert info" role="status">Demo mode – data not saved</div>}{duplicate && <div className="alert info" role="status">Submission ID này đã được ghi trước đó.</div>}<div className="result-summary">{results.map((result) => <div className="result-card" key={result.round}><span>{result.round === 'self' ? 'TCIT/Doanh nghiệp tự đánh giá' : 'Đánh giá độc lập'}</span>{instrument.overallMode ? <><strong>{formatScore(result.overallScore)}</strong><b>{result.classification}</b></> : <><strong>{result.sections.length} phần</strong><b>Workbook không định nghĩa phân loại tổng thể</b></>}</div>)}</div><section className="panel-card"><h2>Điểm theo phần</h2><SectionRadarChart results={results} /><ScoreTable results={results} /></section>{self && independent && <section className="panel-card"><h2>Chênh lệch giữa hai vòng</h2><p className="muted">Cột chênh lệch được tính bằng đánh giá độc lập - tự đánh giá; không tự diễn giải khoảng cách.</p><GapTable self={self} independent={independent} /></section>}<div className="sticky-actions"><button className="button primary" type="button" onClick={onRestart}>Quay lại trang công cụ</button></div></section>;
}
