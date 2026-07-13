import { useState, type ReactNode } from 'react';
import { Sidebar } from './Sidebar';

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <button
        className="sidebar-toggle"
        type="button"
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Hiện menu' : 'Ẩn menu'}
        title={collapsed ? 'Hiện menu' : 'Ẩn menu'}
        onClick={() => setCollapsed((v) => !v)}
      >
        <span className="sidebar-toggle-icon" aria-hidden="true">{collapsed ? '»' : '«'}</span>
        <span className="sidebar-toggle-label">{collapsed ? 'Hiện menu' : 'Thu gọn menu'}</span>
      </button>
      <div className="main-column">
        <header className="mobile-header">
          <button className="button ghost mobile-menu-button" type="button" aria-label="Mở điều hướng" onClick={() => setMobileOpen(true)}>Mở menu</button>
          <span>TCIT ESG Assessment</span>
        </header>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
