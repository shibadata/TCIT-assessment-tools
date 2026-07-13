import type { RoundType } from '../types/assessment';

export function RoundSwitch({ value, onChange }: { value: RoundType; onChange: (round: RoundType) => void }) {
  return (
    <div className={`round-switch round-${value}`} role="group" aria-label="Vòng đánh giá">
      <button type="button" className={value === 'self' ? 'selected' : ''} aria-pressed={value === 'self'} onClick={() => onChange('self')}>TCIT/Doanh nghiệp tự đánh giá</button>
      <button type="button" className={value === 'independent' ? 'selected' : ''} aria-pressed={value === 'independent'} onClick={() => onChange('independent')}>Đánh giá độc lập</button>
    </div>
  );
}
