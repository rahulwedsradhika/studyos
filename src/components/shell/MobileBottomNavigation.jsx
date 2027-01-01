import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MAIN_LINKS, isSectionActive } from './navSections';

// Phone bottom bar: the four main sections. Everything else is in the ☰ menu at the top.
// A pill glides behind the active icon. Every page mounts its own bar, so the last position is
// remembered here and the pill glides from there instead of fading in again.
let lastSpot = null;

export default function MobileBottomNavigation() {
  const { pathname } = useLocation();
  const active = MAIN_LINKS.find(item => isSectionActive(pathname, item.to))?.to || '';
  const nav = useRef(null);
  const [spot, setSpot] = useState(lastSpot);

  useLayoutEffect(() => {
    const measure = () => {
      const icon = nav.current?.querySelector('.bottom-nav-btn.active .bottom-nav-icon');
      if (!icon) { setSpot(null); return; }
      const box = nav.current.getBoundingClientRect(), at = icon.getBoundingClientRect();
      if (!at.width) return;
      lastSpot = { x: Math.round(at.left - box.left + at.width / 2), y: icon.offsetTop + icon.parentElement.offsetTop * (icon.offsetParent === icon.parentElement) };
      setSpot(lastSpot);
    };
    // Wait until the remembered position has been drawn once, so the pill glides from it.
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(measure); });
    window.addEventListener('resize', measure);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', measure); };
  }, [active]);

  return (
    <nav ref={nav} className={`app-shell-bottom-nav bnx${spot && active ? ' has-spot' : ''}`} aria-label="Main"
      style={spot ? { '--bx': `${spot.x}px`, '--by': `${spot.y}px` } : undefined}>
      <span className="bnx-lamp" aria-hidden="true" />
      <span className="bnx-pill" aria-hidden="true" />
      {MAIN_LINKS.map(({ label, to, icon: Icon }) => {
        const selected = active === to;
        return <Link key={to} to={to} className={`bottom-nav-btn ${selected ? 'active' : ''}`} aria-current={selected ? 'page' : undefined}>
          <span className="bottom-nav-icon" aria-hidden="true"><Icon size={21} strokeWidth={selected ? 2.3 : 1.9} /></span>
          <span className="bottom-nav-label">{label}</span>
        </Link>;
      })}
    </nav>
  );
}
