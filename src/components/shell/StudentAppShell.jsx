import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import AppHeader from './AppHeader';
import DesktopSidebar from './DesktopSidebar';
import MobileBottomNavigation from './MobileBottomNavigation';
import MenuDrawer from './MenuDrawer';
import '../../styles/studentShell.css';

const COLLAPSED_KEY = 'ayur_sidebar_collapsed';
// The same widths at which the styles swap the sidebar for the bottom bar.
const PHONE = '(max-width: 767px), (max-width: 1100px) and (orientation: portrait)';

export default function StudentAppShell({ children }) {
  const { pathname } = useLocation();
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem(COLLAPSED_KEY) === 'true'; } catch { return false; } });
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const media = window.matchMedia(PHONE), update = () => { setPhone(media.matches); setMenuOpen(false); };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const toggleSidebar = () => {
    try { localStorage.setItem(COLLAPSED_KEY, String(!collapsed)); } catch { /* applies until the page closes */ }
    setCollapsed(!collapsed);
  };

  return (
    <div className="app-shell-root" data-sidebar={collapsed ? 'collapsed' : 'expanded'}>
      <AppHeader phone={phone} menuId={phone ? 'student-menu' : 'student-sidebar'} menuOpen={phone ? menuOpen : !collapsed}
        menuLabel={phone ? (menuOpen ? 'Close menu' : 'Open menu') : (collapsed ? 'Expand sidebar' : 'Collapse sidebar')}
        onMenu={phone ? () => setMenuOpen(value => !value) : toggleSidebar} />
      <div className="app-shell-body">
        <DesktopSidebar />
        <main className="app-shell-main">{children}</main>
      </div>
      <MobileBottomNavigation />
      {phone && <MenuDrawer id="student-menu" open={menuOpen} onClose={closeMenu} />}
    </div>
  );
}
