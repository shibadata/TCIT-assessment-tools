import { useEffect, useRef } from 'react';
import type { Section } from '../types/assessment';

export function SectionNavigator({ sections, activeIndex, completed, onSelect }: { sections: Section[]; activeIndex: number; completed: boolean[]; onSelect: (index: number) => void }) {
  const navRef = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const btn = activeRef.current;
    if (!nav || !btn) return;
    // Chỉ auto-center khi thanh cuộn ngang (mobile/overflow), tránh giật trang trên desktop.
    if (nav.scrollWidth <= nav.clientWidth) return;
    const target = btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2;
    nav.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }, [activeIndex]);

  return (
    <nav className="section-nav" aria-label="Điều hướng phần đánh giá" ref={navRef}>
      {sections.map((section, index) => (
        <button type="button" key={section.id} ref={index === activeIndex ? activeRef : null} className={`${index === activeIndex ? 'active' : ''} ${completed[index] ? 'done' : ''}`} onClick={() => onSelect(index)}>
          <span className="section-number">{String(index + 1).padStart(2, '0')}</span>
          <span className="section-label">{section.title}</span>
          <span className="section-status" aria-label={completed[index] ? 'Đã hoàn thành' : 'Chưa hoàn thành'}>{completed[index] ? '✓' : ''}</span>
        </button>
      ))}
    </nav>
  );
}
