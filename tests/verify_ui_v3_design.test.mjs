import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const theme = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');
const legacy = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const nav = readFileSync(new URL('../src/components/shell/MobileBottomNavigation.jsx', import.meta.url), 'utf8');
const drawer = readFileSync(new URL('../src/components/shell/MenuDrawer.jsx', import.meta.url), 'utf8');
const sections = readFileSync(new URL('../src/components/shell/navSections.js', import.meta.url), 'utf8');
const light = theme.slice(theme.indexOf(':root,\n[data-theme="light"]'), theme.indexOf('[data-theme="dark"]'));
const dark = theme.slice(theme.indexOf('[data-theme="dark"]'), theme.indexOf('2. RESPONSIVE DIMENSION TOKENS'));

function token(block, name) {
  const regex = new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{6})\\s*;', 'i');
  const match = block.match(regex);
  assert.ok(match, 'Missing token --' + name);
  return match[1];
}
function luminance(hex) {
  const components = [1, 3, 5].map(pos => parseInt(hex.slice(pos, pos + 2),16)/255)
    .map(v => v <= 0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4);
  return 0.2126 * components[0] + 0.7152 * components[1] + 0.0722 * components[2];
}
function ratio(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x,y)=>y-x);
  return (high+0.05)/(low+0.05);
}
function assertAccessible(themeName, block, fg, bg, threshold = 4.5) {
  const actual = ratio(token(block, fg), token(block, bg));
  assert.ok(actual >= threshold, themeName + ' ' + fg + ' on ' + bg + ': ' + actual.toFixed(2) + ':1 (need ' + threshold + ':1)');
}

test('light design tokens satisfy minimum WCAG AA normal text contrast', () => {
  for (const [fg,bg] of [
    ['text-primary','bg-canvas'],['text-primary','bg-surface'],
    ['text-secondary','bg-canvas'],['text-muted','bg-surface'],
    ['brand-terracotta','brand-subtle'],
    ['button-primary-ink','button-primary-bg']
  ]) assertAccessible('light',light,fg,bg);
});

test('dark design tokens satisfy minimum WCAG AA normal text contrast', () => {
  for (const [fg,bg] of [
    ['text-primary','bg-canvas'],['text-primary','bg-surface'],
    ['text-secondary','bg-canvas'],['text-muted','bg-surface'],
    ['brand-terracotta','brand-subtle'],
    ['button-primary-ink','button-primary-bg']
  ]) assertAccessible('dark',dark,fg,bg);
});

test('legacy stylesheet never overwrites the accessible semantic muted color', () => {
  assert.equal(/^\s*--text-muted:\s*#[0-9a-fA-F]{3,6}/m.test(legacy), false);
});

test('mobile dock is four destinations and includes safe-area spacing and visible focus', () => {
  assert.equal((sections.match(/label: '(Home|Courses|Tests|Live)'/g)||[]).length,4);
  assert.ok(nav.includes('MAIN_LINKS.map'));
  assert.ok(theme.includes('env(safe-area-inset-bottom'));
  assert.ok(theme.includes('.bottom-nav-btn:focus-visible'));
  assert.ok(theme.includes('min-height: 54px'));
  assert.ok(nav.includes("pathname"));
});

test('menu drawer has a real dialog, Escape close, focus containment and no hidden fake logout', () => {
  assert.ok(drawer.includes('aria-modal="true"'));
  assert.ok(drawer.includes("event.key === 'Escape'"));
  assert.ok(drawer.includes("event.key !== 'Tab'"));
  assert.ok(drawer.includes("document.body.style.overflow = 'hidden'"));
  assert.ok(!drawer.includes('Reset Session'));
});

test('iPad portrait shows mobile dock and hides sidebar, with rotation-specific media query', () => {
  const marker = theme.indexOf('IPAD PORTRAIT — MOBILE NAVIGATION');
  assert.ok(marker > 0, 'iPad portrait breakpoint must exist');
  const css = theme.slice(marker);
  assert.match(css, /@media \(min-width: 768px\) and \(max-width: 1100px\) and \(orientation: portrait\)/);
  assert.match(css, /\.app-shell-sidebar\s*\{\s*display:\s*none\s*!important;/);
  assert.match(css, /\.app-shell-bottom-nav\s*\{\s*display:\s*flex;/);
  assert.match(css, /--app-sidebar-width:\s*0px;/);
  assert.match(css, /padding:\s*1\.35rem\s+1\.4rem\s+calc\(var\(--app-bottom-nav-height\)[^;]+env\(safe-area-inset-bottom/);
  assert.ok(!css.includes('orientation: landscape'), 'landscape layout must remain controlled by existing sidebar breakpoint');
});
