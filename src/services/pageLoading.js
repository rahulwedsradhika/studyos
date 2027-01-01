// A page file that never arrives must not leave the loading screen up forever.
export function withTimeLimit(load, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Page chunk timed out')), ms);
    Promise.resolve().then(load).then(
      value => { clearTimeout(timer); resolve(value); },
      error => { clearTimeout(timer); reject(error); }
    );
  });
}

export async function loadPageFile(load, { firstMs = 12000, retryMs = 8000, pauseMs = 500 } = {}) {
  try {
    return await withTimeLimit(load, firstMs);
  } catch {
    await new Promise(resolve => setTimeout(resolve, pauseMs));
    return withTimeLimit(load, retryMs);
  }
}

export function isPageFileError(error) {
  return /chunk|dynamically imported module|loading css|preload css|importing a module script/i.test(String(error?.message || ''));
}

// After a new version is published, old page files are gone: reload once, but never in a loop.
export function mayAutoReload(storage, now = Date.now(), gapMs = 60000) {
  try {
    const last = Number(storage.getItem('ayur_chunk_reload_at')) || 0;
    if (now - last < gapMs) return false;
    storage.setItem('ayur_chunk_reload_at', String(now));
    return true;
  } catch {
    return false;
  }
}
