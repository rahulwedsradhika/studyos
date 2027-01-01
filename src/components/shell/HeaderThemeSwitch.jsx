import React from 'react';
import { useTheme } from '../../context/ThemeContext';

// Day/night switch for the student header (11 Dec 2026). Light: a sun with turning rays on a
// sky track with a drifting cloud. Dark: the knob slides over and becomes a cratered moon on a
// night track with twinkling stars.
export default function HeaderThemeSwitch() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button type="button" role="switch" aria-checked={dark} onClick={toggleTheme} className={`hx-theme ${dark ? 'is-dark' : 'is-light'}`} aria-label={label} title={label}>
      <span className="hx-theme-sky" aria-hidden="true">
        <i className="hx-star s1" /><i className="hx-star s2" /><i className="hx-star s3" />
        <i className="hx-cloud" />
      </span>
      <span className="hx-theme-knob" aria-hidden="true">
        <span className="hx-rays" />
        <i className="hx-crater c1" /><i className="hx-crater c2" />
      </span>
    </button>
  );
}
