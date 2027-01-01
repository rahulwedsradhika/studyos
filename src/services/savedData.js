// What this student saw last time, kept on the device so a page opens filled and is then refreshed.
// Each entry belongs to one sign-in and is removed at sign-out.
const PREFIX = 'ayur_saved_', DAY = 24 * 60 * 60 * 1000;
const owner = () => (localStorage.getItem('ayur_admin_token') || localStorage.getItem('ayur_auth_token') || '').slice(-24);

export function readSaved(name, maxAge = DAY) {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFIX + name));
    return saved && saved.owner === owner() && Date.now() - saved.at < maxAge ? saved.value : null;
  } catch { return null; }
}

export function writeSaved(name, value) {
  const text = JSON.stringify({ owner: owner(), at: Date.now(), value });
  try { localStorage.setItem(PREFIX + name, text); }
  catch { clearSaved(); try { localStorage.setItem(PREFIX + name, text); } catch { /* storage is off */ } }
}

export function clearSaved() {
  try { Object.keys(localStorage).filter(key => key.startsWith(PREFIX) || key.startsWith('ayur_cat_v1_')).forEach(key => localStorage.removeItem(key)); } catch { /* storage is off */ }
}
