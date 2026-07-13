import type { Instrument } from '../types/assessment';

export function InstrumentIntro({ instrument, restored, onStart }: { instrument: Instrument; restored: boolean; onStart: () => void }) {
  return (
    <section className="assessment-intro panel-card">
      <div>
        <p className="eyebrow">{instrument.shortTitle}</p>
        <h1>{instrument.title}</h1>
        <p className="muted">Nguồn: {instrument.sourceWorkbook}</p>
        <p>{instrument.framework}</p>
      </div>
      <div className="intro-facts">
        <span><strong>{instrument.expectedSections}</strong> phần</span>
        <span><strong>{instrument.expectedQuestions}</strong> câu</span>
        <span><strong>{instrument.minScore}–{instrument.maxScore}</strong> điểm</span>
      </div>
      {restored && <p className="restore-note">Đã tìm thấy bản nháp của đánh giá này.</p>}
      <button className="button primary" type="button" onClick={onStart}>{restored ? 'Tiếp tục bản nháp' : 'Bắt đầu đánh giá'}</button>
    </section>
  );
}
