import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, LifeBuoy, LogOut, Moon, Sparkles, Sun, Volume2, VolumeX, X } from 'lucide-react';
import StudentAvatar from '../StudentAvatar';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { setAppSounds, useAppSounds } from '../../services/appSounds';
import { ACCOUNT_LINKS, MAIN_LINKS, STUDY_LINKS, isSectionActive } from './navSections';

const GROUPS = [{ title: 'Explore', links: MAIN_LINKS }, { title: 'Study tools', links: STUDY_LINKS }, { title: 'Account', links: ACCOUNT_LINKS }];

/** The ☰ menu on phones and upright tablets. Larger screens have the sidebar instead. */
export default function MenuDrawer({ id, open, onClose }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, membership, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const sounds = useAppSounds();
  const panel = useRef(null);
  const [busy, setBusy] = useState(false);
  const name = (user?.fullName || user?.full_name || user?.name || 'Student').trim();
  const dark = resolvedTheme === 'dark';

  // Escape closes; Tab stays inside; the page behind stands still while the menu is open.
  useEffect(() => {
    if (!open) return undefined;
    const previousFocus = document.activeElement, overflow = document.body.style.overflow;
    const onKey = event => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
      if (event.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll('a[href],button:not(:disabled)')], first = items[0], last = items[items.length - 1];
      const outside = !items.includes(document.activeElement);
      if (event.shiftKey && (outside || document.activeElement === first)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (outside || document.activeElement === last)) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => panel.current?.focus({ preventScroll: true }), 30);
    return () => {
      document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; clearTimeout(timer);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  async function signOut() {
    setBusy(true);
    try { await logout(); navigate('/login', { replace: true }); } finally { setBusy(false); }
  }

  return (
    <div className={`mdr${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <button type="button" className="mdr-scrim" aria-label="Close menu" tabIndex={-1} onClick={onClose} />
      <aside id={id} ref={panel} className="mdr-panel" role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} inert={!open}>
        <div className="mdr-top"><span className="mdr-title">Menu</span>
          <button type="button" className="mdr-close" onClick={onClose} aria-label="Close menu"><X size={20} /></button></div>

        <Link to="/profile" className="mdr-profile" onClick={onClose}>
          <StudentAvatar user={user} size={52} />
          <span className="mdr-profile-copy"><strong>{name}</strong><span className="mdr-plan">{membership?.plan_name || membership?.planName || 'View profile'}</span></span>
          <ChevronRight size={18} className="mdr-chev" aria-hidden="true" />
        </Link>

        <nav className="mdr-nav" aria-label="Menu links">
          {GROUPS.map(group => <section key={group.title} className="mdr-group"><h2>{group.title}</h2>
            {group.links.map(({ label, to, icon: Icon }) => { const here = isSectionActive(pathname, to);
              return <Link key={to} to={to} onClick={onClose} className={`mdr-link${here ? ' active' : ''}`} aria-current={here ? 'page' : undefined}>
                <span className="mdr-link-icon" aria-hidden="true"><Icon size={18} /></span><span>{label}</span><ChevronRight size={16} className="mdr-chev" aria-hidden="true" />
              </Link>; })}
          </section>)}
          {user?.ayurscholarEnabled && <Link to="/ayurscholar" onClick={onClose} className="mdr-link"><span className="mdr-link-icon" aria-hidden="true"><Sparkles size={18} /></span><span>AyuScholar</span><ChevronRight size={16} className="mdr-chev" aria-hidden="true" /></Link>}
        </nav>

        <div className="mdr-foot">
          <button type="button" role="switch" aria-checked={dark} data-sound="none" className="mdr-link" onClick={toggleTheme}>
            <span className="mdr-link-icon" aria-hidden="true">{dark ? <Moon size={18} /> : <Sun size={18} />}</span><span>Dark mode</span><span className={`mdr-switch${dark ? ' on' : ''}`} aria-hidden="true"><i /></span>
          </button>
          <button type="button" role="switch" aria-checked={sounds} data-sound="none" className="mdr-link" onClick={() => setAppSounds(!sounds)}>
            <span className="mdr-link-icon" aria-hidden="true">{sounds ? <Volume2 size={18} /> : <VolumeX size={18} />}</span><span>Sound effects</span><span className={`mdr-switch${sounds ? ' on' : ''}`} aria-hidden="true"><i /></span>
          </button>
          <a href="https://wa.me/918795776006" target="_blank" rel="noopener noreferrer" className="mdr-link">
            <span className="mdr-link-icon" aria-hidden="true"><LifeBuoy size={18} /></span><span>Academic support</span><ChevronRight size={16} className="mdr-chev" aria-hidden="true" />
          </a>
          <button type="button" className="mdr-link mdr-logout" onClick={signOut} disabled={busy}>
            <span className="mdr-link-icon" aria-hidden="true"><LogOut size={18} /></span><span>{busy ? 'Signing out…' : 'Log out'}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
