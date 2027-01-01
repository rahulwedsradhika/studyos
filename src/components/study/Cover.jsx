import React from 'react';
import { coverFor } from '../../services/coverTopics';

const ring = (count, path) => Array.from({ length: count }, (_, i) => <path key={i} d={path} transform={`rotate(${i * 360 / count} 100 100)`} />);

/** Flower-like rings with the topic's picture, or the chapter number, in the middle. */
export function Emblem({ icon: Icon, number }) {
  return <span className="cv-emblem" aria-hidden="true">
    <svg className="cv-rings" viewBox="0 0 200 200" fill="none" stroke="currentColor">
      <g strokeWidth="1.1" opacity=".55">{ring(16, 'M100 42C91 28 91 14 100 3c9 11 9 25 0 39Z')}</g>
      <g strokeWidth="1.2" opacity=".85">{ring(8, 'M100 58C84 42 84 24 100 12c16 12 16 30 0 46Z')}</g>
      <circle cx="100" cy="100" r="46" strokeWidth="1.4" /><circle cx="100" cy="100" r="41" strokeWidth=".8" strokeDasharray="1.5 4" />
    </svg>
    <span className="cv-core">{number ? <b className={number.length > 2 ? 'is-long' : undefined}>{number}</b> : <Icon strokeWidth={1.5} />}</span>
  </span>;
}

/** A cover drawn by the site for everything whose own picture is missing or only the logo. */
export default function Cover({ title: name, note }) {
  const { title, icon, tone, number, book, line } = coverFor(name, note);
  return <div className={`cb cv cv-${tone}`} aria-hidden="true">
    <svg className="cv-vine" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeLinecap="round"><path d="M4 118C22 84 50 62 96 52M30 84c-4-14 0-26 12-34 6 14 2 26-12 34Zm26-20c0-14 8-24 22-28 2 14-6 25-22 28ZM40 78c12 2 22 10 26 22-14 2-24-6-26-22Z" /></svg>
    <div className="cv-text">
      {book && <span className="cv-book">{book}</span>}
      <strong className={title.length > 26 ? 'is-long' : undefined}>{title}</strong>
      {line && <span className="cv-sa">{line}</span>}
    </div>
    <Emblem icon={icon} number={number} />
  </div>;
}
