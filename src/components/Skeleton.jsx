import React from 'react';
import '../styles/skeleton.css';

const items = count => Array.from({ length: count }, (_, index) => index);

// Grey shapes in the place of the cards that are about to appear.
export function CardSkeleton({ count = 3, picture = true, label = 'Loading' }) {
  return (
    <div className="sk-grid" role="status" aria-label={label}>
      {items(count).map(index => (
        <div className="sk-card" key={index} style={{ '--sk-i': index }} aria-hidden="true">
          {picture && <div className="sk sk-picture" />}
          <div className="sk-body">
            <div className="sk sk-chip" />
            <div className="sk sk-title" />
            <div className="sk sk-line" />
            <div className="sk sk-line sk-short" />
            <div className="sk sk-button" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ rows = 4, label = 'Loading' }) {
  return (
    <div className="sk-list" role="status" aria-label={label}>
      {items(rows).map(index => (
        <div className="sk-row" key={index} style={{ '--sk-i': index }} aria-hidden="true">
          <div className="sk sk-round" />
          <div className="sk-body"><div className="sk sk-title" /><div className="sk sk-line sk-short" /></div>
        </div>
      ))}
    </div>
  );
}

export function LessonSkeleton({ label = 'Loading the lesson' }) {
  return (
    <div role="status" aria-label={label}>
      <div className="sk sk-video" aria-hidden="true" />
      <ListSkeleton rows={3} label={label} />
    </div>
  );
}
