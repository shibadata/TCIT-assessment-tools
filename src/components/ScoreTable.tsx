import type { RoundResult } from '../types/assessment';
import { formatScore } from '../lib/scoring';

export function ScoreTable({ results }: { results: RoundResult[] }) {
  const sections = results[0]?.sections ?? [];
  return <div className="table-wrap"><table className="score-table"><caption className="sr-only">Điểm theo phần</caption><thead><tr><th>Phần</th>{results.map((result) => <th key={result.round}>{result.round === 'self' ? 'Tự đánh giá' : 'Đánh giá độc lập'}</th>)}</tr></thead><tbody>{sections.map((section, index) => <tr key={section.sectionId}><th>{index + 1}. {section.sectionTitle}</th>{results.map((result) => <td key={result.round}>{formatScore(result.sections[index]?.score ?? null)}</td>)}</tr>)}</tbody></table></div>;
}
