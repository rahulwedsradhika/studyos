// Lets a running test answer the Back button itself. The browser tells listeners in the order they were added, so this
// one must be added before the router starts: App.jsx imports this file for that reason.
let guard = null;
if (typeof window !== 'undefined') window.addEventListener('popstate', event => { guard?.(event); });

/** `onBack` is called instead of leaving the page, until the returned function is called. */
export function holdBack(onBack) {
  const here = window.location.href, state = window.history.state;
  const mine = event => {
    event.stopImmediatePropagation();
    window.history.pushState(state, '', here);
    onBack();
  };
  guard = mine;
  return () => { if (guard === mine) guard = null; };
}
