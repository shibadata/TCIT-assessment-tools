import { useState, type ReactNode } from 'react';
import { Sidebar } from './Sidebar';

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="app-shell">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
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
