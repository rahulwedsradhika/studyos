import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import HeaderThemeSwitch from './HeaderThemeSwitch';
import StudentProfileMenu from './StudentProfileMenu';

// Every page mounts its own header; the drop-in animation plays only the first time per visit.
let introPlayed = false;

/** ☰ menu, logo, day/night switch and the round profile button. */
export default function AppHeader({ phone, menuOpen, menuLabel, menuId, onMenu }) {
  const [intro] = useState(() => { const first = !introPlayed; introPlayed = true; return first; });
  const { user } = useAuth();

  return (
    <header className={`app-shell-header ahx${intro ? ' ahx-intro' : ''}`}>
      <div className="ahx-left">
        <button type="button" className={`ahx-menu${phone && menuOpen ? ' is-open' : ''}`} aria-label={menuLabel} aria-expanded={menuOpen} aria-controls={menuId} onClick={onMenu}>
          <span aria-hidden="true"><i /><i /><i /></span>
        </button>
        <Link
          to="/app"
          className="app-shell-brand ahx-brand"
          aria-label="Home"
        >
          <img
            src="/assets/website-assets/img/logo.svg"
            alt="Pratyaksh Ayurveda"
            style={{ 
              height: '34px', 
              maxHeight: '34px', 
              width: 'auto', 
              display: 'block' 
            }}
            onError={(e) => { e.target.src = '/assets/images/logo-dark-text.png'; }}
          />
        </Link>
      </div>
      <div className="ahx-right">
        {user?.ayurscholarEnabled && (
          <Link
            to="/ayurscholar"
            className="editorial-btn editorial-btn-primary hx-scholar"
            style={{
              height: '34px',
              padding: '0 0.75rem',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              textDecoration: 'none',
              whiteSpace: 'nowrap'
            }}
            title="Switch to AyuScholar"
          >
            <Sparkles size={14} />
            <span>AyuScholar</span>
          </Link>
        )}

        <HeaderThemeSwitch />
        <StudentProfileMenu />
      </div>
      <span className="ahx-glow" aria-hidden="true" />
    </header>
  );
}
