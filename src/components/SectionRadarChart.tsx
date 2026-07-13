import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { RoundResult } from '../types/assessment';

export function SectionRadarChart({ results }: { results: RoundResult[] }) {
  const data = results[0]?.sections.map((section, index) => ({ name: `${index + 1}`, label: section.sectionTitle, self: results.find((result) => result.round === 'self')?.sections[index]?.score ?? 0, independent: results.find((result) => result.round === 'independent')?.sections[index]?.score ?? 0 })) ?? [];
  return <div className="chart-card"><ResponsiveContainer width="100%" height={360}><RadarChart data={data}><PolarGrid /><PolarAngleAxis dataKey="name" /><PolarRadiusAxis domain={[0, 5]} tickCount={6} /><Tooltip formatter={(value) => typeof value === 'number' ? value.toFixed(2) : String(value ?? '')} labelFormatter={(label) => data[Number(label) - 1]?.label ?? label} /><Radar name="Tự đánh giá" dataKey="self" stroke="#0e7c7b" fill="#0e7c7b" fillOpacity={0.24} /><Radar name="Đánh giá độc lập" dataKey="independent" stroke="#d9822b" fill="#d9822b" fillOpacity={0.18} /><Legend /></RadarChart></ResponsiveContainer></div>;
}
