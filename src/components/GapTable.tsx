import type { RoundResult } from '../types/assessment';
import { formatScore } from '../lib/scoring';

export function GapTable({ self, independent }: { self: RoundResult; independent: RoundResult }) {
  return <div className="table-wrap"><table className="score-table"><caption className="sr-only">Chênh lệch giữa hai vòng đánh giá</caption><thead><tr><th>Phần</th><th>Tự đánh giá</th><th>Đánh giá độc lập</th><th>Độc lập - tự đánh giá</th></tr></thead><tbody>{self.sections.map((section, index) => { const selfScore = section.score ?? 0; const independentScore = independent.sections[index]?.score ?? 0; return <tr key={section.sectionId}><th>{index + 1}. {section.sectionTitle}</th><td>{formatScore(section.score)}</td><td>{formatScore(independent.sections[index]?.score ?? null)}</td><td>{formatScore(independentScore - selfScore)}</td></tr>; })}</tbody></table></div>;
}
