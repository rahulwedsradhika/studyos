import React, { useEffect, useState } from 'react';

// Same markup and styles as the first-paint loader in index.html, so the book
// keeps turning its pages from the first moment until the page is ready.
export default function PageLoader({ label = 'Opening your page', slowAfter = 8000 }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), slowAfter);
    return () => clearTimeout(timer);
  }, [slowAfter]);
  return (
    <div className="ld" role="status" aria-live="polite">
      <div className="ld-book" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <p className="ld-text">{label}<span className="ld-dots" aria-hidden="true"><b>.</b><b>.</b><b>.</b></span></p>
      {slow && (
        <div className="ld-slow">
          <p>This is taking longer than usual.</p>
          <button type="button" onClick={() => window.location.reload()}>Try again</button>
        </div>
      )}
    </div>
  );
}

export function ConnectionProblem({ onRetry, busy = false }) {
  return (
    <div className="ld ld-still" role="alert">
      <div className="ld-book" aria-hidden="true"><i /><i /></div>
      <p className="ld-text">We could not reach the server</p>
      <div className="ld-slow">
        <p>You are still signed in. Check your connection and try again.</p>
        <button type="button" disabled={busy} onClick={onRetry}>{busy ? 'Trying…' : 'Try again'}</button>
      </div>
    </div>
  );
}
