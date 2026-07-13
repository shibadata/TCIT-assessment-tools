import type { Section } from '../types/assessment';

export function SectionNavigator({ sections, activeIndex, completed, onSelect }: { sections: Section[]; activeIndex: number; completed: boolean[]; onSelect: (index: number) => void }) {
  return (
    <nav className="section-nav" aria-label="Điều hướng phần đánh giá">
      {sections.map((section, index) => (
        <button type="button" key={section.id} className={`${index === activeIndex ? 'active' : ''} ${completed[index] ? 'done' : ''}`} onClick={() => onSelect(index)}>
          <span className="section-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="section-label">{section.title}</span>
          <span className="section-status" aria-label={completed[index] ? 'Đã hoàn thành' : 'Chưa hoàn thành'}>{completed[index] ? '✓' : ''}</span>
        </button>
      ))}
    </nav>
  );
}
