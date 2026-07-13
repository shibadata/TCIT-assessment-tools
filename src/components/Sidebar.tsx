import { NavLink } from 'react-router-dom';
import type { Instrument } from '../types/assessment';
import { INSTRUMENTS } from '../config';

const links: Array<{ to: string; label: string; instrument?: Instrument }> = [
  { to: '/', label: 'Trang chính' },
  { to: '/esms', label: INSTRUMENTS.esms.shortTitle, instrument: INSTRUMENTS.esms },
  { to: '/gpas', label: INSTRUMENTS.gpas.shortTitle, instrument: INSTRUMENTS.gpas },
  { to: '/green-port-tccs', label: INSTRUMENTS.tccs.shortTitle, instrument: INSTRUMENTS.tccs },
];

export function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  return (
    <>
      <div className={`sidebar-backdrop ${mobileOpen ? 'visible' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Điều hướng chính">
        <div className="sidebar-brand">
          <span className="brand-mark">TCIT</span>
          <div><strong>ESG Assessment</strong><small>Demo standalone</small></div>
          <button className="button ghost sidebar-close" type="button" aria-label="Đóng điều hướng" onClick={onClose}>Đóng</button>
        </div>
        <nav>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={onClose} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span>{link.label}</span>
              {link.instrument && <small>{link.instrument.expectedQuestions} câu · {link.instrument.expectedSections} phần</small>}
            </NavLink>
          ))}
        </nav>
        <p className="sidebar-note">Ba công cụ được giữ độc lập theo workbook nguồn.</p>
      </aside>
    </>
  );
}
