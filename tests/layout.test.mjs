import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [html, css, app, worker] = await Promise.all([
  readFile(new URL('../public/index.html', import.meta.url), 'utf8'),
  readFile(new URL('../public/styles.css', import.meta.url), 'utf8'),
  readFile(new URL('../public/app.js', import.meta.url), 'utf8'),
  readFile(new URL('../worker/index.js', import.meta.url), 'utf8')
]);

assert.match(html, /name="viewport" content="width=device-width, initial-scale=1\.0(, interactive-widget=resizes-content)?"/);
assert.match(html, /id="open-sidebar"[^>]*aria-controls="sidebar"[^>]*aria-expanded="false"/);
assert.match(css, /min-width:\s*320px/);
assert.match(css, /@media\s*\(max-width:\s*1050px\)/);
assert.match(css, /@media\s*\(max-width:\s*760px\)/);
assert.match(css, /@media\s*\(max-width:\s*420px\)/);
assert.match(css, /height:\s*100dvh/);
assert.match(css, /env\(safe-area-inset-bottom\)/);
assert.match(css, /\.app-shell\s*\{\s*display:\s*block/);
assert.match(css, /\.sidebar\s*\{[^}]*position:\s*fixed/s);
assert.match(css, /\.file-workspace\s*\{[^}]*minmax\(0,1fr\)/s);
assert.match(app, /setAttribute\('aria-expanded', 'true'\)/);
assert.match(app, /setAttribute\('aria-expanded', 'false'\)/);
assert.match(app, /async function waitForStoppedTurn\(/);
assert.doesNotMatch(app, /setTimeout\(resolve,\s*180\)/, 'Stop should not depend on one fixed save delay.');
assert.match(worker, /ctx\.waitUntil\(persistenceTask\)/);
assert.match(worker, /ORDER BY updated_at DESC, rowid DESC LIMIT 1/);
assert.match(worker, /SELECT \* FROM projects ORDER BY updated_at DESC, rowid DESC/);

// Catch a broken stylesheet before it reaches the browser.
assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length);
assert.match(css, /\.toggle-label input:focus-visible \+ \.toggle/);
assert.match(css, /:root\[data-theme="light"\] \.composer/);
assert.match(css, /:root\[data-theme="light"\] \.message-bubble/);
assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
assert.match(css, /\.md-table-block:not\(\.force-table\)/, 'Mobile card-table layout must exist for readability.');
assert.match(css, /\.fallback-banner/, 'Fallback banner styling must exist.');
assert.match(app, /data-byok-save/, 'BYOK API key paste UI must exist.');
assert.match(app, /data-label=/, 'Markdown table cells must include data-label for mobile card layout.');
assert.match(worker, /getMaxTokens\(/, 'Per-model max_tokens adjustment must exist.');
assert.match(worker, /handleChatRequest\(/, 'chat and streamChat must share one unified handler.');

// Mobile drawer must stack above composer/popovers, and model popover must use one scroll area without overlapping controls.
const sidebarZ = Number((css.match(/\.sidebar\s*\{[^}]*z-index:\s*(\d+)/s) || [])[1] || 0);
const composerZ = Number((css.match(/\.composer-zone\s*\{[^}]*z-index:\s*(\d+)/s) || [])[1] || 0);
const popoverZ = Number((css.match(/\.model-popover\s*\{[^}]*z-index:\s*(\d+)/s) || [])[1] || 0);
assert.ok(sidebarZ > composerZ, `Mobile sidebar z-index (${sidebarZ}) must exceed composer-zone (${composerZ}).`);
assert.ok(sidebarZ > popoverZ, `Mobile sidebar z-index (${sidebarZ}) must exceed model-popover (${popoverZ}).`);
assert.match(css, /\.model-popover-body\s*>\s*\.toggle-label[\s\S]*?flex-shrink:\s*0/, 'Model popover controls must not shrink/overlap.');
assert.match(css, /\.model-list-section\s*\{[^}]*min-height:\s*0/s, 'Model list section must allow clean single-scroll layout.');
assert.match(css, /\.model-list\s*\{[^}]*display:\s*block/s, 'Model list must use block scrolling so the last item is never clipped.');
assert.match(css, /\.model-list\s*\{[^}]*flex:\s*1 1 auto;[^}]*min-height:\s*0;/s, 'Model list must shrink cleanly to fit the popover without clipping.');

console.log('Layout and stop-flow checks passed: responsive breakpoints, safe areas, mobile navigation, card tables, fallback banners, BYOK keys, and confirmed save polling.');
