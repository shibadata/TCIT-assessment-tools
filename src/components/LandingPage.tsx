import { Link } from 'react-router-dom';
import { INSTRUMENTS } from '../config';

export function LandingPage() {
  return (
    <div className="page-stack">
      <section className="hero-card">
        <p className="eyebrow">TCIT ESG assessment demo</p>
        <h1>Chọn công cụ đánh giá</h1>
        <p>Ba luồng đánh giá standalone, mỗi luồng giữ nguyên câu hỏi, thang điểm và cách tính của workbook nguồn.</p>
      </section>
      <div className="instrument-grid">
        {Object.values(INSTRUMENTS).map((instrument) => (
          <Link className="instrument-card" to={instrument.id === 'tccs' ? '/green-port-tccs' : `/${instrument.id}`} key={instrument.id}>
            <span className="card-kicker">{instrument.shortTitle}</span>
            <h2>{instrument.title}</h2>
            <p>{instrument.framework}</p>
            <dl className="metric-list">
              <div><dt>Phạm vi</dt><dd>{instrument.expectedSections} phần · {instrument.expectedQuestions} câu</dd></div>
              <div><dt>Thang điểm</dt><dd>{instrument.minScore}–{instrument.maxScore}</dd></div>
            </dl>
            <span className="card-link">Mở đánh giá</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
