import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import StudentAvatar from '../StudentAvatar';
import { ACCOUNT_LINKS, MAIN_LINKS, STUDY_LINKS, isSectionActive } from './navSections';

function Links({ label, links, pathname }) {
  return <nav aria-label={label}>{links.map(({ label: name, to, icon: Icon }) => {
    const active = isSectionActive(pathname, to);
    return <Link key={to} to={to} className={`sidebar-nav-item ${active ? 'active' : ''}`} title={name} aria-label={name} aria-current={active ? 'page' : undefined}>
      <span className="sidebar-link-icon" aria-hidden="true"><Icon size={18} strokeWidth={active ? 2.25 : 1.8} /></span>
      <span className="nav-text-label">{name}</span>
    </Link>;
  })}</nav>;
}

/** The sidebar of larger screens; the ☰ button in the header makes it narrow or wide. */
export default function DesktopSidebar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const name = (user?.fullName || user?.full_name || user?.name || 'Student').trim();
  return (
    <aside id="student-sidebar" className="app-shell-sidebar" aria-label="Student sidebar">
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden', paddingBottom: '0.5rem' }}>
        <Link to="/profile" className="side-me" title={name}>
          <StudentAvatar user={user} size={36} />
          <span className="nav-text-label"><strong>{name}</strong><small>View profile</small></span>
        </Link>
        <section className="sidebar-nav-section"><h2 className="sidebar-heading">EXPLORE</h2><Links label="Main" links={MAIN_LINKS} pathname={pathname} /></section>
        <section className="sidebar-nav-section"><h2 className="sidebar-heading">STUDY TOOLS</h2><Links label="Study tools" links={STUDY_LINKS} pathname={pathname} /></section>
      </div>
      <div className="sidebar-bottom-section"><Links label="Account" links={ACCOUNT_LINKS} pathname={pathname} /></div>
    </aside>
  );
}
